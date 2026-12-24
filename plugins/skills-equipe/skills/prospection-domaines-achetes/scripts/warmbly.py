"""Step 5 and sending day. Warmbly side of a lot. Never starts a campaign, never prints an address.

usage: python warmbly.py charger lot.json "Nom du lot" [--write] [--test adresse@de.julien]
       python warmbly.py controle "Nom du lot"      sending-day checks, read-only, exit 1 when red
       python warmbly.py journaux "Nom du lot"      what was sent, bounced, answered; exit 1 above 5 % bounce
       python warmbly.py envois "Nom du lot" [--write]   sending time of each mail copied to Notion ("Date d'envoi"), row set to "Contacté"
       python warmbly.py --self-check

charger: contacts, then one DRAFT campaign per variant (body, senders, settings set again at each run,
so a rerun after a change of mails.py updates the drafts). A contact whose variant changed in Notion is
deleted and created again under its new variant: the only way to take it out of its former campaign. Refuses to write anything once a campaign
of the lot has left "draft". lot.json is the file of step 4; e-mail, variant and verdict come from Notion.
Key of the Claude Agency space: ~/.ssh/warmbly_claudeagency_api_key.txt (never printed). 60 requests a minute.
"""
import collections, datetime, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")

BASE = "https://api.warmbly.claudeagency.fr/v1/"
SENDERS = {"307b9c4b-73c5-48b5-a43a-b7d4e2e6a866": ".eu", "d8a2b6aa-3f42-4148-9b36-4b487a82afae": ".org", "9a4c9ee3-f1ee-4f3b-84e6-aa4a16e8db1b": ".online",
           "d34c1c08-889b-4014-9146-1fef1b30395a": ".ch", "4257752c-7333-4564-aa46-e3e4c67801d8": ".cloud",
           "463c0bad-05ec-456c-b89c-9653e5d6735f": "j.ch", "3133092a-c900-4229-884d-d764172c0078": "j.cloud",
           "ff0fcbaf-7999-44fe-876c-0d958787a4c5": "c.org"}  # the 8 mailboxes chosen by Julien (19 and 20/12/2026)
PER_DAY = 8                                  # docs/prospection/protocole-envoi.md: 8 a day per mailbox
CAP = {"307b9c4b-73c5-48b5-a43a-b7d4e2e6a866": 15}     # .eu: 15 a day since 20/12/2026 (Julien)
DAYS, START, STOP = 127, "08:00", "23:00"    # 7 d/7, 8 h-23 h, Paris (Julien, 19/12/2026)
WINDOWS = [[{"start": 480, "end": 1380}] for _ in range(7)]
SAL = "{{if .FirstName}}Bonjour {{.FirstName}},{{else}}Bonjour,{{end}}"
FIELDS = dict(salut=SAL, q="{{.da_question}}", nom="{{.da_nom}}", domaine="{{.domaine}}", fait="{{.da_fait}}", demande="{{.da_demande}}")
LABEL = {"A": "référencement IA", "B": "pub, douleur", "C": "agents prospection", "D": "deux captures"}
VARIANTS = "ABCD"
SIGN = "**Julien Rayes**\nClaude Agency"
HERE = os.path.dirname(os.path.abspath(__file__))


def call(method, path, body=None):
    """One API call. Waits 65 s and retries on 429 (three times). A network failure returns status 0."""
    key = open(os.path.expanduser("~/.ssh/warmbly_claudeagency_api_key.txt")).read().strip()
    for attempt in range(4):
        req = urllib.request.Request(BASE + path.lstrip("/"), method=method, data=json.dumps(body).encode() if body is not None else None,
                                     headers={"Authorization": "Bearer " + key, "Content-Type": "application/json", "User-Agent": "skill-domaines/2"})
        time.sleep(1.2)
        try:
            with urllib.request.urlopen(req, timeout=40) as r:
                t = r.read().decode("utf-8", "replace"); return r.status, (json.loads(t) if t.strip() else {})
        except urllib.error.HTTPError as e:
            t = e.read().decode("utf-8", "replace")
            if e.code == 429 and attempt < 3: time.sleep(65); continue
            try: return e.code, json.loads(t)
            except Exception: return e.code, {"message": t[:200]}
        except Exception as e:
            return 0, {"message": "reseau: " + type(e).__name__}


def data(x):
    return x.get("data", x) if isinstance(x, dict) else x


def mails_ns():
    src = open(os.path.join(HERE, "mails.py"), encoding="utf-8").read()
    ns = {}; exec(src[src.index("END = "):src.index("BAN = [")], ns)
    return ns


def templates():
    """Subject and bodies of the variants, taken from mails.py so both steps always send the same text."""
    ns, out = mails_ns(), {}
    for k in VARIANTS:
        t = ns[k].format(**FIELDS)
        head, end = t.rsplit("\n\n", 1)                      # signature before the final "stop" line
        t = head + "\n\n" + SIGN + "\n\n" + end
        html = "\n<div><br></div>\n".join("<div>" + re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", p).replace("\n", "<br>") + "</div>" for p in t.split("\n\n"))
        out[k] = (ns["SUBJECT"].get(k, "{{.objet}}"), t.replace("**", ""), html)
    return out


def contact(r, lot):
    m = re.match(r"Bonjour (.+),$", r["salut"])
    return {"email": r["email"], "first_name": m.group(1) if m else "", "verification_status": "valid", "verification_provider": "zerobounce",
            "custom_fields": {"lot": lot, "variante": r["variante"], "source": "Registre AFNIC", "domaine": r["domaine"], "objet": r["objet"],
                              "da_question": r["q"], "da_nom": r["nom"], "da_fait": r["fait"], "da_demande": r["demande"]}}


def stale(existing, wanted):
    """Custom fields of a contact already in Warmbly that no longer match lot.json."""
    have = existing.get("custom_fields") or {}
    return sorted(k for k, v in wanted["custom_fields"].items() if k != "source" and str(have.get(k, "")) != str(v))


def camp_name(lot, k):
    return "Domaines %s - %s (%s)" % (lot, k, LABEL[k])


def audience(preflight):
    m = re.search(r"Audience of (\d+)", json.dumps(preflight))
    return int(m.group(1)) if m else None


def bounce_rate(counts):
    sent = sum(n for e, n in counts.items() if "sent" in e)
    bounced = sum(n for e, n in counts.items() if "bounce" in e)
    return sent, bounced, (100.0 * bounced / sent if sent else 0.0)


def logs(cid):
    """Every log line of a campaign (100 a page, cursor of the answer). Returns (lines, readable)."""
    out, cursor = [], None
    for _ in range(50):
        st, lg = call("GET", "campaigns/%s/logs?limit=100" % cid + ("&cursor=" + urllib.parse.quote(cursor) if cursor else ""))
        if st != 200: return out, False
        out += data(lg) or []
        pg = (lg.get("pagination") or {}) if isinstance(lg, dict) else {}
        if not pg.get("has_more") or not pg.get("next_cursor"): return out, True
        cursor = pg["next_cursor"]
    return out, False


def first_sent(lines):
    """Contact id -> time of its first "email_sent" line (UTC, as Warmbly writes it)."""
    out = {}
    for x in lines:
        cid = (x.get("metadata") or {}).get("contact_id")
        t = str(x.get("created_at") or "")
        if x.get("event_type") == "email_sent" and cid and t and (cid not in out or t < out[cid]): out[cid] = t
    return out


def paris_tz(t):
    """Paris offset at the aware instant t. Computed: zoneinfo has no Europe/Paris on a Windows Python without the tzdata package."""
    u = t.astimezone(datetime.timezone.utc)
    change = lambda month: datetime.datetime(u.year, month, max(d for d in range(25, 32) if datetime.date(u.year, month, d).weekday() == 6), 1, tzinfo=datetime.timezone.utc)
    return datetime.timezone(datetime.timedelta(hours=2 if change(3) <= u < change(10) else 1))


def paris(iso):
    """Warmbly's UTC time as a Paris time to the minute, with its offset, for a Notion date."""
    t = datetime.datetime.fromisoformat(iso.replace("Z", "+00:00")[:19] + "+00:00" if iso.endswith("Z") else iso)
    return t.astimezone(paris_tz(t)).replace(second=0, microsecond=0).isoformat()


def self_check():
    t = templates()
    assert set(t) == set(VARIANTS) and all(("{{.da_fait}}" in v[1]) == (k != "D") and "<b>" in v[2] and "**" not in v[2] for k, v in t.items())
    assert t["D"][0] == "votre site dans ChatGPT" and "{{.da_question}}" in t["D"][1] and "{{.domaine}}" in t["D"][1] and "PS :" not in t["D"][1] and t["D"][2].count("<b>") == 1
    assert t["D"][1].rstrip().endswith("je la supprime.") and "Julien Rayes\nClaude Agency" in t["D"][1] and len(camp_name("Test 2", "D").encode()) <= 50
    assert t["A"][0] == "{{.objet}}" and "{{" not in t["B"][0] and "{{" not in t["C"][0] and "{nom2}" not in t["B"][1]
    assert t["A"][1].rstrip().endswith('je la supprime.') and "Julien Rayes\nClaude Agency" in t["A"][1]
    row = dict(email="a@b.fr", salut="Bonjour Max,", variante="B", domaine="b.fr", objet="o", q="q", nom="votre nom", fait="f", demande="d")
    c = contact(row, "L")
    assert c["first_name"] == "Max" and "da_nom_peut" not in c["custom_fields"]
    assert stale({"custom_fields": dict(c["custom_fields"])}, c) == [] and stale({"custom_fields": dict(c["custom_fields"], da_fait="vieux")}, c) == ["da_fait"]
    assert len(camp_name("Test 1", "A").encode()) <= 50
    assert audience({"checks": [{"message": "Audience of 7 contacts"}]}) == 7 and audience({}) is None
    assert bounce_rate({"email_sent": 20, "email_bounced": 2, "started": 1}) == (20, 2, 10.0) and bounce_rate({"started": 1})[2] == 0.0
    ev = [{"event_type": "email_sent", "created_at": "2026-12-18T07:05:30.5Z", "metadata": {"contact_id": "c1"}}, {"event_type": "email_sent", "created_at": "2026-12-18T07:01:10.2Z", "metadata": {"contact_id": "c1"}},
          {"event_type": "started", "created_at": "2026-12-17T17:17:00Z", "metadata": {}}, {"event_type": "email_bounced", "created_at": "2026-12-18T07:02:00Z", "metadata": {"contact_id": "c2"}}]
    assert first_sent(ev) == {"c1": "2026-12-18T07:01:10.2Z"}
    assert paris("2026-12-18T07:01:10.2Z") == "2026-12-18T08:01:00+01:00" and paris("2026-07-01T07:01:10Z") == "2026-07-01T09:01:00+02:00"
    assert paris("2027-03-28T00:59:00Z")[11:] == "01:59:00+01:00" and paris("2027-03-28T01:00:00Z")[11:] == "03:00:00+02:00" and paris("2026-10-25T01:00:00Z")[11:] == "02:00:00+01:00"
    d0 = datetime.date(2026, 12, 18)
    assert len({test_sender(k, d0) for k in VARIANTS}) == len(VARIANTS) and {test_sender("A", d0 + datetime.timedelta(days=i)) for i in range(len(SENDERS))} == set(SENDERS)
    print("self-check OK")


def all_campaigns():
    out, cursor = [], None
    for _ in range(20):
        st, c = call("GET", "campaigns?limit=100" + ("&cursor=" + urllib.parse.quote(cursor) if cursor else ""))
        assert st == 200, ("liste des campagnes illisible", st, c.get("message") if isinstance(c, dict) else "")
        rows = data(c); rows = rows.get("campaigns", rows) if isinstance(rows, dict) else rows
        out += rows
        pg = (c.get("pagination") or {}) if isinstance(c, dict) else {}
        if not pg.get("has_more") or not pg.get("next_cursor"): break
        cursor = pg["next_cursor"]
    return out


def lot_campaigns(lot):
    """Campaigns of the lot by variant, matched on the start of the name so a new label never makes a duplicate."""
    return {k: c for c in all_campaigns() for k in VARIANTS if str(c.get("name", "")).startswith("Domaines %s - %s" % (lot, k))}


def notion_lot(lot):
    from lib import notion_token, query_all
    return query_all(notion_token(), {"property": "Lot", "select": {"equals": lot}})


def test_sender(k, day):
    """Mailbox of the --test mail: turns with the variant and the day, so no single mailbox carries every test."""
    return list(SENDERS)[(day.toordinal() + VARIANTS.index(k)) % len(SENDERS)]


def paris_now():
    now = datetime.datetime.now(datetime.timezone.utc)
    return now.astimezone(paris_tz(now))


def charger(path, LOT, WRITE, TEST):
    from lib import plain
    ROWS = json.load(open(path, encoding="utf-8"))
    N = {plain(p["properties"]["Domaine"]): p["properties"] for p in notion_lot(LOT)}
    for r in ROWS:
        assert r["domaine"] in N, ("absent du lot Notion", r["domaine"])
        assert plain(N[r["domaine"]]["Vérification"]) == "Valide", ("adresse non Valide", r["domaine"])
        r["email"], r["variante"] = plain(N[r["domaine"]]["E-mail"]).strip().lower(), plain(N[r["domaine"]]["Variante"])
        assert r["variante"] in tuple(VARIANTS) and "@" in r["email"], ("variante ou adresse manquante", r["domaine"])
        assert r["variante"] != "D" or str(r.get("verif_d", "")).strip(), ("variante D sans \"verif_d\" dans lot.json : les deux recherches ne sont pas attestees", r["domaine"])
    print("lot:", LOT, "| lignes:", len(ROWS), "| variantes:", {k: sum(1 for r in ROWS if r["variante"] == k) for k in VARIANTS})

    # 0. nothing is written once a campaign of the lot has left "draft"
    have = lot_campaigns(LOT)
    live = {k: c.get("status") for k, c in have.items() if c.get("status") != "draft"}
    if live: sys.exit("ARRET, rien n'est ecrit : campagne(s) du lot hors brouillon %s. Un lot demarre ne se recharge pas : nouvelles lignes = nouveau nom de lot." % live)

    # 1. contacts: one request per contact (a {"contacts": [...]} batch is refused with "Invalid email address")
    ids, created, known, diverge, other, failed, moved = {}, 0, 0, [], [], [], 0
    for r in ROWS:
        st, x = call("GET", "contacts/lookup?email=" + urllib.parse.quote(r["email"]))
        hit = (x.get("contact") or x.get("data")) if isinstance(x, dict) else None   # the answer is {"contact": {...}}
        hit = hit[0] if isinstance(hit, list) and hit else hit
        if st == 200 and isinstance(hit, dict) and hit.get("id"):
            known += 1
            if (hit.get("custom_fields") or {}).get("lot") != LOT: other.append(r["domaine"]); continue
            ids[r["domaine"]] = hit["id"]
            d = stale(hit, contact(r, LOT))
            if d != ["variante"]:
                if d: diverge.append((r["domaine"], d))
                continue
            # Only the variant changed, and every campaign of the lot is still a draft (step 0): the contact is deleted, which
            # takes it out of its former campaign (no route removes one contact from a campaign), then created again below.
            moved += 1
            if not WRITE: continue
            std, _ = call("DELETE", "contacts/" + hit["id"])
            stl, x = call("GET", "contacts/lookup?email=" + urllib.parse.quote(r["email"]))
            gone = stl == 404 or (stl == 200 and not ((x.get("contact") or x.get("data")) if isinstance(x, dict) else None))
            if std not in (200, 204) or not gone: sys.exit("ARRET : contact non supprime (%s, relecture %s) pour %s. Rien d'autre n'est touche." % (std, stl, r["domaine"]))
            del ids[r["domaine"]]; known -= 1; st = 404
        if st not in (200, 404): sys.exit("ARRET : recherche du contact en echec (%s) pour %s. Relancer plus tard." % (st, r["domaine"]))
        if not WRITE: continue
        st, x = call("POST", "contacts", contact(r, LOT))
        x = x[0] if isinstance(x, list) and x else data(x) if isinstance(x, dict) else {}
        x = x[0] if isinstance(x, list) and x else x
        if st in (200, 201) and isinstance(x, dict) and x.get("id"): created += 1; ids[r["domaine"]] = x["id"]
        else:
            failed.append((r["domaine"], st))
            if moved: sys.exit("ARRET : contact supprime mais non recree %s. Relancer : il sera cree comme un contact neuf." % failed)
    print("contacts deja dans Warmbly:", known, "| crees:", created, "| changes de variante (supprimes puis recrees):", moved, "" if WRITE or not moved else "(a faire avec --write)")
    for d in other: print("  deja dans Warmbly sous un autre lot, hors de ce chargement:", d)
    for d, keys in diverge: print("  champs differents de lot.json:", d, keys)
    if diverge: sys.exit("ARRET : Warmbly enverrait les anciens champs. Corriger ces contacts dans l'interface Warmbly (jamais PATCH contacts sans identifiant, il agit en masse), puis relancer.")
    if failed: sys.exit("ARRET : contact(s) non crees %s. Rien n'est rattache ; relancer." % failed)
    if not WRITE: print("campagnes du lot deja presentes:", {k: c.get("status") for k, c in have.items()}, "\n(a blanc : rien n'a ete ecrit)"); return

    # 2. one draft campaign per variant; body, senders and settings are set again at each run
    T = templates()
    st, segs = call("GET", "segments"); segs = {s.get("name"): s for s in (data(segs) or [])} if st == 200 else {}
    for k in VARIANTS:
        members = [ids[r["domaine"]] for r in ROWS if r["variante"] == k and r["domaine"] in ids]
        if not members: continue
        name = camp_name(LOT, k)
        assert len(name.encode()) <= 50, ("nom de campagne trop long (50 octets au plus)", name)
        if k in have: cid = have[k]["id"]; print("campagne existante, remise a jour:", have[k].get("name"))
        else:
            st, x = call("POST", "campaigns", {"name": name, "status": "draft", "description": "Prospection par achat de domaine, lot « %s », variante %s. Un seul mail, sans lien. Ne démarre que sur accord de Julien." % (LOT, k),
                                               "stop_on_reply": True, "stop_on_meeting": True, "open_tracking": False, "link_tracking": False, "text_only": False, "daily_limit": PER_DAY,
                                               "unsubscribe_header": False, "unsubscribe_mode": "off", "risky_emails": True, "timezone": "Europe/Paris", "timezone_mode": "campaign", "days": DAYS,
                                               "start_time": START, "end_time": STOP, "schedule_windows": WINDOWS, "guardrail_enabled": True, "guardrail_bounce_rate_max": 5, "guardrail_complaint_rate_max": 0.1, "guardrail_min_sample": 10})
            x = data(x); cid = x.get("id")
            assert st in (200, 201) and cid and x.get("status") == "draft", ("creation refusee", st, x.get("message"))
            print("campagne creee:", name)
        st, steps = call("GET", "campaigns/%s/steps" % cid); steps = data(steps)
        if not steps:
            st, s = call("POST", "campaigns/%s/steps" % cid, {}); steps = [data(s)]
        st1, _ = call("PATCH", "campaigns/%s/steps/%s" % (cid, steps[0]["id"]), {"name": "Mail 1", "subject": T[k][0], "body_plain": T[k][1], "body_html": T[k][2], "body_sync": True, "body_code": False, "wait_after": 0})
        st2, _ = call("PUT", "campaigns/%s/senders" % cid, {"senders": [{"email_account_id": i, "weight": 1, "enabled": True} for i in SENDERS]})
        st3, _ = call("PATCH", "campaigns/%s" % cid, {"sender_strategy": "explicit", "rotation_mode": "weighted", "unsubscribe_mode": "off", "days": DAYS, "start_time": START, "end_time": STOP, "schedule_windows": WINDOWS,
                                                         # No List-Unsubscribe header: it alone moved the mail to Gmail's Promotions tab (test of 2026-12-21). Guardrails set again at each run.
                                                         "unsubscribe_header": False, "guardrail_enabled": True, "guardrail_bounce_rate_max": 5, "guardrail_complaint_rate_max": 0.1, "guardrail_min_sample": 10})
        print("  etape:", st1, "| boites:", st2, "| reglages:", st3)
        assert st1 in (200, 201) and st2 in (200, 201) and st3 in (200, 201), ("campagne incomplete, relancer", name)
        sname = ("%s - %s" % (LOT, k))[:60]
        seg = segs.get(sname)
        if not seg:
            st, seg = call("POST", "segments", {"name": sname, "match": "all", "color": "#0ea5e9",
                                                "conditions": [{"field": "custom.lot", "operator": "equals", "value": LOT}, {"field": "custom.variante", "operator": "equals", "value": k}]})
            seg = data(seg)
        assert isinstance(seg, dict) and seg.get("id"), ("segment introuvable et non cree", sname, st)
        st, a = call("POST", "segments/%s/add-to-campaign" % seg["id"], {"campaign_id": cid}); print("  contacts rattaches par ce passage:", a.get("added"), "| attendus au total:", len(members))
        if TEST:
            box = test_sender(k, datetime.date.today())
            st, r = call("POST", "campaigns/%s/test-email" % cid, {"recipient": TEST, "account_id": box, "contact_id": members[0]}); print("  test depuis %s:" % SENDERS[box], st, r.get("message"))
        st, d = call("GET", "campaigns/" + cid); d = data(d); st, se = call("GET", "campaigns/%s/senders" % cid); st, pf = call("POST", "campaigns/%s/preflight" % cid, {})
        st, sp = call("GET", "campaigns/%s/steps" % cid); sp = data(sp)
        print("  relecture | statut:", d.get("status"), "| retrait Warmbly:", d.get("unsubscribe_mode"), "| par jour:", d.get("daily_limit"), "| boites:", len(data(se) or []),
              "| controle avant envoi:", pf.get("passed"), "| audience:", audience(pf), "/", len(members), "| corps relu identique:", bool(sp) and sp[0].get("body_plain") == T[k][1])
        assert d.get("status") == "draft"
        assert audience(pf) == len(members), ("audience differente du lot : un contact retire de lot.json est peut-etre reste dans le segment", name)


def controle(LOT):
    """Sending-day checks. Reads only, except the preflight of a campaign still in draft."""
    from lib import plain
    red = []

    def line(ok, text):
        print(("OK    " if ok else "ROUGE ") + text)
        if not ok: red.append(text)

    rows = notion_lot(LOT)
    split = collections.Counter(plain(p["properties"]["Variante"]) for p in rows)
    today = datetime.date.today().isoformat()
    line(bool(rows), "lot « %s » : %d lignes dans Notion, variantes %s" % (LOT, len(rows), dict(sorted(split.items()))))
    line(all(plain(p["properties"]["Vérification"]) == "Valide" for p in rows), "toutes les adresses sont « Valide »")
    old = [plain(p["properties"]["Domaine"]) for p in rows if (((p["properties"].get("Date du contrôle") or {}).get("date") or {}).get("start") or "")[:10] != today]
    line(not old, "sites relus aujourd'hui (%s)%s" % (today, "" if not old else " : %d ligne(s) a relire (base.py resonder --write), dont %s" % (len(old), old[:5])))
    st, e = call("GET", "emails?limit=100"); boxes = {m.get("id"): m for m in (data(e) or [])} if st == 200 else {}
    for i, tag in SENDERS.items():
        m = boxes.get(i) or {}
        checked = str(m.get("auth_checked_at") or "")[:10]
        fresh = bool(checked) and (datetime.date.today() - datetime.date.fromisoformat(checked)).days < 7
        line(m.get("status") == "active" and 5 <= (m.get("campaign_limit") or 0) <= CAP.get(i, PER_DAY) and m.get("auth_state") == "passing" and fresh,
             "boite %s : statut %s, plafond %s par jour (5 a %d), SPF/DKIM/DMARC %s, controle le %s" % (tag, m.get("status"), m.get("campaign_limit"), CAP.get(i, PER_DAY), m.get("auth_state"), checked or "jamais"))
    have = lot_campaigns(LOT)
    for k in VARIANTS:
        if not split.get(k): continue
        c = have.get(k)
        if not c: line(False, "campagne %s absente de Warmbly (warmbly.py charger)" % k); continue
        st, d = call("GET", "campaigns/" + c["id"]); d = data(d); st, se = call("GET", "campaigns/%s/senders" % c["id"])
        line(d.get("daily_limit", 0) >= PER_DAY and d.get("unsubscribe_mode") == "off" and len(data(se) or []) == len(SENDERS),
             "campagne %s : %s, %s par jour, retrait Warmbly « %s », %d boite(s)" % (k, d.get("status"), d.get("daily_limit"), d.get("unsubscribe_mode"), len(data(se) or [])))
        line(d.get("unsubscribe_header") is False and d.get("guardrail_enabled") is True and d.get("days") == DAYS and str(d.get("end_time"))[:5] == STOP,
             "campagne %s : en-tete de desabonnement %s (attendu False), garde-fou %s, jours %s, fin %s (attendu %d et %s)" % (k, d.get("unsubscribe_header"), d.get("guardrail_enabled"), d.get("days"), str(d.get("end_time"))[:5], DAYS, STOP))
        if d.get("status") == "draft":
            st, pf = call("POST", "campaigns/%s/preflight" % c["id"], {})
            line(pf.get("passed") is True and audience(pf) == split[k], "campagne %s : controle avant envoi %s, audience %s pour %d ligne(s) Notion" % (k, pf.get("passed"), audience(pf), split[k]))
        else: print("      campagne %s deja demarree : suivre avec « journaux »" % k)
    now = paris_now()
    if now:
        inside = START <= now.strftime("%H:%M") < STOP
        print("      heure de Paris : %s. %s" % (now.strftime("%d/%m %H:%M"), "Dans la fenetre d'envoi." if inside else "Hors fenetre (8 h-23 h) : un demarrage maintenant n'envoie rien avant la prochaine ouverture."))
    print("controle:", "VERT" if not red else "ROUGE (%d point(s)) : ne pas demander le demarrage" % len(red))
    sys.exit(1 if red else 0)


def journaux(LOT):
    have, total = lot_campaigns(LOT), collections.Counter()
    if not have: sys.exit("aucune campagne pour le lot « %s »" % LOT)
    for k in sorted(have):
        c = have[k]
        lines, ok = logs(c["id"])
        counts = collections.Counter(str(x.get("event_type")) for x in lines)
        last = max((str(x.get("created_at") or "") for x in lines), default="")
        total += counts
        print("campagne %s | %s | evenements: %s | dernier: %s%s" % (k, c.get("status"), dict(counts) or "aucun", last[:16] or "-", "" if ok else " | LECTURE INCOMPLETE des journaux"))
    sent, bounced, rate = bounce_rate(total)
    print("cumul du lot | partis: %d | rebonds: %d | taux: %.1f %% (coupure a 5 %%)" % (sent, bounced, rate))
    if rate > 5:
        print("ROUGE : au-dela de 5 % de rebond, les campagnes du lot s'arretent le jour meme (POST campaigns/<id>/stop), puis nettoyage de la liste.")
        sys.exit(1)


def envois(LOT, WRITE):
    """Copies to Notion when each mail of the lot left: column "Date d'envoi" (created if missing), and the row goes
    to "Contacté" when it was still "À qualifier" or "À contacter". The variant is already in "Variante"."""
    from lib import DB, notion, notion_token, plain, sel
    COL = "Date d'envoi"
    tok = notion_token()
    st, db = notion(tok, "GET", "/databases/" + DB)
    assert st == 200, ("base illisible", st)
    if COL not in db["properties"]:
        if WRITE:
            st, _ = notion(tok, "PATCH", "/databases/" + DB, {"properties": {COL: {"date": {}}}})
            assert st == 200, ("colonne non creee", st)
        print("colonne « %s » : %s" % (COL, "creee" if WRITE else "absente, a creer (--write)"))
    have = lot_campaigns(LOT)
    if not have: sys.exit("aucune campagne pour le lot « %s »" % LOT)
    sent, complete = {}, True
    for k in sorted(have):
        lines, ok = logs(have[k]["id"]); complete = complete and ok
        for cid, t in first_sent(lines).items(): sent[cid] = (t, k)
    rows = notion_lot(LOT)
    done = todo = wrong = failed = 0
    per = collections.Counter()
    for p in rows:
        P = p["properties"]
        st, x = call("GET", "contacts/lookup?email=" + urllib.parse.quote(plain(P["E-mail"]).strip().lower()))
        hit = (x.get("contact") or x.get("data")) if isinstance(x, dict) else None
        hit = hit[0] if isinstance(hit, list) and hit else hit
        if st not in (200, 404): sys.exit("ARRET : recherche du contact en echec (%s) pour %s. Relancer plus tard." % (st, plain(P["Domaine"])))
        s = sent.get(hit.get("id")) if isinstance(hit, dict) else None
        if not s: continue
        when, k = paris(s[0]), s[1]
        per[k] += 1
        if k != plain(P["Variante"]): wrong += 1; print("  variante Notion differente de la campagne d'envoi:", plain(P["Domaine"]), plain(P["Variante"]), "/", k)
        body = {}
        if (((P.get(COL) or {}).get("date") or {}).get("start") or "")[:16] != when[:16]: body[COL] = {"date": {"start": when}}
        if plain(P["Statut"]) in ("À qualifier", "À contacter"): body["Statut"] = sel("Contacté")
        if not body: done += 1; continue
        todo += 1
        if WRITE:
            st, _ = notion(tok, "PATCH", "/pages/" + p["id"], {"properties": body})
            if st != 200: failed += 1
    print("lot « %s » : %d lignes | mails partis: %d %s | deja a jour: %d | %s: %d%s" % (
        LOT, len(rows), sum(per.values()), dict(sorted(per.items())), done, "ecrites" if WRITE else "a ecrire (--write)", todo - failed, "" if complete else " | LECTURE INCOMPLETE des journaux"))
    if failed or wrong or not complete: sys.exit(1)


if __name__ == "__main__":
    if "--self-check" in sys.argv: self_check(); sys.exit(0)
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    test = None
    if "--test" in sys.argv:
        i = sys.argv.index("--test")
        if i + 1 >= len(sys.argv): sys.exit(__doc__)
        test = sys.argv[i + 1]; a = [x for x in a if x != test]
    if len(a) == 3 and a[0] == "charger": charger(a[1], a[2], "--write" in sys.argv, test)
    elif len(a) == 2 and a[0] == "controle": controle(a[1])
    elif len(a) == 2 and a[0] == "journaux": journaux(a[1])
    elif len(a) == 2 and a[0] == "envois": envois(a[1], "--write" in sys.argv)
    else: sys.exit(__doc__)
