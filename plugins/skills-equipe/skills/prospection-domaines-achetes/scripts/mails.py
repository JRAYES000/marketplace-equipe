"""Step 4. Build the three variants (A, B, C) for each line, check them, write them into Notion.

usage: python mails.py lot.json "Nom du lot" [--write]
       python mails.py --export "Nom du lot" lot.json     rebuild lot.json from the mails stored in Notion
       python mails.py --self-check

lot.json: list of objects, all written by hand after reading the site the same day:
  {"domaine": "exemple-garage.fr", "salut": "Bonjour Camille,", "q": "un garage multimarque près de Trifouilly",
   "nom": "votre garage de Trifouilly", "fait": "entretien, diagnostic, freinage et boîte automatique, à Trifouilly",
   "objet": "ChatGPT et votre garage de Trifouilly", "demande": "une demande de rendez-vous"}
"nom": "votre nom" is allowed when the site shows no trade name.
Without --write: prints word ranges, every faulty line, and one sample per variant. Nothing is ever sent from here.
"""
import json, random, re, sys, time
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")

END = 'J\'ai trouvé votre adresse dans le registre public des .fr. Si ça vous dérange, répondez "stop" et je la supprime.'
WHO = "Je suis Julien Rayes, de Claude Agency. Je dirige aussi École Naturo, un organisme de formation qui a dépassé **un million d'euros de chiffre d'affaires en un an** grâce à ses automatisations IA.\n\n"
A = """{salut}

Quand un client demande à ChatGPT "{q}", l'IA ne cite que quelques noms. Et {nom} n'en fait sans doute pas encore partie.

J'ai lu {domaine} : {fait}.

Si un concurrent y figure sans vous, c'est lui qu'on contacte.

""" + WHO + """Nos consultants experts SEO/GEO et formés à Claude Code reprennent les sites pour que ChatGPT, Claude et Gemini les citent. **Si vous n'êtes pas mentionné par les moteurs de recherche IA, vous ne payez rien**.

La plupart des agences SEO facturent leur temps, qu'elles obtiennent des résultats ou non. On appelle cela un engagement de moyens. Personnellement, j'appelle cela de l'escroquerie.

Ici, le risque est entièrement de notre côté. Vous ne payez que ce que vous gagnez.

Je vous envoie ce que ChatGPT répond à cette question ?

""" + END
WHO_B = "Je suis Julien Rayes, de Claude Agency. Je dirige aussi École Naturo, un organisme de formation qui a dépassé **un million d'euros de chiffre d'affaires en un an** avec ses campagnes Google Ads et Meta Ads.\n\n"
B = """{salut}

J'ai lu {domaine} : {fait}. Pourtant, quelqu'un qui tape "{q}" sur Google a peu de chances de vous trouver.

Le référencement naturel met six mois à agir, au mieux. D'ici là, vos clients vont chez ceux qui apparaissent déjà.

La publicité va plus vite, mais elle coûte de plus en plus cher, et quand on ne la maîtrise pas, on crame son budget pour rien.

""" + WHO_B + """Nos consultants experts SEA et formés à Claude Code gèrent vos campagnes de A à Z.

**Vous ne payez qu'au résultat** : sans demandes de clients, nous ne sommes pas payés. Vous ne réglez que le budget versé à Google et Meta, que vous fixez.

Je vous envoie ce que je lancerais en premier pour {domaine} ?

""" + END
C = """{salut}

Je viens de lire {domaine} : {fait}.

Ceux qui pourraient vous envoyer {demande} suivent déjà vos concurrents sur Instagram et LinkedIn. Tant que personne ne va les chercher, c'est à eux qu'ils s'adressent.

""" + WHO + """Nous avons développé des agents IA qui vont chercher ces clients chez vos concurrents, sur LinkedIn et Instagram, et vous passent la main dès que quelqu'un répond. Si un concurrent s'équipe avant vous, ce sont vos futurs clients qu'il ira chercher.

**Vous ne payez qu'au résultat** : si ces agents ne vous amènent pas de demandes de clients, vous ne payez rien.

Je vous envoie les concurrents chez qui j'irais chercher vos premiers clients ?

""" + END
SUBJECT = {"B": "Votre site neuf, vos clients ailleurs", "C": "Vos futurs clients suivent vos concurrents"}   # A: the line's own "objet"
BAN = ["—", "–", "je me permets", "j'espère que", "à votre disposition", "n'hésitez pas", "cpf", "france travail", "compte formation",
       "!", "’", "«", " ", " ", "…", "miracle", "madagascar", "perplexity", "gratuit"]   # curly apostrophe, non-breaking spaces: a hand-typed mail has none
BAN_WORDS = re.compile(r"(?<![\wÀ-ÿ])suite à(?![\wÀ-ÿ])")          # "ensuite à" is fine
CAP = 200
KEYS = ("domaine", "salut", "q", "nom", "fait", "objet", "demande")
TPL = {"A": A, "B": B, "C": C}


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
        subject, body = SUBJECT.get(k, row["objet"]), t.format(**row)
        text, words = body.replace("**", ""), count(body)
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
    assert "a peu de chances de vous trouver" in m["B"][1] and "Meta Ads" in m["B"][1] and "Meta Ads" not in m["A"][1]
    assert "agents IA qui vont chercher" in m["C"][1] and "Instagram" in m["C"][1] and m["B"][0] == SUBJECT["B"] and m["A"][0] == row["objet"]
    assert all("Ce que vous recevez" not in v[1] and v[1].count("**") == 4 for v in m.values())
    for wrong in (dict(row, fait="une offre CPF"), dict(row, objet="Trop long " * 6), dict(row, q=""), dict(row, fait="suite à un sinistre"), dict(row, fait="mot " * 40)):
        assert build(wrong)[1], "self-check: un mail fautif est passe"
    assert not build(dict(row, fait="le diagnostic, ensuite à domicile"))[1]
    assert parse(m["A"][1].replace("**", ""), m["C"][1].replace("**", ""), row["objet"]) == row
    assert parse("autre texte", m["C"][1], "x") is None
    f = fixed_words()
    print("self-check OK | mots:", {k: v[2] for k, v in m.items()}, "| mots fixes:", f)


def export(name, path):
    from lib import notion_token, query_all, plain
    rows, lost = [], []
    for p in query_all(notion_token(), {"property": "Lot", "select": {"equals": name}}):
        P = p["properties"]
        r = parse(plain(P["Mail A"]), plain(P["Mail C"]), plain(P["Objet A"]))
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
    for k in "ABC":
        if mails: print("variante", k, "| mots:", min(m[k][2] for m in mails.values()), "a", max(m[k][2] for m in mails.values()), "| texte fixe:", f[k], "| reste pour les champs:", CAP - f[k])
    print("controle:", len(LOT) * 3, "mails | lignes fautives:", len(faults))
    for x in faults: print("  FAUTE", x)
    if faults: sys.exit(1)
    if "--write" not in sys.argv:
        first = LOT[0]["domaine"]
        for k in "ABC": print("\n=====", k, "|", mails[first][k][0], "\n" + mails[first][k][1])
        sys.exit(0)
    from lib import notion, notion_token, query_all, plain, rt, sel
    tok = notion_token()
    pages = {plain(p["properties"]["Domaine"]): p for p in query_all(tok)}
    absent = [d for d in mails if d not in pages]
    assert not absent, ("lignes absentes de la base", absent)
    bad = [d for d in mails if plain(pages[d]["properties"]["Vérification"]) != "Valide"]
    assert not bad, ("adresse non verifiee Valide par ZeroBounce", bad)
    moved = [d for d in mails if plain(pages[d]["properties"]["Lot"]) not in ("", NAME)]
    assert not moved, ("lignes deja dans un autre lot, laissees telles quelles", moved)
    # A line that already has a variant keeps it: Warmbly may already hold it under that variant.
    kept = {d: plain(pages[d]["properties"]["Variante"]) for d in mails if plain(pages[d]["properties"]["Variante"]) in ("A", "B", "C")}
    order = sorted(d for d in mails if d not in kept); random.Random(NAME).shuffle(order)
    variant = dict(kept, **{d: "ABC"[(i + len(kept)) % 3] for i, d in enumerate(order)})
    ok = 0
    for d, m in mails.items():
        P = {"Lot": sel(NAME), "Variante": sel(variant[d])}
        for k in "ABC": P["Objet " + k] = rt(m[k][0]); P["Mail " + k] = rt(m[k][1])
        st, x = notion(tok, "PATCH", "/pages/" + pages[d]["id"], {"properties": P}); ok += st == 200
        if st != 200: print("  ECHEC", d, st, str(x.get("message"))[:120])
        time.sleep(0.34)
    print("lignes ecrites:", ok, "/", len(mails))
    same, split = 0, {}
    for p in query_all(tok, {"property": "Lot", "select": {"equals": NAME}}):
        d = plain(p["properties"]["Domaine"])
        if d not in mails: continue
        split[plain(p["properties"]["Variante"])] = split.get(plain(p["properties"]["Variante"]), 0) + 1
        for k in "ABC":
            same += plain(p["properties"]["Objet " + k]) == mails[d][k][0] and plain(p["properties"]["Mail " + k]) == mails[d][k][1].replace("**", "")
    print("relecture: mails identiques au texte ecrit =", same, "/", len(mails) * 3, "| variantes:", sorted(split.items()))
    if ok != len(mails) or same != len(mails) * 3: sys.exit(1)
