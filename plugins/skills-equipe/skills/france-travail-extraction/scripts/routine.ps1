# Routine quotidienne France Travail de l'Ecole (v11.20, Julien 20/12/2026). Fichier en ASCII.
# Lancee chaque matin par la tache planifiee Windows creee par installer-routine.ps1.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File routine.ps1 [-Cible 100] [-Taille 40] [-Voir]
#
# 1. charge le jeton Notion ; 2. routine.js choisir : requetes du jour (rotation) ;
# 2 bis. routine.js garde : rien ne part si la cible du jour est atteinte ou si un autre poste a pris le lot ;
# 3. lancer-lot.ps1 -SansFil : un lot, passe apres passe, jusqu'a -Cible entrees en campagne ;
# 4. routine.js bilan : compte du jour, rendement de chaque passe, requetes taries suspendues.
# -Voir : affiche les requetes choisies et le prompt, ne lance rien.
# Journal : <dossier d'etat>\routine\AAAA-MM-JJ.log. Code 0 : cible atteinte ; 2 : sous la cible ;
# 1 : lot non lance. Le workflow n8n 119 alerte par e-mail si la base n'a pas recu le lot.
param(
  [int]$Cible = 100,
  [int]$Taille = 40,
  [switch]$Voir
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$scripts = $PSScriptRoot
$etat = if ($env:FT_DOSSIER) { $env:FT_DOSSIER } else { Join-Path $HOME '.france-travail-extraction' }
$dossier = Join-Path $etat 'routine'
$session = Join-Path $dossier 'session'
New-Item -ItemType Directory -Force -Path $session | Out-Null
$date = Get-Date -Format 'yyyy-MM-dd'
$journal = Join-Path $dossier "$date.log"
function Write-Journal([string]$t) {
  $l = "$(Get-Date -Format 'HH:mm:ss') $t"
  Write-Host $l
  Add-Content -Path $journal -Value $l -Encoding utf8
}

# v11.21.1 : navigateurs Playwright dans un dossier reel s'il existe (voir navigateur.js) ; le
# serveur MCP Playwright de la CLI herite de cette variable.
$navigateurs = Join-Path $HOME 'Claude\Tools\ms-playwright'
if (-not $env:PLAYWRIGHT_BROWSERS_PATH -and (Test-Path $navigateurs)) { $env:PLAYWRIGHT_BROWSERS_PATH = $navigateurs }

# Git Bash par son chemin : "bash" seul peut lancer WSL.
$bash = Join-Path $env:ProgramFiles 'Git\bin\bash.exe'
if (-not (Test-Path $bash)) { Write-Journal "ARRET : Git Bash introuvable ($bash)"; exit 1 }

Write-Journal "routine France Travail : cible $Cible entrees en campagne, $Taille CV par passe"
& $bash (Join-Path $scripts 'charger-secrets.sh') | ForEach-Object { Write-Journal "$_" }
if ($LASTEXITCODE -ne 0) { Write-Journal "ARRET : charger-secrets.sh, code $LASTEXITCODE"; exit 1 }

$choixJson = & node (Join-Path $scripts 'routine.js') choisir --cible $Cible --taille $Taille
if ($LASTEXITCODE -ne 0) { Write-Journal "ARRET : routine.js choisir, code $LASTEXITCODE"; exit 1 }
$choix = ($choixJson -join "`n") | ConvertFrom-Json
$requetes = @($choix.passes | ForEach-Object { $_.requete })
$filtres = @($choix.passes | ForEach-Object { $_.filtre })
Write-Journal ("requetes du jour : " + ($requetes -join ' ; '))

$routineJs = (Join-Path $scripts 'routine.js') -replace '\\', '/'
$passesJson = (Join-Path $etat 'routine-passes.json') -replace '\\', '/'
# Le lundi, Claude propose de nouvelles requetes ; elles attendent l'accord de Julien (statut proposee).
$fichierRequetes = (Join-Path (Split-Path $scripts -Parent) 'routine\requetes.json') -replace '\\', '/'
$propositions = if ((Get-Date).DayOfWeek -eq 'Monday') {
  "- LUNDI, apres la derniere passe et avant de fermer le navigateur : sonde jusqu'a 3 requetes nouvelles (absentes de ``$fichierRequetes``, tous statuts confondus), proches de la cible de l'Ecole, avec les deux filtres habituels ; releve le nombre de resultats de chacune, ne les enregistre pas et n'ouvre aucun profil. Ajoute-les a ce fichier avec ``statut`` = ``proposee``, ``rendement`` = null et une ``note`` (nombre de resultats, date). Ne change aucune autre ligne et ne passe jamais une requete a ``validee`` : seul Julien valide. Verifie que le fichier reste un JSON valide (``node -e`` avec JSON.parse), puis commit et push sur main."
} else {
  "- Ne modifie pas ``routine/requetes.json``."
}
$consignes = @"
- ROUTINE QUOTIDIENNE, personne devant l'ecran : aucune question, aucune attente d'une reponse.
- Objectif du jour : $Cible entrees en campagne (fiches ecrites aujourd'hui avec Email, Objet, Accroche et Relance). Juste apres le ``publier`` de chaque passe, AVANT ``nettoyer-cv.sh`` (il supprime le jeton Notion), lance ``node "$routineJs" compte`` et lis ``entrees=N``. N >= $Cible : arrete les passes, meme s'il reste des requetes. Sinon passe a la requete suivante. Requetes epuisees avant $Cible : termine et dis-le.
- Une requete qui ne donne aucun nouveau profil avec CV : note ``cv`` = 0 et passe a la suivante, sans insister.
- Avant le compte rendu, ecris le fichier ``$passesJson`` : un tableau JSON, une entree par passe faite, ``[{"requete":"<mot-cle exact>","cv":<nouveaux profils avec CV parcourus>,"fiches":<fiches ecrites>}]``. Rien d'autre dans ce fichier.
- Ne lance aucune requete hors de la liste ci-dessus.
$propositions
"@

$lot = @{
  Requete   = $requetes
  Filtre    = $filtres
  Taille    = $Taille
  Consignes = $consignes
  Dossier   = $session
}
if ($Voir) { & (Join-Path $scripts 'lancer-lot.ps1') @lot -Voir; exit 0 }

# v11.21 : un seul lot par jour, meme si la tache est installee sur plusieurs postes.
$ErrorActionPreference = 'Continue'
& node (Join-Path $scripts 'routine.js') garde $date --cible $Cible 2>&1 | ForEach-Object { Write-Journal "$_" }
$garde = $LASTEXITCODE
$ErrorActionPreference = 'Stop'
if ($garde -eq 10 -or $garde -eq 11) { Remove-Item (Join-Path $etat 'secrets.env') -ErrorAction SilentlyContinue; Write-Journal "pas de lot sur ce poste (garde : code $garde)"; exit 0 }
if ($garde -ne 0) { Write-Journal "ARRET : routine.js garde, code $garde"; exit 1 }

& (Join-Path $scripts 'lancer-lot.ps1') @lot -SansFil -Journal $journal
Write-Journal "lot termine, code $LASTEXITCODE"

# nettoyer-cv.sh a supprime le jeton Notion en fin de lot : le recharger pour le bilan, puis l'effacer.
& $bash (Join-Path $scripts 'charger-secrets.sh') | Out-Null
$ErrorActionPreference = 'Continue'
& node (Join-Path $scripts 'routine.js') bilan $date --cible $Cible 2>&1 | ForEach-Object { Write-Journal "$_" }
$code = $LASTEXITCODE
& node (Join-Path $scripts 'routine.js') liberer $date 2>&1 | ForEach-Object { Write-Journal "$_" }
Remove-Item (Join-Path $etat 'secrets.env') -ErrorAction SilentlyContinue
Write-Journal "bilan : code $code (0 = cible atteinte, 2 = sous la cible)"
exit $code
