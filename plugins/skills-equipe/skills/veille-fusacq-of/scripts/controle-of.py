"""Contrôle public d'un organisme de formation avant achat : société, NDA, bilan, CPF, BODACC. Gratuit, sans compte.
Usage : python controle-of.py SIREN [SIREN...]"""
import datetime as dt
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ANNUAIRE = "https://recherche-entreprises.api.gouv.fr/search?"
DGEFP = "https://dgefp.opendatasoft.com/api/explore/v2.1/catalog/datasets/liste-publique-des-of-v2/records?"
CDC = "https://opendata.caissedesdepots.fr/api/explore/v2.1/catalog/datasets/{}/records?"
BODACC = "https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales/records?"
FORMES = {"5710": "SAS ou SASU", "5499": "SARL ou EURL", "5498": "EURL"}


def lire(base, **params):
    requete = urllib.request.Request(base + urllib.parse.urlencode(params), headers={"User-Agent": "controle-of"})
    for essai in range(3):
        try:
            with urllib.request.urlopen(requete, timeout=30) as reponse:
                return json.load(reponse)
        except (urllib.error.URLError, TimeoutError) as erreur:
            if essai == 2 or getattr(erreur, "code", 0) in (400, 404):
                raise
            time.sleep(2 * (essai + 1))


def il_y_a(mois):
    aujourdhui = dt.date.today()
    rang = aujourdhui.year * 12 + aujourdhui.month - 1 - mois
    return f"{rang // 12}-{rang % 12 + 1:02d}"


def controler(siren):
    faits, alertes = [], []

    trouve = [r for r in lire(ANNUAIRE, q=siren, per_page=1).get("results", []) if r.get("siren") == siren]
    if trouve:
        societe = trouve[0]
        forme, creation = str(societe.get("nature_juridique") or ""), societe.get("date_creation") or ""
        faits.append(f"Société : {societe.get('nom_complet')}, {FORMES.get(forme, 'forme ' + forme)}, créée le {creation}")
        if forme not in FORMES:
            alertes.append("forme hors de la liste SAS, SASU, SARL, EURL")
        if societe.get("etat_administratif") != "A":
            alertes.append("société cessée")
        if not (societe.get("complements") or {}).get("est_qualiopi"):
            alertes.append("Qualiopi non signalé à l'Annuaire des entreprises")
        if creation[:7] >= il_y_a(26):
            alertes.append("société de moins de 26 mois : date de première certification Qualiopi à demander (suspension possible)")
    else:
        alertes.append("absente de l'Annuaire des entreprises (SIREN faux ou non diffusible)")

    declarations = lire(DGEFP, where=f'siren="{siren}"', limit=5).get("results", [])
    for d in declarations:
        stagiaires = d.get("informationsdeclarees_nbstagiaires")
        faits.append(
            f"NDA {d.get('numerodeclarationactivite')} : dernière déclaration le {d.get('informationsdeclarees_datedernieredeclaration')}, "
            f"fin d'exercice {d.get('informationsdeclarees_finexercice')}, {stagiaires} stagiaire(s)")
        if stagiaires:
            continue
        if (d.get("informationsdeclarees_finexercice") or "") >= dt.date.today().isoformat():
            alertes.append("premier exercice en cours, bilan pas encore dû : il devra montrer une activité, sinon NDA caduque")
        else:
            alertes.append("aucun stagiaire au dernier bilan : NDA caduque si le bilan ne montre aucune activité")
    if not declarations:
        alertes.append("absente de la liste publique des organismes déclarés : NDA à prouver")

    entrees = lire(CDC.format("entree_sortie_formation"), limit=1, select="max(annee_mois) as dernier, sum(entrees_formation) as total",
                   where=f'startswith(siret_of_contractant,"{siren}") and entrees_formation>0').get("results", [])
    offres = lire(CDC.format("moncompteformation_catalogueformation"), limit=0, where=f'startswith(siret,"{siren}")').get("total_count", 0)
    dernier = (entrees[0].get("dernier") or "")[:7] if entrees else ""
    total = entrees[0].get("total") if entrees else 0
    faits.append(f"CPF : {offres} offre(s) en ligne, {total} entrée(s) depuis 2022" + (f", la dernière en {dernier}" if dernier else ""))
    if not total:
        alertes.append("aucune entrée CPF depuis 2022 : accès EDOF peut-être jamais ouvert, ou désactivable ; preuve à demander")
    elif dernier < il_y_a(12):
        alertes.append("aucune entrée CPF depuis un an : accès EDOF désactivable, preuve d'accès actif à demander")

    annonces = lire(BODACC, where=f'registre like "{siren}"', order_by="dateparution desc", limit=100).get("results", [])
    faits.append("BODACC : " + (" ; ".join(f"{a.get('dateparution')} {a.get('familleavis_lib')}" for a in annonces[:4]) or "aucune annonce"))
    if any("collective" in (a.get("familleavis_lib") or "").lower() for a in annonces):
        alertes.append("procédure collective publiée au BODACC")
    return faits, alertes


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    sirens = [re.sub(r"\s", "", a) for a in sys.argv[1:]]
    if not sirens or any(not re.fullmatch(r"\d{9}", s) for s in sirens):
        sys.exit("Usage : python controle-of.py SIREN [SIREN...] (9 chiffres chacun)")
    echec = False
    for siren in sirens:
        print(f"== {siren}")
        try:
            faits, alertes = controler(siren)
        except (urllib.error.URLError, TimeoutError, ValueError) as erreur:
            echec = True
            print(f"  ÉCHEC, rien à conclure : {erreur}")
            continue
        for fait in faits:
            print("  " + fait)
        for alerte in alertes:
            print("  ALERTE : " + alerte)
    sys.exit(1 if echec else 0)


if __name__ == "__main__":
    main()
