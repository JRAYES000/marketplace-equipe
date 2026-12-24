"""Liste ce que contient un conteneur Google servi : GTM (gtm.js) ou balise Google (gtag/js).

Usage : python -I lire-gtm.py GTM-XXXX        telecharge et lit le conteneur
        python -I lire-gtm.py G-XXXX AW-XXXX  balise Google d'un site sans GTM
        python -I lire-gtm.py gtm.js          lit un fichier deja telecharge
"""
import json
import re
import sys
import urllib.request

NOMS = {
    "__googtag": "Balise Google (GA4)",
    "__gaawe": "Evenement GA4",
    "__awct": "Conversion Ads",
    "__awud": "Donnees fournies (conv. ameliorees)",
    "__awcc": "Appel depuis le site (Ads)",
    "__sp": "Remarketing Ads",
    "__gclidw": "Linker de conversion",
    "__html": "HTML personnalise",
    "__lcl": "Ecouteur de clics",
    "__dest_ga": "Destination GA4",
    "__dest_aw": "Destination Ads",
    "__ogt_event_create": "Evenement cree dans GA4",
    "__ccd_conversion_marking": "Evenements cles GA4",
}
CHAMPS = ("vtp_tagId", "vtp_conversionId", "vtp_conversionLabel", "vtp_eventName",
          "vtp_measurementIdOverride", "vtp_destinationId")
# Reglages internes de la balise Google : resumes en une ligne, pas listes un par un.
INTERNES = ("__ccd_", "__ogt_", "__set_product_settings", "__rep", "__gct")
AUTO = {"__ccd_em_download": "telechargements", "__ccd_em_form": "formulaires",
        "__ccd_em_outbound_click": "clics sortants", "__ccd_em_scroll": "defilement",
        "__ccd_em_site_search": "recherche interne", "__ccd_em_video": "videos"}


def charger(source):
    if re.fullmatch(r"(GTM|GT|G|AW)-[A-Z0-9]+", source):
        chemin = "gtm.js" if source.startswith("GTM-") else "gtag/js"
        url = f"https://www.googletagmanager.com/{chemin}?id={source}"
        try:
            texte = urllib.request.urlopen(url, timeout=30).read().decode("utf-8")
        except OSError as e:
            sys.exit(f"{source} : conteneur non servi ({e}).")
    else:
        try:
            texte = open(source, encoding="utf-8").read()
        except OSError:
            sys.exit(f"{source} : ni un identifiant (GTM-, G-, AW-, GT-), ni un fichier lisible.")
    m = re.search(r"var data = (\{.*?\});\s*\n", texte, re.S)
    if not m:
        sys.exit(f"{source} : bloc 'var data' introuvable, ce n'est pas un conteneur Google servi.")
    return json.loads(m.group(1))["resource"]


def decrire_predicat(p, evenements):
    arg0 = p.get("arg0")
    cible = "evenement" if arg0 in evenements else f"variable {arg0}"
    return f"{cible} {p.get('function')} {p.get('arg1')!r}"


def constantes(tag, cle):
    """Valeurs citees par une regle GA4 (evenements cles, evenement source)."""
    return re.findall(r'"%s", ?"([^"]*)"|"%s": ?"([^"]*)"' % (cle, cle),
                      json.dumps(tag, ensure_ascii=False).replace('\\"', '"'))


def lire(source):
    r = charger(source)
    tags, preds = r["tags"], r["predicates"]
    evenements = [["macro", i] for i, m in enumerate(r.get("macros", []))
                  if m.get("function") == "__e"] or [["macro", 0]]
    declencheurs = {i: [] for i in range(len(tags))}
    for regle in r.get("rules", []):
        conds = [decrire_predicat(preds[c], evenements) for op in regle if op[0] == "if" for c in op[1:]]
        conds += ["SAUF " + decrire_predicat(preds[c], evenements)
                  for op in regle if op[0] == "unless" for c in op[1:]]
        for op in regle:
            if op[0] in ("add", "block"):
                for t in op[1:]:
                    declencheurs[t].append(("BLOQUEE " if op[0] == "block" else "") + " ET ".join(conds))
    print(f"== {source} (version {r.get('version', '?')})")
    masques = 0
    for i, t in enumerate(tags):
        f = t.get("function", "?")
        if f in ("__ccd_conversion_marking", "__ogt_event_create"):
            cle = "stringValue" if f == "__ccd_conversion_marking" else "const_value"
            valeurs = ", ".join(a or b for a, b in constantes(t, cle)) or "aucun"
            nom = f" {t['vtp_eventName']} a partir de" if "vtp_eventName" in t else " :"
            print(f"[{i}] {NOMS[f]}{nom} {valeurs}")
            continue
        if f.startswith(INTERNES):
            masques += 1
            continue
        infos = ", ".join(f"{k[4:]}={t[k]}" for k in CHAMPS if k in t)
        print(f"[{i}] {NOMS.get(f, f)} {infos}".rstrip())
        for d in declencheurs[i] or ["(aucun declencheur)"]:
            print(f"      quand : {d}")
    auto = sorted({AUTO[t["function"]] for t in tags if t.get("function") in AUTO})
    if auto:
        print("\nMesures ameliorees actives :", ", ".join(auto))
    if masques:
        print(f"{masques} reglages internes de la balise Google non listes")
    evts = sorted({p["arg1"] for p in preds if p.get("arg0") in evenements
                   and isinstance(p.get("arg1"), str) and not p["arg1"].startswith(("gtm.", "gtag."))})
    print("\nEvenements dataLayer ecoutes :", ", ".join(evts) or "aucun")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        sys.exit(__doc__)
    for source in sys.argv[1:]:
        lire(source)


if __name__ == "__main__":
    main()
