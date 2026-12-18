"""Step 4. Build the variants of each line (A, B, C, and D where its check is noted), check them, write them into Notion.

usage: python mails.py lot.json "Nom du lot" [--write]
       python mails.py --export "Nom du lot" lot.json     rebuild lot.json from the mails stored in Notion
       python mails.py --self-check

lot.json: list of objects, all written by hand after reading the site the same day:
  {"domaine": "exemple-garage.fr", "salut": "Bonjour Camille,", "q": "un garage multimarque près de Trifouilly",
   "nom": "votre garage de Trifouilly", "fait": "entretien, diagnostic, freinage et boîte automatique, à Trifouilly",
   "objet": "ChatGPT et votre garage de Trifouilly", "demande": "une demande de rendez-vous"}
"nom": "votre nom" is allowed when the site shows no trade name.
Variant D (two sentences: the site shows neither on Google nor in ChatGPT) is built only for a line that carries
"verif_d": "AAAA-MM-JJ", the day both searches were made on "q" and the domain was found in neither. Such a line is
sent as D; the others keep turning between A, B and C. Never write "verif_d" without having made the two searches.
Without --write: prints word ranges, every faulty line, and one sample per variant. Nothing is ever sent from here.
"""
import json, random, re, sys, time
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")

END = 'J\'ai trouvé votre adresse dans le registre public des .fr. Si ça vous dérange, répondez "stop" et je la supprime.'
PS = "PS : nous avons aussi des formations pour maîtriser les outils d'IA, finançables par un OPCO ou France Travail (organisme de formation : Autonomia)."   # the only place where France Travail may appear
A = """{salut}

Tapez "{q}" dans ChatGPT. Il cite trois noms. Pas {nom}.

J'ai regardé {domaine} : {fait}. ChatGPT n'en sait rien.

Vos clients lui posent la question, et appellent ceux qu'il cite.

Nos consultants SEO/GEO, formés à Claude Code, reprennent votre site pour que ChatGPT, Claude et Gemini vous citent. **Si vous n'êtes pas mentionné par les moteurs de recherche IA, vous ne payez rien**.

La plupart des agences SEO facturent leur temps, résultats ou pas. J'appelle ça de l'escroquerie.

Ici, le risque est entièrement de notre côté.

Je vous envoie ce que ChatGPT répond ?

""" + PS + "\n\n" + END
B = """{salut}

Quelqu'un qui tape "{q}" sur Google n'a aucune chance de vous trouver.

J'ai regardé {domaine} : {fait}. Personne ne le voit.

Le référencement naturel met six mois, au mieux. La pub va plus vite, mais mal réglée, on crame son budget pour rien.

Nos consultants SEA, formés à Claude Code, gèrent vos campagnes Google et Meta.

**Vous ne payez qu'au résultat** : pas de demandes de clients, pas de facture. Le budget pub, c'est vous qui le fixez.

Je vous envoie ce que je lancerais en premier ?

""" + PS + "\n\n" + END
C = """{salut}

Vos futurs clients suivent déjà vos concurrents sur Instagram et LinkedIn. Pas vous.

J'ai regardé {domaine} : {fait}. Ceux qui pourraient vous envoyer {demande} ne savent pas que vous existez.

Nos agents IA vont les chercher chez vos concurrents, sur LinkedIn et Instagram, et vous passent la main dès que quelqu'un répond.

Si un concurrent s'équipe avant vous, il fera pareil avec vos clients.

**Vous ne payez qu'au résultat** : pas de demandes de clients, pas de facture.

Je vous envoie les concurrents chez qui j'irais chercher vos premiers clients ?

""" + PS + "\n\n" + END
D = """{salut}

J'ai tapé "{q}" dans Google et dans ChatGPT : {domaine} n'apparaît dans aucun des deux.

Je vous envoie les deux captures ?

""" + END   # no PS, no bold: one checked fact, one question
SUBJECT = {"B": "Google ne vous connaît pas", "C": "Vos clients sont chez vos concurrents", "D": "votre site dans ChatGPT"}   # A: the line's own "objet"
BAN = ["—", "–", "je me permets", "j'espère que", "à votre disposition", "n'hésitez pas", "cpf", "france travail", "compte formation",
       "!", "’", "«", " ", " ", "…", "miracle", "madagascar", "perplexity", "gratuit"]   # curly apostrophe, non-breaking spaces: a hand-typed mail has none
BAN_WORDS = re.compile(r"(?<![\wÀ-ÿ])suite à(?![\wÀ-ÿ])")          # "ensuite à" is fine
CAP = 160
KEYS = ("domaine", "salut", "q", "nom", "fait", "objet", "demande")
TPL = {"A": A, "B": B, "C": C, "D": D}
VARIANTS = "ABCD"


def count(text):
    return len(re.findall(r"[\wÀ-ÿ'.-]+", text.replace("**", "")))


def fixed_words():
    """Words of each variant before any field of the line: what is left under CAP is the budget of the fields."""
    empty = dict.fromkeys(KEYS, "")
    return {k: count(t.format(**empty)) for k, t in TPL.items()}


def build(row):
    """-> ({variant: (subject, body, words)}, [problems]). Never raises on a faulty line: every fault of the lot is reported at once."""
    miss = [k for k in KEYS if not str(row.get(k, "")).strip()]
    if miss: return {}, ["%s | champs vides %s" % (row.get("domaine"), miss)]
    out, bad = {}, []
    for k, t in TPL.items():
        if k == "D" and not str(row.get("verif_d", "")).strip(): continue   # D states a checked fact: no check, no D
        subject, body = SUBJECT.get(k, row["objet"]), t.format(**{f: row[f] for f in KEYS})
        text, words = body.replace("**", "").replace(PS, ""), count(body)   # bans are checked outside the fixed PS
        hits = [b for b in BAN if b in text.lower() or b in subject.lower()] + (["suite à"] if BAN_WORDS.search(text.lower() + " " + subject.lower()) else [])
        if words > CAP: bad.append("%s | %s | %d mots, %d de trop" % (row["domaine"], k, words, words - CAP))
        if hits: bad.append("%s | %s | interdits %s" % (row["domaine"], k, hits))
        if not 3 <= len(subject.split()) <= 8: bad.append("%s | %s | objet hors de 3 a 8 mots : %s" % (row["domaine"], k, subject))
        out[k] = (subject, body, words)
    return out, bad


def pattern(template):
    """Regex that reads the fields back from a stored mail (Notion keeps the text without the ** marks)."""
    parts, seen, rx = re.split(r"\{(\w+)\}", template.replace("**", "")), set(), ""
    for i, p in enumerate(parts):
        if i % 2 == 0: rx += re.escape(p)
        elif p in seen: rx += "(?P=%s)" % p
        else: seen.add(p); rx += "(?P<%s>.+?)" % p
    return re.compile("^" + rx + "$", re.S)


def parse(mail_a, mail_c, objet_a):
    """Fields of one line, read back from its stored mails A and C. None when the stored text is not the current template."""
    a, c = pattern(A).match(mail_a), pattern(C).match(mail_c)
    if not a or not c: return None
    return dict(domaine=a["domaine"], salut=a["salut"], q=a["q"], nom=a["nom"], fait=a["fait"], objet=objet_a, demande=c["demande"])


def self_check():
    row = dict(domaine="exemple.fr", salut="Bonjour,", q="un plombier à Lyon", nom="votre nom", fait="dépannage et chauffage à Lyon", objet="ChatGPT et votre plomberie", demande="une demande de devis")
    m, bad = build(row)
    assert not bad and set(m) == {"A", "B", "C"}
    assert "aucune chance de vous trouver" in m["B"][1] and "Google et Meta" in m["B"][1] and "Google et Meta" not in m["A"][1] and all("Naturo" not in v[1] and "Je suis" not in v[1] for v in m.values())
    assert "agents IA vont les chercher" in m["C"][1] and "Instagram" in m["C"][1] and m["B"][0] == SUBJECT["B"] and m["A"][0] == row["objet"]
    assert all(PS in v[1] and v[1].index(PS) < v[1].index(END) for v in m.values()) and build(dict(row, fait="inscrits à France Travail"))[1]
    assert all("Ce que vous recevez" not in v[1] and v[1].count("**") == 2 for v in m.values())
    for wrong in (dict(row, fait="une offre CPF"), dict(row, objet="Trop long " * 6), dict(row, q=""), dict(row, fait="suite à un sinistre"), dict(row, fait="mot " * 40)):
        assert build(wrong)[1], "self-check: un mail fautif est passe"
    assert not build(dict(row, fait="le diagnostic, ensuite à domicile"))[1]
    assert parse(m["A"][1].replace("**", ""), m["C"][1].replace("**", ""), row["objet"]) == row
    assert parse("autre texte", m["C"][1], "x") is None
    d = build(dict(row, verif_d="2026-12-18"))[0]["D"]
    assert d[0] == SUBJECT["D"] and PS not in d[1] and "**" not in d[1] and d[1].count("?") == 1 and d[1].endswith(END) and d[2] < 60
    assert "exemple.fr n'apparaît dans aucun des deux" in d[1] and "D" not in build(dict(row, verif_d=" "))[0]
    f = fixed_words()
    print("self-check OK | mots:", {k: v[2] for k, v in m.items()}, "| mots fixes:", f)


def export(name, path):
    from lib import notion_token, query_all, plain
    rows, lost = [], []
    for p in query_all(notion_token(), {"property": "Lot", "select": {"equals": name}}):
        P = p["properties"]
        r = parse(plain(P["Mail A"]), plain(P["Mail C"]), plain(P["Objet A"]))
        if r and plain(P["Variante"]) == "D": r["verif_d"] = "a refaire"   # the check itself is not stored: redo both searches before a new sending
        (rows.append(r) if r and r["domaine"] == plain(P["Domaine"]) else lost.append(plain(P["Domaine"])))
    json.dump(rows, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("lot:", name, "| lignes relues:", len(rows), "->", path)
    if lost: print("non relues (mail absent ou ecrit avec un ancien gabarit), a reecrire a la main:", lost); sys.exit(1)


if __name__ == "__main__":
    if "--self-check" in sys.argv: self_check(); sys.exit(0)
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if len(a) != 2: sys.exit(__doc__)
    if "--export" in sys.argv: export(a[0], a[1]); sys.exit(0)
    LOT, NAME = json.load(open(a[0], encoding="utf-8")), a[1]
    built = {r.get("domaine"): build(r) for r in LOT}
    faults = [f for m, bad in built.values() for f in bad]
    mails = {d: m for d, (m, bad) in built.items() if m}
    f = fixed_words()
    for k in VARIANTS:
        w = [m[k][2] for m in mails.values() if k in m]
        if w: print("variante", k, "| lignes:", len(w), "| mots:", min(w), "a", max(w), "| texte fixe:", f[k], "| reste pour les champs:", CAP - f[k])
    total = sum(len(m) for m in mails.values())
    print("controle:", total, "mails | lignes fautives:", len(faults))
    for x in faults: print("  FAUTE", x)
    if faults: sys.exit(1)
    if "--write" not in sys.argv:
        for k in VARIANTS:
            first = next((d for d in mails if k in mails[d]), None)
            if first: print("\n=====", k, "|", mails[first][k][0], "\n" + mails[first][k][1])
        sys.exit(0)
    from lib import DB, notion, notion_token, query_all, plain, rt, sel
    tok = notion_token()
    if any("D" in m for m in mails.values()):
        st, db = notion(tok, "GET", "/databases/" + DB)
        assert st == 200, ("base illisible", st)
        new = {c: {"rich_text": {}} for c in ("Objet D", "Mail D") if c not in db["properties"]}
        if new:
            st, _ = notion(tok, "PATCH", "/databases/" + DB, {"properties": new})
            assert st == 200, ("colonnes non creees", st)
            print("colonnes creees:", sorted(new))
    pages = {plain(p["properties"]["Domaine"]): p for p in query_all(tok)}
    absent = [d for d in mails if d not in pages]
    assert not absent, ("lignes absentes de la base", absent)
    bad = [d for d in mails if plain(pages[d]["properties"]["Vérification"]) != "Valide"]
    assert not bad, ("adresse non verifiee Valide par ZeroBounce", bad)
    moved = [d for d in mails if plain(pages[d]["properties"]["Lot"]) not in ("", NAME)]
    assert not moved, ("lignes deja dans un autre lot, laissees telles quelles", moved)
    # A line that already has a variant keeps it: Warmbly may already hold it under that variant.
    # A line whose check is noted ("verif_d") is sent as D, whatever it had: warmbly.py charger moves its contact while the lot is in draft.
    forced = {d for d in mails if "D" in mails[d]}
    kept = {d: plain(pages[d]["properties"]["Variante"]) for d in mails if d not in forced and plain(pages[d]["properties"]["Variante"]) in ("A", "B", "C")}
    order = sorted(d for d in mails if d not in kept and d not in forced); random.Random(NAME).shuffle(order)
    variant = dict(kept, **{d: "ABC"[(i + len(kept)) % 3] for i, d in enumerate(order)})
    variant.update({d: "D" for d in forced})
    ok = 0
    for d, m in mails.items():
        P = {"Lot": sel(NAME), "Variante": sel(variant[d])}
        for k in m: P["Objet " + k] = rt(m[k][0]); P["Mail " + k] = rt(m[k][1])
        st, x = notion(tok, "PATCH", "/pages/" + pages[d]["id"], {"properties": P}); ok += st == 200
        if st != 200: print("  ECHEC", d, st, str(x.get("message"))[:120])
        time.sleep(0.34)
    print("lignes ecrites:", ok, "/", len(mails))
    same, split = 0, {}
    for p in query_all(tok, {"property": "Lot", "select": {"equals": NAME}}):
        d = plain(p["properties"]["Domaine"])
        if d not in mails: continue
        split[plain(p["properties"]["Variante"])] = split.get(plain(p["properties"]["Variante"]), 0) + 1
        for k in mails[d]:
            same += plain(p["properties"]["Objet " + k]) == mails[d][k][0] and plain(p["properties"]["Mail " + k]) == mails[d][k][1].replace("**", "")
    print("relecture: mails identiques au texte ecrit =", same, "/", total, "| variantes:", sorted(split.items()))
    if ok != len(mails) or same != total: sys.exit(1)
