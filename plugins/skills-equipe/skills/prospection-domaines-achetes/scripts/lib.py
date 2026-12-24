"""Shared helpers: Notion REST calls, registry (RDAP) lookup, site probe. Never prints a contact detail."""
import json, os, re, ssl, sys, time, html, urllib.error, urllib.request

DB = "439e7fe5-dbf8-8162-b9d9-faca2ee76c75"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
CTX = ssl.create_default_context(); CTX.check_hostname = False; CTX.verify_mode = ssl.CERT_NONE
FREE = ("gmail.com", "hotmail.com", "hotmail.fr", "outlook.com", "outlook.fr", "yahoo.fr", "yahoo.com", "orange.fr", "wanadoo.fr", "free.fr", "sfr.fr", "laposte.net", "icloud.com", "live.fr", "proton.me", "protonmail.com", "me.com", "msn.com", "bbox.fr", "neuf.fr", "gmx.fr", "gmx.com", "ymail.com")
RELAY = ("contact.gandi.net", "spamfree.bookmyname.com", "privacyprotected.domains", "whoisprivacyprotect.com", "withheldforprivacy.com", "privacy", "whoisproxy", "anonymi", "o-w-o.info", "domainsbyproxy")
GENERIC = ("contact", "info", "infos", "hello", "bonjour", "admin", "direction", "accueil", "commercial", "domaine", "domaines", "domain", "domains", "dns", "hostmaster", "webmaster", "technique", "support", "compta", "comptabilite", "facturation", "it", "noc", "secretariat", "gestion", "web", "mail", "office", "administratif")
PARK = re.compile(r"parking|parked|domaine (a|à) vendre|domain (is )?for sale|en construction|coming soon|bient(o|ô)t|site en cours|under construction|default (web )?page|page par d(e|é)faut|f(e|é)licitations|congratulations|welcome to nginx|apache2|plesk|cpanel|index of|sedo|dan\.com|afternic|domain ist bereits registriert", re.I)


def notion_token():
    """NOTION_TOKEN from the environment, else read from the vault file named by SECRETS_MD. Never printed."""
    cands = [os.environ["NOTION_TOKEN"]] if os.environ.get("NOTION_TOKEN") else []
    path = os.environ.get("SECRETS_MD", "secrets.md")
    if os.path.exists(path):
        for line in open(path, encoding="utf-8", errors="replace"):
            if "notion" in line.lower():
                cands += re.findall(r"(ntn_[A-Za-z0-9]{20,}|secret_[A-Za-z0-9]{20,})", line)
    # Several Notion integrations exist (vault and machine-level NOTION_TOKEN); on 17/12/2026 the
    # environment variable belonged to another one and every call returned 404. Keep the token
    # that can actually read this base.
    answered = 0
    for tok in reversed(cands):
        req = urllib.request.Request("https://api.notion.com/v1/databases/" + DB, headers={"Authorization": "Bearer " + tok, "Notion-Version": "2022-06-28"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                if r.status == 200: return tok
        except urllib.error.HTTPError as e:
            answered += e.code in (401, 403, 404)
        except Exception:
            continue
    if not cands: sys.exit("Aucun jeton Notion : ni NOTION_TOKEN, ni fichier du coffre a l'adresse SECRETS_MD (%s)" % path)
    if not answered: sys.exit("Notion injoignable ou en panne (%d jeton(s) essayes, aucun refus net) : reessayer plus tard, les jetons ne sont pas en cause" % len(cands))
    sys.exit("Aucun des %d jetons Notion ne lit la base (integration non partagee avec la base ?)" % len(cands))


def notion(tok, method, path, body=None):
    """One Notion call, retried on 429 and 5xx (Notion answered 500 and 503 for minutes on 17/12/2026)."""
    for i in range(8):
        req = urllib.request.Request("https://api.notion.com/v1" + path, method=method,
                                     data=json.dumps(body).encode() if body is not None else None,
                                     headers={"Authorization": "Bearer " + tok, "Notion-Version": "2022-06-28", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r: return r.status, json.load(r)
        except urllib.error.HTTPError as e:
            st = e.code
            try: body_err = json.load(e)
            except Exception: body_err = {}
            if st < 500 and st != 429: return st, body_err
        except Exception:
            st, body_err = 0, {}
        time.sleep(15 * (i + 1))
    return st, body_err


def query_all(tok, flt=None):
    rows, cursor = [], None
    while True:
        body = {"page_size": 100}
        if flt: body["filter"] = flt
        if cursor: body["start_cursor"] = cursor
        st, q = notion(tok, "POST", "/databases/" + DB + "/query", body)
        assert st == 200, (st, q.get("message"))
        rows += q["results"]
        if not q.get("has_more"): return rows
        cursor = q["next_cursor"]


def refresh_count(tok):
    """Write the number of rows at the top of the base (its description). Called after every write that adds or removes rows."""
    n = len(query_all(tok))
    text = "%d lignes au %s. Chaque ligne est un domaine en .fr qui vient d'être acheté." % (n, time.strftime("%d/%m/%Y"))
    st, _ = notion(tok, "PATCH", "/databases/" + DB, {"description": [{"type": "text", "text": {"content": text}}]})
    print("compteur en tete de base:", n, "lignes" if st == 200 else "ECHEC %s" % st)
    return n


def plain(prop):
    t = prop.get("type")
    if t in ("title", "rich_text"): return "".join(x["plain_text"] for x in prop[t])
    if t == "select": return (prop["select"] or {}).get("name", "")
    if t in ("email", "url", "phone_number"): return prop[t] or ""
    return ""


def rt(s):
    """Rich text; **x** becomes bold. Each chunk stays under Notion's 2 000 characters."""
    out = []
    for i, p in enumerate(str(s or "").split("**")):
        for k in range(0, len(p), 1900):
            out.append({"type": "text", "text": {"content": p[k:k + 1900]}, "annotations": {"bold": i % 2 == 1}})
    return {"rich_text": out}


def sel(s): return {"select": {"name": str(s).replace(",", " ")[:95]}}


def idna(d): return d.encode("idna").decode()


def rdap(d):
    """Registrant as published by the .fr registry. A masked holder (natural person) comes back with masked=True."""
    for attempt in range(4):
        try:
            req = urllib.request.Request("https://rdap.nic.fr/domain/" + idna(d), headers={"Accept": "application/rdap+json", "User-Agent": UA})
            j = json.load(urllib.request.urlopen(req, timeout=20, context=CTX))
            rec = {"ok": True, "ns": [x.get("ldhName", "") for x in j.get("nameservers", [])]}
            for e in j.get("entities", []):
                v = {x[0]: x[3] for x in e.get("vcardArray", [None, []])[1]}
                if "registrar" in e.get("roles", []): rec["registrar"] = v.get("fn")
                if "registrant" in e.get("roles", []):
                    rec.update(fn=v.get("fn"), org=v.get("org"), email=v.get("email"), tel=str(v.get("tel") or "").replace("tel:", ""))
                    adr = v.get("adr")
                    if isinstance(adr, list) and len(adr) > 6: rec.update(cp=adr[5], pays=adr[6])
            rec["masked"] = (rec.get("fn") or "").lower().replace(" ", "") in ("anonymous", "") and not rec.get("org")
            return rec
        except urllib.error.HTTPError as e:
            if e.code == 404: return {"ok": False}
            time.sleep(20 if e.code == 429 else 3)
        except Exception:
            time.sleep(3)
    return {"ok": False}


def probe(d, _retry=True):
    """Fetch the home page and classify it. Returns state, final URL, title and visible text.
    A site built in JavaScript reads as an empty shell ("Page d'attente"): open it in a browser before believing it."""
    for scheme in ("https://", "http://"):
        try:
            req = urllib.request.Request(scheme + idna(d), headers={"User-Agent": UA, "Accept": "text/html", "Accept-Language": "fr"})
            with urllib.request.urlopen(req, timeout=15, context=CTX) as r:
                st, final, raw = r.status, r.geturl(), r.read(3000000).decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if _retry: time.sleep(4); return probe(d, False)      # a 403 or 5xx is often a passing refusal
            return {"state": "Erreur", "final": scheme + d, "title": "", "text": ""}
        except Exception:
            continue
        t = re.search(r"<title[^>]*>(.*?)</title>", raw, re.I | re.S)
        title = html.unescape(re.sub(r"\s+", " ", t.group(1)).strip())[:120] if t else ""
        body = re.sub(r"(?is)<(script|style|noscript|svg).*?</\1>", " ", raw)
        text = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", body))).strip()
        host = re.sub(r"^https?://(www\.)?", "", final).split("/")[0].lower()
        if host and host != d and not host.endswith("." + d): state = "Redirection"
        elif len(raw) < 600 or len(text) < 250 or PARK.search(title + " " + text[:400]): state = "Page d'attente"
        else: state = "Site en ligne"
        return {"state": state, "final": final, "title": title, "text": text[:4000]}
    if _retry: time.sleep(4); return probe(d, False)
    return {"state": "Aucune réponse", "final": "", "title": "", "text": ""}


def email_kind(email, holder=""):
    if not email or "@" not in email: return "Aucun"
    loc, dom = email.lower().split("@")[0], email.lower().split("@")[-1]
    if any(k in dom for k in RELAY) or re.search(r"privacy|whois|redacted|proxy", holder or "", re.I): return "Relais d'anonymisation"
    if dom in FREE: return "Messagerie grand public"
    if loc in GENERIC: return "Générique"
    return "Nominatif professionnel"
