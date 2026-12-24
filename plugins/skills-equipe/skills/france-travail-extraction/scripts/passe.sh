#!/usr/bin/env bash
# Une passe en deux commandes (v11.22, 21/12/2026). Remplace la suite d'appels des phases 1 a 3, puis
# celle des phases 5 et 6 : moins d'allers-retours, et les CV d'un tour sont lus pendant que le tour
# suivant tourne. Mesure du 21/12/2026, avant : 41 appels et 40 min pour 7 passes.
#
#   bash passe.sh extraire "<requete>" <filtre> <taille> ["<nom de la recherche enregistree>"]
#       jeton, base, preparation, connexion, recherche (creee si elle manque), parcours, lecture des
#       CV, puis la revue. Reste a ecrire choix.json (Phase 4).
#   bash passe.sh reprendre
#       passe coupee en route (delai de commande) : repart du dernier tour, puis finit comme extraire.
#   bash passe.sh cloturer
#       lot, Notion, relecture, compte, passe notee, CV effaces, puis la passe suivante (Ecole seulement).
#       Options transmises a « routine.js suivante » : --cible N --taille N --parmi "a;b"
#   bash passe.sh abandonner  lot arrete avant « cloturer » : CV et fichiers de travail effaces, rien d'ecrit
#   bash passe.sh filtres     profils sautes avant tout CV, avec la regle (avant « cloturer »)
#
# A lancer depuis le dossier de la session (Playwright n'accepte que ses fichiers). Fichiers de travail :
# <dossier d'etat>/passe/, vides par « cloturer ». Code 0 : tout est bon. 4 : connexion a faire a la main.
# 5 : recherche ou parcours en echec. Sinon, le code du script qui a echoue.
set -u
# v11.22.4 : avec ce reglage de Git Bash, pdftotext et tesseract recoivent des chemins « /c/... » illisibles et
# rendent du vide, sans erreur (23/12/2026 : aucun email lu sur deux passes, 80 CV).
unset MSYS_NO_PATHCONV MSYS2_ARG_CONV_EXCL
S="$(cd "$(dirname "$0")" && pwd)"
ETAT="${FT_DOSSIER:+$(cygpath -u "$FT_DOSSIER" 2>/dev/null || printf '%s' "$FT_DOSSIER")}"; ETAT="${ETAT:-$HOME/.france-travail-extraction${FT_PROJET:+-$FT_PROJET}}"
T="$ETAT/passe"
W=$(cygpath -m "$S" 2>/dev/null || printf '%s' "$S"); TW=$(cygpath -m "$T" 2>/dev/null || printf '%s' "$T")
CMD="${1:-}"; [ $# -gt 0 ] && shift
# La reponse recopie le code execute apres « ### Ran Playwright code » : on ne garde que le resultat, sinon
# un message d'erreur ecrit dans le code passe pour une erreur (3 recherches recreees en double le 21/12/2026).
nav() { node "$W/navigateur.js" browser_run_code_unsafe "{\"filename\":\".playwright-mcp/$1\"}" 2>&1 | sed '/^### Ran Playwright code/,$d'; }
champ() { printf '%s' "$1" | grep -oE "\"$2\":(\"[^\"]*\"|[0-9]+|true|false)" | head -1 | sed -E 's/^"[^"]*"://; s/^"//; s/"$//'; }
# CV d'un lot jamais cloture (v11.24, Julien, 24/12/2026 : aucun CV garde sur le PC).
restes() { find "$ETAT/telechargements" -name 'Document*.pdf' "$@" 2>/dev/null | wc -l; }
effacer() { bash "$S/nettoyer-cv.sh" "$T"/*.tsv "$T"/*.err "$T"/*.json "$T"/*.txt "$T"/*.sh | tail -1; local c=${PIPESTATUS[0]}; rmdir "$T" 2>/dev/null; return "$c"; }
arret() { echo "ARRET : $1"; exit "$2"; }

# Page figee (21/12/2026 : plus aucune reponse apres une heure de parcours) : on ferme le navigateur, la
# connexion le rouvre. Sans navigateur ouvert, rien a faire.
degeler() {
  [ -d .playwright-mcp ] || return 0
  node "$W/navigateur.js" etat >/dev/null 2>&1 || return 0
  echo 'async (page) => await page.evaluate(() => "page vivante")' > .playwright-mcp/ft-vivant.js
  timeout 45 node "$W/navigateur.js" browser_run_code_unsafe '{"filename":".playwright-mcp/ft-vivant.js"}' 2>&1 | sed '/^### Ran/,$d' | grep -q 'page vivante' && return 0
  echo "page figee : navigateur redemarre"; node "$W/navigateur.js" arreter >/dev/null 2>&1
}

T0="$ETAT/telechargements/_cv-lot100"
# CV isoles pour le tour k, et CV lus : une lecture coupee se refait.
isoles() { find "$T0/tour-$1/Downloads" -name 'Document*.pdf' 2>/dev/null | wc -l; }
lus() { [ -f "$T/cv-$1.tsv" ] && grep -vc '^===' "$T/cv-$1.tsv" || echo 0; }

if [ "$CMD" = reprendre ]; then
  # Passe coupee (delai, session fermee) : on repart du dernier tour, navigateur encore ouvert.
  [ -f "$T/depart.sh" ] || arret "aucune passe a reprendre" 1
  . "$T/depart.sh"
  n=$(ls -d "$T0"/tour-* 2>/dev/null | sed 's/.*tour-//' | sort -n | tail -1); n=${n:-0}; f=ft-suite.js
elif [ "$CMD" = extraire ]; then
  REQ="${1:?requete}"; FILTRE="${2:?filtre}"; TAILLE="${3:?taille}"
  # Nom de la recherche : 4e argument, sinon champ « recherche » de requetes.json, sinon deduit du mot-cle.
  NOM="${4:-$(node -e '
    const q=process.argv[1],r=require(process.argv[2]).requetes.find(x=>x.requete===q),s=q.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    process.stdout.write((r&&r.recherche)||s[0].toUpperCase()+s.slice(1)+" dispo immediate maj 3 mois")' "$REQ" "$W/../routine/requetes.json")}"
  [ -e "$T/passe.json" ] && arret "une passe n'est pas cloturee ($(cat "$T/passe.json")) : passe.sh cloturer d'abord, ou passe.sh abandonner" 1
  # Moins de 15 minutes : le lot tourne peut-etre encore dans une autre session, on n'y touche pas.
  if [ "$(restes)" -gt 0 ]; then
    [ "$(restes -mmin -15)" -eq 0 ] || arret "un lot recent a encore ses CV : passe.sh reprendre, ou passe.sh abandonner" 1
    echo "CV d'un lot interrompu : $(restes), effaces"; effacer || arret "CV de l'ancien lot non effaces" 1
  fi
  mkdir -p "$T"; rm -f "$T"/cv*.tsv "$T"/cv*.tsv.err "$T/depart.sh"
  DEB=$(date +%s); JOUR=$(date +%F)   # jour du debut : une passe finie apres minuit reste au meme lot
  bash "$S/charger-secrets.sh" >/dev/null || arret "jeton Notion" 1
  node "$W/notion.js" situer "$TW/connus.json" | grep -E '^total=|^connus' || arret "lecture de Notion" 1
  OPT=(); [ "$FILTRE" != aucun ] && OPT=(--filtre "$FILTRE")
  node "$W/playwright.js" preparer "$TW/connus.json" "$TAILLE" "${OPT[@]}" | grep -E '^pre-filtre' || arret "preparation Playwright" 1
  degeler
  R=$(nav ft-connexion.js)
  if [ "$(champ "$R" connecte)" != true ]; then R=$(nav ft-connexion.js); fi
  # Pas de reponse n'est pas « pas connecte » : PC sature (22/12/2026, 0,9 Go de memoire libre).
  [ -n "$(champ "$R" connecte)" ] || arret "le navigateur ne repond pas ($(printf '%s' "$R" | head -c 150)) : PC sature ? liberer de la memoire, puis relancer" 5
  [ "$(champ "$R" connecte)" = true ] || arret "connexion France Travail a faire dans la fenetre Playwright (clic : $(champ "$R" clic))" 4
  node "$W/playwright.js" recherche "$NOM" >/dev/null
  R=$(nav ft-recherche.js)
  if printf '%s' "$R" | grep -q 'ERREUR : recherche enregistree introuvable'; then
    echo "recherche « $NOM » absente : creation"
    node "$W/playwright.js" nouvelle "$REQ" "$NOM" >/dev/null
    R=$(nav ft-nouvelle.js)
  fi
  ENTETE=$(printf '%s' "$R" | grep -oE '[0-9][0-9  ]* r[^ ]*sultats? pour[^"\\]*' | head -1)
  [ -n "$ENTETE" ] || arret "recherche « $NOM » : $(printf '%s' "$R" | head -c 400)" 5
  echo "recherche : $ENTETE"
  bash "$S/ocr-par-tour.sh" 0 "$T/cv-0.tsv" 2>/dev/null
  n=0; f=ft-extraction.js
  printf 'REQ=%q FILTRE=%q TAILLE=%q DEB=%q JOUR=%q\n' "$REQ" "$FILTRE" "$TAILLE" "$DEB" "$JOUR" > "$T/depart.sh"
fi
if [ "$CMD" = extraire ] || [ "$CMD" = reprendre ]; then
  pid=""; reprises=0
  while [ $n -lt 40 ]; do
    R=$(nav $f); n=$((n + 1)); f=ft-suite.js
    bash "$S/ocr-par-tour.sh" $n "$T/cv-$n.tsv" --isoler 2>/dev/null
    [ -n "$pid" ] && wait "$pid"
    bash "$S/ocr-par-tour.sh" $n "$T/cv-$n.tsv" --lire & pid=$!
    A=$(champ "$R" arret)
    echo "tour $n : parcourus $(champ "$R" total), CV $(champ "$R" nouveauxTotal), arret : ${A:-$(printf '%s' "$R" | head -c 200)}"
    [ "$A" = budget ] && continue
    # « pagination bloquee », « panneau absent » et « liste bloquee » sont souvent passagers : deux reprises au plus.
    case "$A" in "pagination bloquee"*|"panneau absent"*|"liste bloquee") [ $reprises -lt 2 ] && { reprises=$((reprises + 1)); sleep 5; continue; };; esac
    break
  done
  [ -n "$pid" ] && wait "$pid"
  nav ft-fin.js >/dev/null
  for k in $(seq 1 $n); do
    [ "$(lus $k)" -ge "$(isoles $k)" ] && continue
    echo "=== TOUR $k ===" > "$T/cv-$k.tsv"; bash "$S/ocr-par-tour.sh" $k "$T/cv-$k.tsv" --lire
    [ "$(lus $k)" -ge "$(isoles $k)" ] || echo "ATTENTION : tour $k, $(lus $k) CV lus sur $(isoles $k)"
  done
  : > "$T/cv.tsv"; for k in $(seq 1 $n); do [ -f "$T/cv-$k.tsv" ] && cat "$T/cv-$k.tsv" >> "$T/cv.tsv"; done
  node -e '
    const fs=require("fs"),path=require("path"),[,etat,t,requete,filtre,taille,deb,date]=process.argv;
    const j=JSON.parse(fs.readFileSync(path.join(etat,"telechargements","ft-journal.json"),"utf8"));
    const d=j.length?j[j.length-1].recherche:null,l=j.filter(r=>r.recherche===d),n=f=>l.filter(f).length;
    const p={date,requete,filtre,taille:+taille,parcourus:l.length,deja:n(r=>r.deja&&!r.sansCV&&!r.filtre),juges_sur_liste:n(r=>r.liste),sans_cv:n(r=>r.sansCV),filtres:n(r=>r.filtre),cv:n(r=>!r.deja),secondes_extraction:Math.round(Date.now()/1000-deb)};
    fs.writeFileSync(path.join(t,"passe.json"),JSON.stringify(p));
    const f=path.join(etat,"sans-cv.json");let v={};try{v=JSON.parse(fs.readFileSync(f,"utf8"))}catch{}
    for(const h in v)if(Date.now()-Date.parse(v[h])>30*864e5)delete v[h];
    for(const r of l)if(r.sansCV&&r.emp)v[r.emp]=date;
    fs.writeFileSync(f,JSON.stringify(v));console.log("passe : "+JSON.stringify(p));
  ' "$(cygpath -m "$ETAT" 2>/dev/null || printf '%s' "$ETAT")" "$TW" "$REQ" "$FILTRE" "$TAILLE" "$DEB" "$JOUR" || arret "journal du parcours" 5
  # Rien lu alors que la liste n'est pas finie : panne du site, pas une requete epuisee. La passe n'est pas
  # notee (une passe a 0 CV suspend la requete 14 jours).
  if grep -q '"cv":0,' "$T/passe.json" && [ "$A" != "fin de liste" ] && [ "$A" != budget ]; then
    bash "$S/nettoyer-cv.sh" "$T/cv.tsv" "$T/connus.json" "$T/passe.json" "$T/depart.sh" >/dev/null
    arret "aucun CV lu ($A) : passe annulee, relancer la meme commande" 5
  fi
  node "$W/assembler.js" revue "$TW/cv.tsv"
  echo "A ecrire : $TW/choix.json, puis « passe.sh cloturer »"
elif [ "$CMD" = abandonner ]; then
  node "$W/navigateur.js" arreter >/dev/null 2>&1   # sinon il peut encore ecrire un CV
  effacer || arret "des CV restent sur le PC" 1
elif [ "$CMD" = filtres ]; then
  node "$W/assembler.js" filtres
elif [ "$CMD" = cloturer ]; then
  [ -f "$T/passe.json" ] || arret "aucune passe a cloturer" 1
  [ -f "$T/choix.json" ] || arret "choix.json absent de $TW" 1
  REQ=$(node -p 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).requete' "$TW/passe.json")
  AUJ=$(node -p 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).date' "$TW/passe.json")
  node "$W/assembler.js" lot --choix "$TW/choix.json" --requete "$REQ" --date "$AUJ" --sortie "$TW/lot.json" "$TW/cv.tsv" | cut -c1-260
  [ "${PIPESTATUS[0]}" -eq 0 ] || arret "lot refuse, rien ecrit : corriger choix.json puis relancer" 2
  node "$W/notion.js" publier "$TW/lot.json" | tee "$T/publier.txt"; C=${PIPESTATUS[0]}
  # v11.25 : « cloturer » relance apres un code 2 ou 3 trouve ses propres fiches « deja en base ». Le bilan garde
  # la premiere liste de doublons, sinon la passe comptait 0 fiche et sa requete sortait 14 jours.
  [ -f "$T/publier-1.txt" ] || { grep -qE '^lot=|INDISPONIBLE' "$T/publier.txt" && cp "$T/publier.txt" "$T/publier-1.txt"; }
  [ "$C" -eq 0 ] || arret "publication Notion, code $C : les fichiers de la passe restent en place" "$C"
  node -e '
    const fs=require("fs"),[,t,w]=process.argv,R=require(w+"/routine.js"),att=R.attente(),r=f=>fs.readFileSync(t+"/"+f,"utf8");
    const p=JSON.parse(r("passe.json")),lot=JSON.parse(r("lot.json")),txt=r("publier-1.txt"),n=s=>(s||"").trim();
    const hors=new Set([...txt.matchAll(/^  doublon retire : (.*?) \((?:deja en base|deux fois)/gm)].map(m=>m[1]));
    const ecrits=lot.filter(o=>!hors.has([o.Nom,o.Prenom].filter(Boolean).join(" ")));
    const pl=ecrits.filter(o=>R.complete(o));
    const q={date:p.date,requete:p.requete,cv:p.cv,fiches:ecrits.length,entrees:pl.filter(o=>!R.enAttente(o,att)).length,messagerie_en_attente:pl.filter(o=>R.enAttente(o,att)).length,avec_email:ecrits.filter(o=>n(o.Email)).length,parcourus:p.parcourus,sans_cv:p.sans_cv,filtres:p.filtres,secondes_extraction:p.secondes_extraction};
    fs.writeFileSync(t+"/note.json",JSON.stringify(q));
  ' "$TW" "$W" || arret "bilan de la passe" 1
  # v11.25 : sous un profil, rien pour la routine de l'Ecole (une passe mdc comptait dans ses 14 passes du jour).
  if [ -n "${FT_PROJET:-}" ]; then echo "passe faite : $(cat "$T/note.json")"
  else node "$W/routine.js" passe "$(cat "$T/note.json")"; fi
  effacer || echo "ATTENTION : des CV restent sur le PC, relancer passe.sh abandonner"
  [ -n "${FT_PROJET:-}" ] || echo "suivante : $(node "$W/routine.js" suivante "$AUJ" "$@")"
else
  sed -n '2,21p' "$0"; exit 1
fi
