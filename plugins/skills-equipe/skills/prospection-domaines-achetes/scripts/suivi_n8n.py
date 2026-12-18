"""Crée (ou met à jour) le workflow n8n 115 : base Notion « Domaines achetés » <- Warmbly, toutes les heures.

Pour chaque ligne qui porte une variante (A, B ou C) et dont le statut est encore « À qualifier »,
« À contacter » ou « Contacté », lit dans Warmbly les mails partis d'une campagne « Domaines … » et reporte :

- « Date d'envoi » : heure de départ du premier mail (heure de Paris, à la minute), et « Contacté » ;
- « Réponse le » et statut « Répondu » dès qu'une réponse est datée ;
- « Rebond » coché si le mail est revenu.

Même règle que `warmbly.py envois`, qui reste pour forcer un lot à la main. Rien n'est envoyé ni écrit dans
Warmbly. Un nouveau lot est suivi sans rien changer ici : il suffit que ses campagnes s'appellent
« Domaines … - A (…) », « … - B (…) », « … - C (…) » (c'est ce que pose `warmbly.py charger`).
Si la lettre de la campagne d'envoi n'est pas la « Variante » de la ligne, l'exécution échoue sans rien
écrire : le test A/B/C serait faussé, à corriger à la main.

Une ligne sort du suivi quand son statut quitte les trois ci-dessus (« Répondu », « Intéressé »…), ou
30 jours après son envoi.

Usage : python scripts/suivi_n8n.py [id du workflow à mettre à jour] [--essai]
  --essai : tourne chaque minute, le temps d'un contrôle. Relancer sans l'option ensuite."""
import json, os, sys, urllib.request
sys.stdout.reconfigure(encoding="utf-8")

N8N = "https://n8n.claudeagency.fr/api/v1"
CLE = open(os.path.expanduser("~/.ssh/n8n_api_key.txt"), encoding="utf-8").read().strip()
BASE_NOTION = "439e7fe5dbf88162b9d9faca2ee76c75"
WARMBLY = "http://backend:8080/v1"
PREFIXE = "Domaines "
SUIVIS = ["À qualifier", "À contacter", "Contacté"]
C_NOTION = {"notionApi": {"id": "FyYeyT1RD6Kj0PsA", "name": "Notion Claude Partners (Leads entrants)"}}
C_WARMBLY = {"httpHeaderAuth": {"id": "2091dd9c30a24d2c", "name": "Warmbly API (Claude Agency)"}}
ESSAI = "--essai" in sys.argv
A_NOTION = {"authentication": "predefinedCredentialType", "nodeCredentialType": "notionApi", "sendHeaders": True,
            "headerParameters": {"parameters": [{"name": "Notion-Version", "value": "2022-06-28"}]}}
A_WARMBLY = {"authentication": "genericCredentialType", "genericAuthType": "httpHeaderAuth"}
# 60 requêtes par minute sur Warmbly, partagées avec le workflow 108 (minutes 22 et 47) : 2 s entre deux appels.
LOT = lambda ms: {"batching": {"batch": {"batchSize": 1, "batchInterval": ms}}}
REESSAIS = {"maxTries": 5, "waitBetweenTries": 5000}

FILTRE = {"page_size": 100, "filter": {"and": [
    {"property": "Variante", "select": {"is_not_empty": True}},
    {"property": "E-mail", "email": {"is_not_empty": True}},
    {"or": [{"property": "Statut", "select": {"equals": s}} for s in SUIVIS]},
    {"or": [{"property": "Date d'envoi", "date": {"is_empty": True}}, {"property": "Date d'envoi", "date": {"past_month": {}}}]}]}}

A_SUIVRE = r"""
const PAGES = n => { const t = []; for (let i = 0; i < 40; i++) { let it; try { it = $(n).all(0, i); } catch (e) { break; } if (!it || !it.length) break; t.push(...it); } return t; };
const out = [];
for (const it of PAGES('Notion lignes suivies')) for (const pg of (it.json.results || [])) {
  const p = pg.properties || {};
  const email = ((p['E-mail'] && p['E-mail'].email) || '').trim().toLowerCase();
  if (!email) continue;
  const date = k => ((p[k] || {}).date || {}).start || '';
  const choix = k => ((p[k] || {}).select || {}).name || '';
  out.push({ json: { page_id: pg.id, email, statut: choix('Statut'), variante: choix('Variante'), envoi: date("Date d'envoi"),
    reponse: date('Réponse le'), rebond: !!(p.Rebond && p.Rebond.checkbox) } });
}
return out;
"""

ID_CONTACT = r"""
// Un item par ligne, dans le même ordre : contact Warmbly trouvé ou non.
const lignes = $('À suivre').all(), trouves = $input.all();
if (lignes.length !== trouves.length) throw new Error('Contacts trouvés : ' + lignes.length + ' lignes, ' + trouves.length + ' recherches');
return trouves.map((it, i) => {
  const c = (it.json || {}).contact || null;
  return { json: { ...lignes[i].json, contact_id: c ? c.id : '' } };
}).filter(x => x.json.contact_id);
"""

ECARTS = r"""
const PREFIXE = __PREFIXE__, SUIVIS = __SUIVIS__;
const lignes = $('Contacts trouvés').all(), mails = $input.all();
if (lignes.length !== mails.length) throw new Error('Écarts : ' + lignes.length + ' lignes, ' + mails.length + ' relevés');
// Heure de Paris à la minute, avec son décalage : même forme que warmbly.py envois.
const paris = iso => DateTime.fromISO(iso, { zone: 'utc' }).setZone('Europe/Paris').startOf('minute').toISO({ suppressMilliseconds: true });
const out = [], faux = [];
lignes.forEach((it, i) => {
  const f = it.json;
  const partis = ((mails[i].json || {}).data || []).filter(m => String(m.campaign_name || '').startsWith(PREFIXE) && m.sent_at && !/fail|error|cancel|skip/i.test(m.status || ''))
    .sort((a, b) => String(a.sent_at).localeCompare(String(b.sent_at)));
  if (!partis.length) return;
  const lettre = (String(partis[0].campaign_name).match(/ - ([A-Z]) \(/) || [])[1] || '';
  if (lettre !== f.variante) { faux.push(f.page_id + ' : ligne ' + f.variante + ', campagne « ' + partis[0].campaign_name + ' »'); return; }
  const props = {};
  const quand = paris(partis[0].sent_at);
  if (String(f.envoi).slice(0, 16) !== quand.slice(0, 16)) props["Date d'envoi"] = { date: { start: quand } };
  const reponse = partis.map(m => m.replied_at).filter(Boolean).sort()[0] || '';
  if (reponse) {
    if (String(f.reponse).slice(0, 16) !== paris(reponse).slice(0, 16)) props['Réponse le'] = { date: { start: paris(reponse) } };
    if (SUIVIS.includes(f.statut)) props.Statut = { select: { name: 'Répondu' } };
  } else if (f.statut !== 'Contacté') props.Statut = { select: { name: 'Contacté' } };
  if (partis.some(m => m.bounced_at) && !f.rebond) props.Rebond = { checkbox: true };
  if (Object.keys(props).length) out.push({ json: { page_id: f.page_id, variante: f.variante, champs: Object.keys(props), corps: { properties: props } } });
});
if (faux.length) throw new Error('Variante différente de la campagne d\'envoi, rien écrit : ' + faux.join(' | '));
return out;
""".replace("__PREFIXE__", json.dumps(PREFIXE)).replace("__SUIVIS__", json.dumps(SUIVIS, ensure_ascii=False))


def corps_pagine(o):
    # Pagination Notion par boucle (voir le workflow 108) ; accolades espacées : « }} » fermerait l'expression n8n.
    filtre = json.dumps(o, ensure_ascii=False).replace("{", "{ ").replace("}", " }")
    return {"sendBody": True, "contentType": "json", "specifyBody": "json",
            "jsonBody": "={{ JSON.stringify(Object.assign(" + filtre + ", $json.next_cursor ? { start_cursor: $json.next_cursor } : { })) }}"}


def http(nom, pos, cred, params, **extra):
    return {"id": nom, "name": nom, "type": "n8n-nodes-base.httpRequest", "typeVersion": 4.2, "position": pos, "credentials": cred,
            "retryOnFail": True, "parameters": params, **extra}


def code(nom, pos, js):
    return {"id": nom, "name": nom, "type": "n8n-nodes-base.code", "typeVersion": 2, "position": pos, "parameters": {"mode": "runOnceForAllItems", "jsCode": js}}


nodes = [
    {"id": "Toutes les heures (minute 5)", "name": "Toutes les heures (minute 5)", "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1.2, "position": [0, 0],
     "parameters": {"rule": {"interval": [{"field": "cronExpression", "expression": "* * * * *" if ESSAI else "5 * * * *"}]}}},
    http("Notion lignes suivies", [220, 0], C_NOTION, {**A_NOTION, "method": "POST", "url": f"https://api.notion.com/v1/databases/{BASE_NOTION}/query",
                                                      **corps_pagine(FILTRE), "options": {"timeout": 60000}}, **REESSAIS),
    {"id": "Page suivante ?", "name": "Page suivante ?", "type": "n8n-nodes-base.if", "typeVersion": 2.2, "position": [330, 160], "parameters": {"conditions": {
        "options": {"caseSensitive": True, "leftValue": "", "typeValidation": "loose", "version": 2}, "combinator": "and",
        "conditions": [{"leftValue": "={{ $json.has_more === true && $runIndex < 30 }}", "rightValue": True,
                        "operator": {"type": "boolean", "operation": "true", "singleValue": True}}]}}},
    code("À suivre", [440, 0], A_SUIVRE),
    http("Contact Warmbly", [660, 0], C_WARMBLY, {**A_WARMBLY, "method": "GET", "url": f"{WARMBLY}/contacts/lookup", "sendQuery": True,
                                                 "queryParameters": {"parameters": [{"name": "email", "value": "={{ $json.email }}"}]},
                                                 "options": {"timeout": 30000, **LOT(2000)}}, onError="continueRegularOutput", **REESSAIS),
    code("Contacts trouvés", [880, 0], ID_CONTACT),
    http("Mails partis", [1100, 0], C_WARMBLY, {**A_WARMBLY, "method": "GET", "url": "=" + WARMBLY + "/contacts/{{ $json.contact_id }}/emails", "sendQuery": True,
                                               "queryParameters": {"parameters": [{"name": "limit", "value": "50"}]},
                                               "options": {"timeout": 30000, **LOT(2000)}}, **REESSAIS),
    code("Écarts", [1320, 0], ECARTS),
    http("Notion suivi", [1540, 0], C_NOTION, {**A_NOTION, "method": "PATCH", "url": "=https://api.notion.com/v1/pages/{{ $json.page_id }}",
                                              "sendBody": True, "contentType": "json", "specifyBody": "json", "jsonBody": "={{ JSON.stringify($json.corps) }}",
                                              "options": {"timeout": 60000, **LOT(400)}}, **REESSAIS),
]


def lien(*noms):
    return [[{"node": n, "type": "main", "index": 0} for n in noms]]


connections = {
    "Toutes les heures (minute 5)": {"main": lien("Notion lignes suivies")},
    "Notion lignes suivies": {"main": lien("Page suivante ?")},
    "Page suivante ?": {"main": lien("Notion lignes suivies") + lien("À suivre")},
    "À suivre": {"main": lien("Contact Warmbly")},
    "Contact Warmbly": {"main": lien("Contacts trouvés")},
    "Contacts trouvés": {"main": lien("Mails partis")},
    "Mails partis": {"main": lien("Écarts")},
    "Écarts": {"main": lien("Notion suivi")},
}
wf = {"name": "115 · Warmbly · Domaines achetés Claude Agency (envois et réponses → Notion, toutes les heures)", "nodes": nodes, "connections": connections,
      "settings": {"executionOrder": "v1", "timezone": "Europe/Paris", "errorWorkflow": "RoIcKipcQm0M4ZPf", "saveManualExecutions": True, "availableInMCP": True}}


def api(meth, chemin, corps=None):
    req = urllib.request.Request(N8N + chemin, data=json.dumps(corps).encode() if corps is not None else None, method=meth,
                                 headers={"X-N8N-API-KEY": CLE, "Content-Type": "application/json", "User-Agent": "Mozilla/5.0"})
    return json.load(urllib.request.urlopen(req))


wid = next((a for a in sys.argv[1:] if not a.startswith("--")), None)
r = api("PUT", f"/workflows/{wid}", wf) if wid else api("POST", "/workflows", wf)
try:
    api("POST", f"/workflows/{r['id']}/activate")
except Exception as e:
    print("activation :", e)
print("workflow", r["id"], r["name"], "| ESSAI chaque minute" if ESSAI else "")
