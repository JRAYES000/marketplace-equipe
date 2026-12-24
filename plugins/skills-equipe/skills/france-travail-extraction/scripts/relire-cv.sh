#!/usr/bin/env bash
# Relire une adresse douteuse sur le CV (v11.25, SKILL.md etape 2) : lignes du « @ », puis image de la page 1.
#   bash relire-cv.sh "Document (3).pdf" "Document (17).pdf"      noms donnes par la revue
# Images rangees a cote des CV, effacees avec eux par « passe.sh cloturer ».
set -u
# Memes precautions que emails-depuis-cv.sh : chemins « /c/... » illisibles, poppler absent du PATH (portable).
unset MSYS_NO_PATHCONV MSYS2_ARG_CONV_EXCL
for d in "${LOCALAPPDATA:-}/Microsoft/WinGet/Packages"/oschwartz10612.Poppler_*/poppler-*/Library/bin "/c/Program Files/poppler/Library/bin"; do
  [ -d "$d" ] && PATH="$PATH:$d"
done
export PATH
for o in pdftotext pdftoppm; do command -v "$o" >/dev/null 2>&1 || { echo "ERREUR : $o absent" >&2; exit 1; }; done
ETAT="${FT_DOSSIER:+$(cygpath -u "$FT_DOSSIER" 2>/dev/null || printf '%s' "$FT_DOSSIER")}"; ETAT="${ETAT:-$HOME/.france-travail-extraction${FT_PROJET:+-$FT_PROJET}}"
[ $# -gt 0 ] || { echo "ERREUR : nom de fichier manquant" >&2; exit 1; }
code=0
for n in "$@"; do
  echo "== $n"; vu=0
  while IFS= read -r f; do
    vu=1
    pdftotext "$f" - 2>/dev/null | grep -B1 -A1 '@' || echo "(aucun « @ » dans le texte du PDF)"
    # Grand cote plafonne : une page geante bloquait la lecture six minutes (22/12/2026).
    pdftoppm -scale-to 2340 -png -f 1 -l 1 "$f" "${f%.pdf}" 2>/dev/null
    for i in "${f%.pdf}"-*.png; do [ -f "$i" ] && echo "image : $(cygpath -m "$i" 2>/dev/null || printf '%s' "$i")"; done
  done < <(find "$ETAT/telechargements" -name "$n" 2>/dev/null)
  [ $vu = 1 ] || { echo "ABSENT"; code=1; }
done
exit $code
