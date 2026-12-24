#!/usr/bin/env bash
# Detecte une cle d'API, ou une donnee reelle de candidat France Travail, dans des
# fichiers. Sortie 1 si quelque chose est trouve.
#
#   scripts/scan-secrets.sh fichier1 fichier2 ...   -> scanne ces fichiers
#   scripts/scan-secrets.sh                          -> scanne tout le depot
#
# Utilise par le hook pre-commit (scripts/installer-garde-fou.sh) et par
# l'Action .github/workflows/scan-secrets.yml.

set -u

MOTIFS='apify_api_[A-Za-z0-9]{30,}|sk-or-v1-[a-f0-9]{40,}|ntn_[A-Za-z0-9]{30,}|secret_[A-Za-z0-9]{35,}|sk-ant-[A-Za-z0-9_-]{40,}|sk-proj-[A-Za-z0-9_-]{40,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[0-9A-Za-z-]{20,}|AIza[0-9A-Za-z_-]{35}|xkeysib-[a-f0-9]{40,}|\b[ca]k_[A-Za-z0-9_-]{16,}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}:[0-9a-f]{32}|-----BEGIN [A-Z ]*PRIVATE KEY-----'

# Donnees de candidats (24/12/2026) : la skill france-travail-extraction lit de vrais CV, et ce
# depot est public. Un telephone ou un e-mail n'y entre que s'il est visiblement invente :
# numero en 00 00 00 (ou 06 12 34 56 78), adresse qui contient « exemple » ou « example ».
# ADRESSES_CONNUES : les adresses inventees des tests, d'avant cette regle. Un nom seul ne se
# detecte pas : le relire a l'oeil avant de commiter le journal.
RE_TEL='(\+33|\+590|\+594|\+596|\+262|0)[ .]?[1-9]([ .]?[0-9]{2}){4}'
RE_MAIL='[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
ADRESSES_CONNUES='^([xyz]@.*|mdurand@gmail\.com|paul\.durand@yahoo\.com|camille93@gmail\.com?|contact@mesdroitschomage\.fr)$'
donnees_reelles() {
  grep -n -I -o -E "$RE_TEL" "$1" 2>/dev/null | tr -d '\r' | while IFS=: read -r n v; do
    c=$(printf '%s' "$v" | tr -cd '0-9')
    case "$c" in *000000|*0000000?|*000000??|*12345678) ;; *) printf '%s ' "$n" ;; esac
  done
  grep -n -I -o -E "$RE_MAIL" "$1" 2>/dev/null | tr -d '\r' | grep -v -i -E 'ex[ea]mple' \
    | while IFS=: read -r n v; do
        printf '%s' "$v" | grep -q -i -E "$ADRESSES_CONNUES" || printf '%s ' "$n"
      done
}

if [ "$#" -gt 0 ]; then
  CIBLES=("$@")
else
  mapfile -t CIBLES < <(git ls-files)
fi

TROUVE=0
PERSO=0

for f in "${CIBLES[@]}"; do
  [ -f "$f" ] || continue

  case "$f" in
    scripts/scan-secrets.sh|.github/workflows/scan-secrets.yml) continue ;;
  esac

  # Un .env suivi par git est une faute en soi, meme vide.
  case "$(basename "$f")" in
    .env|.env.*)
      if [ "$(basename "$f")" != ".env.example" ]; then
        echo "REFUS  $f : un fichier .env ne se commite jamais (seul .env.example est autorise)."
        TROUVE=1
        continue
      fi
      ;;
  esac

  # -I : ignore le binaire. Les fins de ligne CRLF ne genent pas grep -E.
  if LIGNES=$(grep -n -I -E "$MOTIFS" "$f" 2>/dev/null); then
    NUMS=$(printf '%s\n' "$LIGNES" | cut -d: -f1 | tr '\n' ' ')
    echo "REFUS  $f : cle d'API detectee ligne(s) $NUMS"
    TROUVE=1
  fi

  case "$f" in
    */skills/france-travail-extraction/*)
      NUMS=$(donnees_reelles "$f")
      if [ -n "$NUMS" ]; then
        echo "REFUS  $f : telephone ou e-mail reel ligne(s) $NUMS: mettre un exemple invente (06 00 00 00 01, nom@exemple.fr)."
        PERSO=1
      fi ;;
  esac
done

if [ "$PERSO" -ne 0 ]; then
  echo ""
  echo "Ce depot est PUBLIC : aucune donnee reelle de candidat n'y entre, meme pour raconter un incident."
fi

if [ "$TROUVE" -ne 0 ]; then
  cat <<'FIN'

-------------------------------------------------------------------
Ce depot est PUBLIC. Une cle poussee dedans est compromise.

Que faire :
  1. Retirer la valeur du fichier ; la lire depuis une variable
     d'environnement a la place.
  2. Si elle a deja ete poussee : la REVOQUER sur le service concerne.
     Reecrire l'historique ne suffit pas, la valeur a ete vue.

Les cles de l'equipe vivent dans JRAYES000/claude-config (prive),
fichier env/secrets.md. Elles n'en sortent pas.
-------------------------------------------------------------------
FIN
  exit 1
fi

exit "$PERSO"
