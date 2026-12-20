# Cree (ou remplace) la tache planifiee Windows de la routine quotidienne France Travail
# (v11.20, Julien 20/12/2026). A lancer une fois, sur chaque poste qui peut faire tourner les lots
# (v11.21 : routine.js garde ne laisse partir qu'un lot par jour, tous postes confondus) : le
# navigateur Playwright doit y etre enrole chez France Travail, mot de passe enregistre.
# Fichier en ASCII.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File installer-routine.ps1 [-Heure 07:00] [-Cible 100]
#   powershell -NoProfile -ExecutionPolicy Bypass -File installer-routine.ps1 -Retirer
#
# La tache appelle routine.ps1 dans le clone de la marketplace (~/.claude/plugins/marketplaces),
# dont le chemin ne change pas d'une version a l'autre (le cache, lui, porte le numero de version).
# Elle tourne dans la session ouverte de l'utilisateur : le navigateur a besoin d'un ecran.
# PC eteint a l'heure dite : elle part au demarrage suivant (StartWhenAvailable).
param(
  [string]$Heure = '07:00',
  [int]$Cible = 100,
  [switch]$Retirer
)
$ErrorActionPreference = 'Stop'
$nom = 'France Travail - lot quotidien Ecole Naturo'
if ($Retirer) {
  Unregister-ScheduledTask -TaskName $nom -Confirm:$false
  Write-Host "tache retiree : $nom"
  exit 0
}
$routine = Join-Path $HOME '.claude\plugins\marketplaces\marketplace-equipe\plugins\skills-equipe\skills\france-travail-extraction\scripts\routine.ps1'
if (-not (Test-Path $routine)) { Write-Host "ARRET : routine.ps1 introuvable ($routine). Lancer : claude plugin marketplace update marketplace-equipe"; exit 1 }
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$routine`" -Cible $Cible"
$declencheur = New-ScheduledTaskTrigger -Daily -At $Heure
$reglages = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 5) -MultipleInstances IgnoreNew -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$qui = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $nom -Action $action -Trigger $declencheur -Settings $reglages -Principal $qui -Force | Out-Null
$t = Get-ScheduledTask -TaskName $nom
$i = Get-ScheduledTaskInfo -TaskName $nom
Write-Host "tache : $($t.TaskName) | etat : $($t.State) | prochain lancement : $($i.NextRunTime)"
