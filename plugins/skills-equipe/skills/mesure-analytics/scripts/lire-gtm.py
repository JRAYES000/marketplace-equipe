"""Liste balises, labels Ads, evenements GA4 et declencheurs d'un gtm.js servi.

Usage : curl -s "https://www.googletagmanager.com/gtm.js?id=GTM-XXXX" -o gtm.js
        python -I lire-gtm.py gtm.js
"""
import json
import re
import sys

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
}
CHAMPS = ("vtp_tagId", "vtp_conversionId", "vtp_conversionLabel", "vtp_eventName",
          "vtp_measurementIdOverride")


def charger(chemin):
    texte = open(chemin, encoding="utf-8").read()
    m = re.search(r"var data = (\{.*?\});\s*\n", texte, re.S)
    if not m:
        sys.exit("Bloc 'var data' introuvable : ce fichier n'est pas un gtm.js servi.")
    return json.loads(m.group(1))["resource"]


def decrire_predicat(p):
    arg0 = p.get("arg0")
    cible = "evenement" if arg0 == ["macro", 0] else f"variable {arg0}"
    return f"{cible} {p.get('function')} {p.get('arg1')!r}"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    r = charger(sys.argv[1])
    tags, preds = r["tags"], r["predicates"]
    declencheurs = {i: [] for i in range(len(tags))}
    for regle in r.get("rules", []):
        conds = [decrire_predicat(preds[c]) for op in regle if op[0] == "if" for c in op[1:]]
        for op in regle:
            if op[0] == "add":
                for t in op[1:]:
                    declencheurs[t].append(" ET ".join(conds))
    for i, t in enumerate(tags):
        f = t.get("function", "?")
        infos = ", ".join(f"{k[4:]}={t[k]}" for k in CHAMPS if k in t)
        print(f"[{i}] {NOMS.get(f, f)} {infos}".rstrip())
        for d in declencheurs[i] or ["(aucun declencheur)"]:
            print(f"      quand : {d}")
    evts = sorted({p["arg1"] for p in preds
                   if p.get("arg0") == ["macro", 0] and not str(p.get("arg1")).startswith("gtm.")})
    print("\nEvenements dataLayer ecoutes :", ", ".join(evts) or "aucun")


if __name__ == "__main__":
    main()
