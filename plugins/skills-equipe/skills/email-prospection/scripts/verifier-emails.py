"""Verifie des adresses e-mail au moindre cout : Icypeas (gratuit) d'abord, ZeroBounce pour le reste.

usage : python verifier-emails.py adresses.json verdicts.json
        adresses.json  liste JSON d'adresses (ou une adresse par ligne)
        verdicts.json  ecrit : {"adresse": "valid" | "invalid" | "catch-all" | "do_not_mail" | ...}
        verdicts.json.sources.json  ecrit : {"adresse": "Icypeas" | "ZeroBounce"}
        verdicts.json.sous-statuts.json  ecrit : {"adresse": "role_based" | ...} (ZeroBounce ; role_based = contact@ qui existe)
        python verifier-emails.py --self-check

N'affiche que des nombres et des couts, jamais une adresse.
- Icypeas ne sert qu'a dire "valid". Un refus d'Icypeas ne vaut rien seul (4 valides sur 40 refusees au
  banc d'essai du 24/12/2026) : l'adresse passe a ZeroBounce, qui tranche.
- Adresse generique (contact@, info@...) : ZeroBounce directement, seul a la signaler (do_not_mail).
- Icypeas redevient payant : le script s'en apercoit au premier appel facture et finit avec ZeroBounce.
Demande le CLI Composio (~/.composio). Absent : ZEROBOUNCE_BATCH_VALIDATE_EMAILS par le connecteur Composio.
"""
import collections, json, os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

GENERIC = set("contact info infos hello bonjour admin direction accueil commercial support compta comptabilite "
              "facturation secretariat gestion web mail office administratif webmaster technique rdv cabinet "
              "clinique equipe team service serviceclient reservation communication marketing rh recrutement "
              "formation sales noreply no-reply postmaster abuse".split())
OK = {"FOUND", "DEBITED"}


def cli():
    for name in ("composio.exe", "composio"):
        p = os.path.expanduser("~/.composio/" + name)
        if os.path.exists(p):
            return p
    sys.exit("CLI Composio absent de ce poste : passer par ZEROBOUNCE_BATCH_VALIDATE_EMAILS (connecteur Composio).")


def call(slug, args):
    """(data, cost). Retries on a rate limit ; data is None on failure."""
    exe = cli()
    for i in range(4):
        r = subprocess.run([exe, "execute", slug, "--account", "instant_account", "-d", "-"], input=json.dumps(args),
                           capture_output=True, text=True, encoding="utf-8", timeout=150)
        out = r.stdout + r.stderr
        if "rate limit" in out.lower() or '"429"' in out:
            time.sleep(4 * 2 ** i)
            continue
        try:
            d = json.loads(r.stdout)
            if d.get("successful"):
                if d.get("outputFilePath"):
                    d = json.load(open(d["outputFilePath"], encoding="utf-8"))
                return d.get("data"), float((d.get("instantCharge") or d.get("instant_charge") or {}).get("amount") or 0)
        except ValueError:
            pass
        break
    return None, 0.0


def zb_rows(o):
    if isinstance(o, dict):
        if "address" in o and "status" in o:
            yield str(o["address"]).lower(), str(o["status"]).lower(), str(o.get("sub_status") or "").lower()
        for v in o.values():
            yield from zb_rows(v)
    elif isinstance(o, list):
        for v in o:
            yield from zb_rows(v)


def verify(emails, call=call):
    emails = sorted({e.strip().lower() for e in emails if "@" in e})
    verdict, source, sub, cost, paid = {}, {}, {}, collections.Counter(), []

    def icypeas(e):
        if paid:
            return
        data, c = call("ICYPEAS_VERIFY_EMAIL", {"email": e})
        cost["Icypeas"] += c
        if c > 0:
            paid.append(c)
        if ((data or {}).get("result") or {}).get("status") in OK:
            verdict[e], source[e] = "valid", "Icypeas"

    with ThreadPoolExecutor(5) as p:
        list(p.map(icypeas, [e for e in emails if e.split("@")[0] not in GENERIC]))
    rest = [e for e in emails if e not in verdict]
    for i in range(0, len(rest), 200):
        data, c = call("ZEROBOUNCE_BATCH_VALIDATE_EMAILS", {"email_batch": [{"email_address": e} for e in rest[i:i + 200]]})
        cost["ZeroBounce"] += c
        for e, s, ss in zb_rows(data):
            if e in rest:
                verdict[e], source[e] = s, "ZeroBounce"
                if ss:
                    sub[e] = ss
    return emails, verdict, source, sub, cost, bool(paid)


def self_check():
    def fake(slug, a):
        if slug.startswith("ICYPEAS"):
            return {"result": {"status": "FOUND" if a["email"].startswith("ok") else "NOT_FOUND"}}, price
        return {"email_batch": [{"address": x["email_address"], "status": "invalid", "sub_status": "role_based" if x["email_address"].startswith("contact") else ""} for x in a["email_batch"]]}, 0.0032
    price = 0.0
    _, v, s, sub, _, paid = verify(["OK@a.fr", "non@a.fr", "contact@a.fr", "vide"], fake)
    assert v == {"ok@a.fr": "valid", "non@a.fr": "invalid", "contact@a.fr": "invalid"} and not paid
    assert s == {"ok@a.fr": "Icypeas", "non@a.fr": "ZeroBounce", "contact@a.fr": "ZeroBounce"} and sub == {"contact@a.fr": "role_based"}
    price = 0.019
    _, v, s, _, _, paid = verify(["non%d@a.fr" % i for i in range(50)], fake)
    assert paid and len(v) == 50 and set(s.values()) == {"ZeroBounce"}
    print("self-check ok")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if sys.argv[1:] == ["--self-check"]:
        self_check()
        sys.exit(0)
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    raw = open(sys.argv[1], encoding="utf-8").read()
    emails, verdict, source, sub, cost, paid = verify(json.loads(raw) if raw.lstrip().startswith("[") else raw.splitlines())
    json.dump(verdict, open(sys.argv[2], "w", encoding="utf-8"))
    json.dump(source, open(sys.argv[2] + ".sources.json", "w", encoding="utf-8"))
    json.dump(sub, open(sys.argv[2] + ".sous-statuts.json", "w", encoding="utf-8"))
    print("adresses:", len(emails), "| verdicts:", dict(collections.Counter(verdict.values())),
          "| par:", dict(collections.Counter(source.values())), "| cout $:", {k: round(v, 4) for k, v in cost.items()})
    if paid:
        print("ALERTE : Icypeas est redevenu payant. Repasser le carnet composio.md et les skills de prospection a ZeroBounce seul.")
    if len(verdict) < len(emails):
        print("SANS VERDICT :", len(emails) - len(verdict), "(ne pas les garder ; relancer)")
        sys.exit(1)
