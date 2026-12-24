"""Notion base "Domaines achetés". Prints counts and domain names only, never an address.

usage: python base.py dates                              count the rows already in the base, by creation date of the domain
       python base.py ajouter rows.json [--write]        add new rows (known domain or address, >50 employees skipped)
       python base.py emails out.json                    export addresses still "Non vérifié" (for verifier-emails.py)
       python base.py verdicts verdicts.json [--write]   write {"email": "status"} (ZeroBounce words), archive non-valid rows
       python base.py lot "Nom du lot" N [--jour=2026-12-22,2026-12-23] [--write]   name a lot: N lines "Valide", "Site en
                                                         ligne", without a lot yet; --jour keeps the domains created on these days
       python base.py resonder "Nom du lot" sites.json [--write]   re-read the sites of a lot on sending day
       python base.py etat domaine.fr "Site en ligne" [--write]    set one site's state by hand (after opening it in a browser)
       python base.py ecarter domaine.fr "raison" [--write]        take a row out of its lot before loading: lot of discarded rows, dated reason in "Notes"
       python base.py statut "Nom du lot" "Statut" [--write]       set the status of every line of a lot (after sending)
       python base.py compteur                           rewrite the row count shown at the top of the base
       python base.py --self-check
"""
import collections, datetime, json, re, sys, time
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
from lib import DB, notion, notion_token, query_all, plain, rt, sel, probe, refresh_count

EFF = {"NN": "Non renseigné", None: "Non renseigné", "00": "0 salarié", "01": "1 à 9", "02": "1 à 9", "03": "1 à 9", "11": "10 à 49", "12": "10 à 49"}
ZB = {"valid": "Valide", "catch-all": "Accepte tout", "invalid": "Invalide", "spamtrap": "À éviter", "abuse": "À éviter", "do_not_mail": "À éviter", "unknown": "Inconnu"}
OFFER = {"Site en ligne": "Référencement Google et IA", "Redirection": "Aucune"}
LOT_ECARTES = "Écartés à la lecture"   # option already in the base
STATES = ("Site en ligne", "Page d'attente", "Redirection", "Erreur", "Aucune réponse")
NEED = {"dates": 0, "ajouter": 1, "emails": 1, "verdicts": 1, "lot": 2, "resonder": 2, "etat": 2, "ecarter": 2, "statut": 2}
TODAY = datetime.date.today().isoformat()


def row_props(d, r, day):
    s, si = r["site"], r.get("sirene") or {}
    org, fn = r.get("org"), r.get("fn")
    P = {"Domaine": {"title": [{"type": "text", "text": {"content": d}}]},
         "Statut": sel("À qualifier"), "Vérification": sel("Non vérifié"),
         "Date d'achat": {"date": {"start": "%s-%s-%s" % (day[:4], day[4:6], day[6:])}}, "Date du contrôle": {"date": {"start": TODAY}},
         "Type d'e-mail": sel(r["email_kind"]), "État du site": sel(s["state"]), "Offre": sel(OFFER.get(s["state"], "Site + référencement")),
         "Titulaire": rt(fn), "Société": rt(org if org and org != fn else ""), "E-mail": {"email": r["email"]}}
    if r.get("tel"): P["Téléphone"] = {"phone_number": r["tel"]}
    if s["state"] == "Site en ligne": P["URL du site"] = {"url": s["final"]}
    if s.get("title"): P["Titre du site"] = rt(s["title"])
    if si:
        P["SIREN"] = rt(si.get("siren")); P["Activité (NAF)"] = rt(si.get("naf")); P["Dirigeant"] = rt(si.get("dirigeant"))
        P["Effectif"] = sel(EFF.get(si.get("effectif"), "50 et plus"))
        P["Notes"] = rt("Entreprise rapprochée par le nom (%s) : à confirmer." % si.get("nom"))
    return P


def skip_reason(d, r, known, known_emails=frozenset()):
    if d in known: return "deja en base"
    if str(r.get("email") or "").strip().lower() in known_emails: return "adresse deja en base"
    if r["site"]["state"] == "Redirection": return "redirection"
    if r["email_kind"] == "Générique": return "adresse generique"
    if EFF.get((r.get("sirene") or {}).get("effectif"), "50 et plus") == "50 et plus" and (r.get("sirene") or {}).get("effectif") not in (None, "NN"): return "plus de 50 salaries"
    return ""


def keep_state(old, new):
    """resonder never downgrades a live site by itself: a JavaScript site reads as an empty shell (seen on 17/12/2026)."""
    return old == "Site en ligne" and new != "Site en ligne"


def discard(P, why):
    """The lot of discarded rows keeps the row away from the audience and from the next "lot"; earlier notes stay."""
    old = plain(P["Notes"])
    return {"Lot": sel(LOT_ECARTES), "Notes": rt((old + "\n" if old else "") + "%s : écarté, %s" % (datetime.date.today().strftime("%d/%m/%Y"), why))}


def self_check():
    r = {"site": {"state": "Site en ligne", "final": "https://x.fr", "title": "X"}, "email": "A@x.fr", "email_kind": "Nominatif professionnel", "fn": "A", "org": "X", "sirene": {"effectif": "21"}}
    assert skip_reason("x.fr", r, set()) == "plus de 50 salaries"
    r["sirene"] = {"effectif": "01"}
    assert skip_reason("x.fr", r, set()) == "" and skip_reason("x.fr", r, {"x.fr"}) == "deja en base"
    assert skip_reason("y.fr", r, {"x.fr"}, {"a@x.fr"}) == "adresse deja en base"
    assert row_props("x.fr", r, "20261216")["Date d'achat"]["date"]["start"] == "2026-12-16"
    assert ZB["catch-all"] == "Accepte tout"
    assert keep_state("Site en ligne", "Page d'attente") and not keep_state("Page d'attente", "Site en ligne") and not keep_state("Site en ligne", "Site en ligne")
    n = discard({"Notes": {"type": "rich_text", "rich_text": [{"plain_text": "avant"}]}}, "annuaire")
    assert n["Lot"]["select"]["name"] == LOT_ECARTES and n["Notes"]["rich_text"][0]["text"]["content"].startswith("avant\n") and n["Notes"]["rich_text"][0]["text"]["content"].endswith("écarté, annuaire")
    print("self-check OK")


def bought(p):
    return (((p["properties"].get("Date d'achat") or {}).get("date") or {}).get("start") or "")[:10]


def is_free(p):
    P = p["properties"]
    return plain(P["Vérification"]) == "Valide" and not plain(P["Lot"]) and plain(P["État du site"]) == "Site en ligne"


def patch(tok, page_id, props, label):
    st, x = notion(tok, "PATCH", "/pages/" + page_id, {"properties": props}); time.sleep(0.34)
    if st != 200: print("  ECHEC", label, st, str(x.get("message"))[:120])
    return st == 200


if __name__ == "__main__":
    if "--self-check" in sys.argv: self_check(); sys.exit(0)
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if a == ["compteur"]: refresh_count(notion_token()); sys.exit(0)
    if not a or a[0] not in NEED or len(a) != NEED[a[0]] + 1: sys.exit(__doc__)
    cmd, WRITE = a[0], "--write" in sys.argv
    days = {j for x in sys.argv if x.startswith("--jour=") for j in x[7:].split(",")}
    unknown = [x for x in sys.argv[1:] if x.startswith("--") and x != "--write" and not (cmd == "lot" and x.startswith("--jour="))]
    if unknown or any(not re.fullmatch(r"\d{4}-\d\d-\d\d", j) for j in days): sys.exit("option refusee : %s\n%s" % (unknown or sorted(days), __doc__))
    tok = notion_token()
    if cmd == "dates":
        base = query_all(tok); every = collections.Counter(map(bought, base))
        free = collections.Counter(bought(p) for p in base if is_free(p))
        for j in sorted(every): print(j or "sans date", "|", every[j], "ligne(s) en base |", free[j], "libre(s) pour un lot")
    elif cmd == "ajouter":
        J = json.load(open(a[1], encoding="utf-8"))
        base = query_all(tok)
        known = {plain(p["properties"]["Domaine"]) for p in base}
        known_emails = {plain(p["properties"]["E-mail"]).strip().lower() for p in base} - {""}
        todo, why = [], {}
        for d, r in J["rows"].items():
            w = skip_reason(d, r, known, known_emails)
            if w: why[w] = why.get(w, 0) + 1
            else: todo.append((d, row_props(d, r, J["day"]))); known_emails.add(str(r.get("email") or "").strip().lower())
        print("en base:", len(known), "| a ajouter:", len(todo), "| ecartes:", why)
        if not WRITE: sys.exit(0)
        ok = 0
        for d, P in todo:
            st, x = notion(tok, "POST", "/pages", {"parent": {"database_id": DB}, "properties": P})
            ok += st == 200
            if st != 200: print("  ECHEC", d, st, str(x.get("message"))[:120])
            time.sleep(0.34)
        print("ecrites:", ok, "/", len(todo), "| en base apres:", refresh_count(tok))
        if ok != len(todo): sys.exit(1)
    elif cmd == "emails":
        rows = query_all(tok, {"property": "Vérification", "select": {"equals": "Non vérifié"}})
        em = sorted({plain(p["properties"]["E-mail"]).lower() for p in rows} - {""})
        json.dump(em, open(a[1], "w", encoding="utf-8"))
        print("adresses a verifier:", len(em), "->", a[1])
    elif cmd == "verdicts":
        V = {k.lower(): ZB.get(str(v).lower(), "Inconnu") for k, v in json.load(open(a[1], encoding="utf-8")).items()}
        SRC = json.load(open(a[1] + ".sources.json", encoding="utf-8")) if os.path.exists(a[1] + ".sources.json") else {}
        rows = query_all(tok, {"property": "Vérification", "select": {"equals": "Non vérifié"}})
        count, done = {}, 0
        for p in rows:
            v = V.get(plain(p["properties"]["E-mail"]).lower())
            if not v: continue
            count[v] = count.get(v, 0) + 1
            if WRITE:
                body = {"properties": {"Vérification": sel(v), "Vérifié par": sel(SRC.get(plain(p["properties"]["E-mail"]).lower(), "ZeroBounce"))}}
                if v != "Valide": body["archived"] = True
                st, _ = notion(tok, "PATCH", "/pages/" + p["id"], body); done += st == 200; time.sleep(0.34)
        print("verdicts:", count, "| ecrites:", done, "(les non valides partent a la corbeille Notion, 30 jours)" if WRITE else "(a blanc)")
        if WRITE: refresh_count(tok)
        if WRITE and done != sum(count.values()): sys.exit(1)
    elif cmd == "lot":
        name, n = a[1], int(a[2])
        free = [p for p in query_all(tok, {"property": "Vérification", "select": {"equals": "Valide"}}) if is_free(p)]
        print("libres par date de creation:", dict(sorted(collections.Counter(map(bought, free)).items())))
        if days: free = [p for p in free if bought(p) in days]
        take = free[:n]
        print("lignes Valide, en ligne, sans lot:", len(free), "| prises pour « %s »:" % name, len(take))
        for p in take: print("  ", plain(p["properties"]["Domaine"]))
        if WRITE:
            ok = sum(patch(tok, p["id"], {"Lot": sel(name)}, plain(p["properties"]["Domaine"])) for p in take)
            print("ecrites:", ok, "/", len(take), "| lot apres:", len(query_all(tok, {"property": "Lot", "select": {"equals": name}})))
            if ok != len(take): sys.exit(1)
    elif cmd == "resonder":
        open(a[2], "a", encoding="utf-8").close()                      # the output path is checked before anything is read or written
        rows = query_all(tok, {"property": "Lot", "select": {"equals": a[1]}})
        out, changed, doubt, ok = {}, [], [], 0
        for p in rows:
            d = plain(p["properties"]["Domaine"]); s = probe(d); out[d] = s
            old = plain(p["properties"]["État du site"])
            if keep_state(old, s["state"]): doubt.append((d, s["state"])); continue
            if s["state"] != old: changed.append((d, old, s["state"]))
            if WRITE: ok += patch(tok, p["id"], {"État du site": sel(s["state"]), "Date du contrôle": {"date": {"start": TODAY}}}, d)
        json.dump(out, open(a[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("lot:", a[1], "| lignes:", len(rows), "| etat change:", len(changed), "| a ouvrir dans un navigateur:", len(doubt), "| ecrites:" if WRITE else "| (a blanc)", ok if WRITE else "")
        for c in changed: print("  ", c[0], ":", c[1], "->", c[2])
        for d, s in doubt: print("   A OUVRIR", d, ": lu «", s, "» alors que la base dit « Site en ligne ». Ni l'etat ni la date ne sont touches : trancher avec « base.py etat ».")
        if WRITE and ok != len(rows) - len(doubt): sys.exit(1)
    elif cmd == "etat":
        if a[2] not in STATES: sys.exit("etat inconnu. Valeurs : " + ", ".join(STATES))
        hit = [p for p in query_all(tok, {"property": "Domaine", "title": {"equals": a[1]}})]
        if len(hit) != 1: sys.exit("%d ligne(s) pour %s" % (len(hit), a[1]))
        print(a[1], ":", plain(hit[0]["properties"]["État du site"]), "->", a[2], "| date du controle:", TODAY, "" if WRITE else "(a blanc)")
        if WRITE and not patch(tok, hit[0]["id"], {"État du site": sel(a[2]), "Date du contrôle": {"date": {"start": TODAY}}}, a[1]): sys.exit(1)
    elif cmd == "ecarter":
        hit = query_all(tok, {"property": "Domaine", "title": {"equals": a[1]}})
        if len(hit) != 1: sys.exit("%d ligne(s) pour %s" % (len(hit), a[1]))
        P = hit[0]["properties"]
        if plain(P["Statut"]) not in ("À qualifier", "À contacter"): sys.exit("%s est deja « %s » : rien n'est change" % (a[1], plain(P["Statut"])))
        print(a[1], ": lot «", plain(P["Lot"]), "» -> « %s » |" % LOT_ECARTES, a[2], "" if WRITE else "(a blanc)")
        if WRITE and not patch(tok, hit[0]["id"], discard(P, a[2]), a[1]): sys.exit(1)
    elif cmd == "statut":
        st, db = notion(tok, "GET", "/databases/" + DB)
        options = [o["name"] for o in db["properties"]["Statut"]["select"]["options"]]
        if a[2] not in options: sys.exit("statut inconnu. Valeurs de la base : " + ", ".join(options))
        rows = query_all(tok, {"property": "Lot", "select": {"equals": a[1]}})
        now = {}
        for p in rows: now[plain(p["properties"]["Statut"])] = now.get(plain(p["properties"]["Statut"]), 0) + 1
        print("lot:", a[1], "| lignes:", len(rows), "| statuts actuels:", now, "->", a[2], "" if WRITE else "(a blanc)")
        if WRITE:
            ok = sum(patch(tok, p["id"], {"Statut": sel(a[2])}, plain(p["properties"]["Domaine"])) for p in rows)
            print("ecrites:", ok, "/", len(rows))
            if ok != len(rows): sys.exit(1)
