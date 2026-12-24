# Lance un lot France Travail dans la CLI Claude Code (v11.10, 2026-12-04).
# Depuis la v11.12, un lot se lance aussi dans Claude Desktop (navigateur par scripts/navigateur.js) :
# -Voir affiche le prompt, a coller dans Desktop apres /skills-equipe:france-travail-extraction.
#
#   powershell -File lancer-lot.ps1 -Requete "infirmière reconversion" -Filtre infirmiere
#   powershell -File lancer-lot.ps1 -Requete "infirmière reconversion","aide-soignante reconversion" `
#       -Filtre infirmiere,aide-soignante -Taille 10
#
# -Requete   : un mot-cle par passe (une seule connexion pour toutes les passes)
# -Filtre    : pre-filtre de chaque passe (scripts/filtres.json), meme ordre ; « aucun » pour aucun
# -Taille    : nouveaux profils avec CV par passe (10)
# -Profil    : profil de la skill (mdc...) ; vide = Ecole Naturo
# -Modele    : claude-sonnet-5-5 par defaut (la skill est ecrite pour lui)
# -Consignes : texte ajoute au prompt
# -Dossier   : dossier de travail de la session (dossier courant par defaut)
# -Voir      : affiche le prompt sans lancer
#
# Abonnement Claude force : les variables qui feraient passer par une cle API ou un autre
# fournisseur sont retirees de l'environnement de ce processus seulement, puis
# « claude auth status » doit repondre authMethod claude.ai, sinon rien ne part.
param(
  [Parameter(Mandatory = $true)][string[]]$Requete,
  [string[]]$Filtre = @(),
  [int]$Taille = 10,
  [string]$Profil = '',
  [string]$Modele = 'claude-sonnet-5-5',
  [string]$Consignes = '',
  [string]$Dossier = (Get-Location).Path,
  [switch]$Voir,
  # v11.20 : -SansFil lance le lot sans fenetre de conversation (claude -p), pour la tache
  # planifiee de scripts/routine.ps1 ; -Journal recoit alors toute la sortie.
  [switch]$SansFil,
  [string]$Journal = ''
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
# Avec -File, « a,b » arrive en une seule chaine : on coupe aux virgules.
$Requete = @($Requete | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$Filtre = @($Filtre | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })

$passe = (Join-Path $PSScriptRoot 'passe.sh') -replace '\\', '/'
$navigateur = (Join-Path $PSScriptRoot 'navigateur.js') -replace '\\', '/'
$date = Get-Date -Format 'dd/MM/yyyy'
$passes = for ($i = 0; $i -lt $Requete.Count; $i++) {
  $r = $Requete[$i]
  $f = if ($i -lt $Filtre.Count -and $Filtre[$i]) { $Filtre[$i] } else { 'aucun' }
  "$($i + 1). ``bash $passe extraire `"$r`" $f $Taille``"
}
$cible = if ($Profil) { "profil $Profil" } else { 'Ecole Naturo (sans profil)' }

$prompt = @"
/skills-equipe:france-travail-extraction

Lot France Travail, $cible, lance par scripts/lancer-lot.ps1 le $date. Reponses aux trois questions de la skill, donnees par Julien : ne lui pose aucune question.

Chaque passe tient en trois gestes, depuis le dossier de travail courant (skill, « Une passe ») :
a. ``extraire`` (commandes ci-dessous), avec un delai de 600000 ms ; delai depasse : ``bash $passe reprendre`` ;
b. lis la revue, trie (skill, « Trier ») et ecris ``choix.json`` en forme courte (longue si l'adresse est corrigee ou sous un profil) ;
c. ``bash $passe cloturer``.

Passes, dans cet ordre :
$($passes -join "`n")

- Cible : celle de la skill (« Trier »), stricte. Doute -> ecarte.
- Connexion : le script clique seul si le mot de passe est prerempli. Code 4 : relance ``extraire`` une fois ; encore 4 : arrete le lot et dis-le dans le compte rendu. Ne tape jamais d'identifiant ni de mot de passe.
- Aucun envoi, aucun outil d'envoi.
- Fin : ``node $navigateur arreter``. Puis compte rendu : une ligne par passe (parcourus, sans CV, filtres, CV, fiches, entrees en campagne) et le total. Si le script dit avoir cree une recherche enregistree, ajoute-la a references/annexes.md dans le clone de la skill, commit et push sur main.
$Consignes
"@

if ($Voir) { $prompt; exit 0 }

# Abonnement force pour ce processus.
foreach ($v in 'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'CLAUDE_CODE_USE_BEDROCK', 'CLAUDE_CODE_USE_VERTEX', 'CLAUDE_CODE_USE_FOUNDRY') {
  Remove-Item "Env:$v" -ErrorAction SilentlyContinue
}
$auth = (claude auth status) -join "`n" | ConvertFrom-Json
if ($auth.authMethod -ne 'claude.ai') {
  Write-Host "ARRET : la CLI n'est pas connectee a l'abonnement Claude (authMethod = $($auth.authMethod)). Lancer « claude login »."
  exit 1
}
Write-Host "Abonnement : $($auth.subscriptionType) $($auth.planTier), modele $Modele"

claude plugin marketplace update marketplace-equipe | Out-Null
claude plugin update skills-equipe@marketplace-equipe | Out-Null

Set-Location $Dossier
# v11.22.4 : PowerShell 5.1 n'echappe pas les guillemets d'un argument passe a un .exe. Sans cette ligne, la
# consigne s'arretait au premier « " » : le lot du 23/12/2026 n'a recu que « extraire praticienne ». PowerShell 7.3
# et suivants echappent seuls.
$natif = $PSVersionTable.PSVersion -ge [version]'7.3' -and "$PSNativeCommandArgumentPassing" -ne 'Legacy'
$consigne = if ($natif) { $prompt } else { $prompt -replace '(\\*)"', '$1$1\"' }
if ($SansFil) {
  if (-not $Journal) { $Journal = Join-Path $Dossier 'lot.log' }
  # Sous « Stop », une ligne ecrite sur stderr par la CLI arreterait le script.
  $ErrorActionPreference = 'Continue'
  claude -p --permission-mode bypassPermissions --model $Modele $consigne 2>&1 |
    ForEach-Object { "$_" } | Out-File -FilePath $Journal -Append -Encoding utf8
  exit $LASTEXITCODE
}
claude --permission-mode bypassPermissions --model $Modele $consigne
