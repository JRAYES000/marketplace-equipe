# Installe Cua Driver et le branche dans Claude, sur Windows.
# Usage : irm https://raw.githubusercontent.com/JRAYES000/marketplace-equipe/main/scripts/install-cua-driver.ps1 | iex
#
# Ce script : installe Cua Driver si besoin (installeur officiel cua.ai),
# l'ajoute au fichier de configuration de Claude (avec sauvegarde), et verifie
# que le resultat est valide. Il ne touche a rien d'autre et peut etre relance.

param(
    [string]$ConfigPath = "$env:APPDATA\Claude\claude_desktop_config.json"
)

$ErrorActionPreference = 'Stop'
$exe = "$env:LOCALAPPDATA\Programs\Cua\cua-driver\bin\cua-driver.exe"
$entry = '"cua-driver": { "command": "' + $exe.Replace('\', '/') + '", "args": ["mcp"] }'

function Etape($n, $texte) { Write-Host "`n[$n] $texte" -ForegroundColor Cyan }
function OK($texte)        { Write-Host "    OK  $texte" -ForegroundColor Green }
function Info($texte)      { Write-Host "    --  $texte" -ForegroundColor Gray }
function Souci($texte)     { Write-Host "    !!  $texte" -ForegroundColor Yellow }

Write-Host "Installation du connecteur Cua Driver pour Claude" -ForegroundColor White

# --- 1. Cua Driver -------------------------------------------------------
Etape 1 "Verification de Cua Driver"
if (Test-Path $exe) {
    OK "Cua Driver est deja installe"
} else {
    Info "Cua Driver est absent, installation en cours (1 a 2 minutes)"
    powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://cua.ai/driver/install.ps1 | iex"
    if (Test-Path $exe) {
        OK "Cua Driver installe"
    } else {
        Souci "Cua Driver ne repond pas encore. Ferme cette fenetre PowerShell, rouvre-en une neuve et relance la commande."
        return
    }
}

# --- 2. Fichier de configuration -----------------------------------------
Etape 2 "Fichier de configuration de Claude"
Info $ConfigPath

$dossier = Split-Path $ConfigPath -Parent
if (-not (Test-Path $dossier)) { New-Item -ItemType Directory -Force -Path $dossier | Out-Null }

if (-not (Test-Path $ConfigPath)) {
    [IO.File]::WriteAllText($ConfigPath, "{`n  `"mcpServers`": {`n    $entry`n  }`n}")
    OK "Fichier cree avec le connecteur"
    Etape 3 "Termine"
    Write-Host "`n    Ferme completement Claude, puis rouvre-le." -ForegroundColor White
    Write-Host "    Le connecteur apparait dans Personnaliser > Connecteurs.`n" -ForegroundColor White
    return
}

$contenu = [IO.File]::ReadAllText($ConfigPath)

# Le fichier doit etre un JSON valide avant qu'on y touche.
try { $contenu | ConvertFrom-Json | Out-Null }
catch {
    Souci "Le fichier de configuration est illisible (JSON invalide). Rien n'a ete modifie."
    Souci "Renomme-le puis relance la commande : elle en creera un neuf."
    return
}

if ($contenu -match '"cua-driver"') {
    OK "Le connecteur est deja present, rien a changer"
    Etape 3 "Termine"
    Write-Host "`n    Si tu ne le vois pas dans Claude, ferme-le completement et rouvre-le.`n" -ForegroundColor White
    return
}

# --- 3. Ajout du connecteur ----------------------------------------------
Etape 3 "Ajout du connecteur"
$sauvegarde = "$ConfigPath.bak"
Copy-Item $ConfigPath $sauvegarde -Force
Info "Sauvegarde : $sauvegarde"

if ($contenu -match '"mcpServers"\s*:\s*\{') {
    $nouveau = $contenu -replace '"mcpServers"\s*:\s*\{', ('"mcpServers": {' + "`n    " + $entry + ',')
} else {
    # Pas de bloc mcpServers : on l'insere juste apres l'accolade ouvrante.
    $i = $contenu.IndexOf('{')
    if ($i -lt 0) { Souci "Format inattendu, rien n'a ete modifie."; return }
    $nouveau = $contenu.Insert($i + 1, "`n  `"mcpServers`": {`n    $entry`n  },")
}

[IO.File]::WriteAllText($ConfigPath, $nouveau)

try {
    $j = [IO.File]::ReadAllText($ConfigPath) | ConvertFrom-Json
    if (-not $j.mcpServers.'cua-driver') { throw "connecteur absent apres ecriture" }
    OK "Connecteur ajoute, fichier valide"
    Info ("Connecteurs presents : " + (($j.mcpServers.PSObject.Properties.Name) -join ', '))
} catch {
    Copy-Item $sauvegarde $ConfigPath -Force
    Souci "Echec de l'ecriture, la sauvegarde a ete restauree. Rien n'est casse."
    Souci $_.Exception.Message
    return
}

Write-Host "`n    Ferme completement Claude, puis rouvre-le." -ForegroundColor White
Write-Host "    Le connecteur apparait dans Personnaliser > Connecteurs.`n" -ForegroundColor White
