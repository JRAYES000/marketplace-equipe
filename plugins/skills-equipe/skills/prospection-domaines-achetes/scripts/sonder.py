"""Step 1. Download one AFNIC daily list, read the registry and the site of a sample, keep contactable rows.

usage: python sonder.py AAAAMMJJ N out.json [DEBUT]      (N = sample size, 0 = whole list)
       DEBUT = domains already drawn for that day: a second draw of 300 is "300 out2.json 300". Without it, the same
       day gives the same draw again.
       One request every 2 s. After about 150 domains the registry holds each answer about 5 s (measured 24/12/2026;
       limits: AFNIC policy of 01/01/2023, art. 4.2), so never two runs at once. 300 domains = 21 minutes: run it in the
       background. An interrupted run resumes from out.json.partiel when launched again with the same arguments.
       python sonder.py --self-check
Prints counts only, never an address.
"""
import json, os, random, re, sys, time, unicodedata, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
from lib import rdap, probe, email_kind, UA, CTX

PACE = 2.0                        # seconds between two registry requests
LIST = "https://www.afnic.fr/wp-media/ftp/domaineTLD_Afnic/%s_CREA_fr.txt"


def norm(s):
    s = unicodedata.normalize("NFD", (s or "").lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "", re.sub(r"\b(sas|sasu|sarl|eurl|sci|ei|sa|selarl|scp|association)\b", " ", s))


def sirene(name):
    """Company matched by name only: a hint to confirm, never a certainty."""
    try:
        u = "https://recherche-entreprises.api.gouv.fr/search?per_page=3&q=" + urllib.parse.quote(name[:80])
        r = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=15, context=CTX))
        n = norm(name)
        for x in r.get("results", []):
            c = [norm(x.get("nom_complet")), norm(x.get("nom_raison_sociale")), norm(x.get("sigle"))]
            if n and any(k and (n == k or n in k or k in n) for k in c) and x.get("etat_administratif") == "A":
                d = next((y for y in x.get("dirigeants", []) if y.get("type_dirigeant") == "personne physique"), {})
                return {"siren": x.get("siren"), "naf": x.get("activite_principale"), "creation": x.get("date_creation"),
                        "effectif": x.get("tranche_effectif_salarie"), "nom": x.get("nom_complet"),
                        "dirigeant": ((d.get("prenoms") or "").split(" ")[0] + " " + (d.get("nom") or "")).strip()}
    except Exception:
        pass
    return {}


def self_check():
    assert email_kind("jean@gmail.com") == "Messagerie grand public"
    assert email_kind("contact@exemple.fr") == "Générique"
    assert email_kind("x@contact.gandi.net") == "Relais d'anonymisation"
    assert email_kind("") == "Aucun"
    assert norm("SAS Dupont & Fils") == "dupontfils"
    print("self-check OK")


if "--self-check" in sys.argv: self_check(); sys.exit(0)
if len(sys.argv) not in (4, 5): sys.exit(__doc__)
day, n, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
first = int(sys.argv[4]) if len(sys.argv) == 5 else 0
part = out + ".partiel"
raw = urllib.request.urlopen(urllib.request.Request(LIST % day, headers={"User-Agent": UA}), timeout=60, context=CTX).read().decode("utf-8", "replace")
domains = [l.strip().lower() for l in raw.splitlines() if l.strip() and not l.startswith("#") and l.strip().lower().endswith(".fr")]
sample = domains if n == 0 else random.Random(int(day)).sample(domains, len(domains))[first:first + n]
print("liste:", len(domains), "| tirage:", len(sample), flush=True)
kept, stats = {}, {"masque": 0, "sans e-mail": 0, "relais": 0, "registre muet": 0}
done = json.load(open(part, encoding="utf-8")) if os.path.exists(part) else {}
if done: print("reprise :", sum(d in done for d in sample), "domaines deja lus", flush=True)
for i, d in enumerate(sample):
    if d not in done:
        t = time.time(); done[d] = rdap(d); time.sleep(max(0, PACE - time.time() + t))
    r = done[d]
    if i % 50 == 49 or d == sample[-1]:
        print(i + 1, "lus au registre |", len(kept), "gardes", flush=True)
        json.dump(done, open(part, "w", encoding="utf-8"), ensure_ascii=False)
    if not r.get("ok"): stats["registre muet"] += 1; continue
    if r["masked"]: stats["masque"] += 1; continue
    kind = email_kind(r.get("email"), (r.get("org") or "") + " " + (r.get("fn") or ""))
    if kind == "Aucun": stats["sans e-mail"] += 1; continue
    if kind == "Relais d'anonymisation": stats["relais"] += 1; continue
    r["email_kind"] = kind; kept[d] = r
with ThreadPoolExecutor(8) as ex:
    for d, s in zip(kept, ex.map(probe, kept)): kept[d]["site"] = s
for d, r in kept.items():
    r["sirene"] = sirene(r.get("org") or r.get("fn") or ""); time.sleep(0.25)
json.dump({"day": day, "rows": kept}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if os.path.exists(part): os.remove(part)
print("ecartes:", stats)
print("gardes (e-mail lu au registre):", len(kept))
states = {}
for r in kept.values(): states[r["site"]["state"]] = states.get(r["site"]["state"], 0) + 1
print("etat des sites:", states)
