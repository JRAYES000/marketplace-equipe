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

function ConvertTo-Ascii([string]$s) {
  $d = $s.Normalize([Text.NormalizationForm]::FormD)
  -join ($d.ToCharArray() | Where-Object { [Globalization.CharUnicodeInfo]::GetUnicodeCategory($_) -ne 'NonSpacingMark' })
}

$date = Get-Date -Format 'dd/MM/yyyy'
$passes = for ($i = 0; $i -lt $Requete.Count; $i++) {
  $r = $Requete[$i]
  $a = ConvertTo-Ascii $r
  $nom = $a.Substring(0, 1).ToUpper() + $a.Substring(1) + ' dispo immediate maj 3 mois'
  $f = if ($i -lt $Filtre.Count) { $Filtre[$i] } else { '' }
  $tf = if ($f -and $f -ne 'aucun') { "``--filtre $f`` a ``preparer``" } else { 'sans pre-filtre' }
  "$($i + 1). « $r » : recherche enregistree « $nom » (ou l'equivalente deja listee dans references/annexes.md ; sinon la creer, case d'abonnement decochee), $tf."
}
$cible = if ($Profil) { "profil $Profil" } else { 'Ecole Naturo (sans profil)' }

$prompt = @"
/skills-equipe:france-travail-extraction

Lot France Travail, $cible, lance par scripts/lancer-lot.ps1 le $date. Reponses de la Phase 0, donnees par Julien : ne lui pose aucune question. Une passe par requete, apres une seule connexion ; chaque passe deroule les phases 1 a 6 telles qu'ecrites, avec les scripts ; ne ferme le navigateur qu'apres la derniere passe.

Requetes, dans cet ordre (``--requete`` = le mot-cle exact ; verifie les tags avant de taper, le champ garde la requete precedente) :
$($passes -join "`n")

- Taille : $Taille NOUVEAUX profils avec CV par requete (cible de ``preparer`` = $Taille).
- Filtres de la recherche : « Disponibilite immediate » + « Profil mis a jour depuis moins de 3 mois », sans lieu.
- Cible : celle de la skill (Phase 4), stricte. Doute -> ecarte.
- Connexion : apres ``preparer`` de la passe 1, lance ``ft-connexion.js`` : il clique lui-meme « Se connecter » si le mot de passe est prerempli (retour ``clic: fait``). Aucune notification Windows ni sonnerie. Si le retour dit ``connecte: false`` : relance ``ft-connexion.js`` une fois ; encore ``false`` : arrete le lot et dis-le dans le compte rendu. Ne tape jamais d'identifiant ni de mot de passe.
- Aucun envoi, aucun outil d'envoi.
- Fin : ``browser_close`` (ou ``navigateur.js arreter`` si le lot passe par ce script) ; si une recherche enregistree differe de references/annexes.md, mets-le a jour dans le clone de la skill, commit et push sur main. Puis compte rendu, une section par requete : profils parcourus, filtres (hors-metier, naturopathes), sans CV, retenus, ecartes, fiches ecrites avec et sans email, CV deposes, ligne ``relu=N attendu=N``. Puis le total.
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
if ($SansFil) {
  if (-not $Journal) { $Journal = Join-Path $Dossier 'lot.log' }
  # Sous « Stop », une ligne ecrite sur stderr par la CLI arreterait le script.
  $ErrorActionPreference = 'Continue'
  claude -p --permission-mode bypassPermissions --model $Modele $prompt 2>&1 |
    ForEach-Object { "$_" } | Out-File -FilePath $Journal -Append -Encoding utf8
  exit $LASTEXITCODE
}
claude --permission-mode bypassPermissions --model $Modele $prompt
