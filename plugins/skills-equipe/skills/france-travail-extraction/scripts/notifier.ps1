# Toast Windows du lot (reste a l ecran jusqu au clic). Remplace PushNotification et
# Windows MCP Notification : le premier exige Remote Control, le second refuse quand Julien
# utilise le poste (USER_CONTROL, mesure le 12/10/2026).
# -Alarme : sonnerie en boucle jusqu au clic, puis fenetre Chromium de Playwright mise au premier
# plan (ou son bouton de barre des taches qui clignote). Pour l appel a se connecter : le simple
# rappel a ete manque le 15/10/2026.
# L alarme sonne jusqu au clic, meme apres connexion : -Effacer la coupe des que ft-connexion.js
# rend connecte: true (retire tous les toasts du lot).
# Usage : powershell.exe -NoProfile -ExecutionPolicy Bypass -File notifier.ps1 -Titre T -Texte X [-Alarme]
#         powershell.exe -NoProfile -ExecutionPolicy Bypass -File notifier.ps1 -Effacer
param([string]$Titre, [string]$Texte, [switch]$Alarme, [switch]$Effacer, [switch]$SansToast)
[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] > $null
$app = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
if ($Effacer) { [Windows.UI.Notifications.ToastNotificationManager]::History.Clear($app); "toasts effaces"; exit 0 }
[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] > $null
# -SansToast : usage interne, le PowerShell cache qui attend la fenetre Chromium (toast deja montre).
if (-not $SansToast) {
$x = New-Object Windows.Data.Xml.Dom.XmlDocument
$e = [Security.SecurityElement]
$scenario = 'reminder'; $audio = ''
if ($Alarme) {
  $scenario = 'alarm'
  $audio = "<audio src='ms-winsoundevent:Notification.Looping.Alarm2' loop='true'/>"
}
$x.LoadXml("<toast scenario='$scenario'><visual><binding template='ToastGeneric'><text>$($e::Escape($Titre))</text><text>$($e::Escape($Texte))</text></binding></visual>$audio<actions><action content='OK' arguments='ok'/></actions></toast>")
[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($app).Show([Windows.UI.Notifications.ToastNotification]::new($x))
"toast envoye"
}
if (-not $Alarme) { exit 0 }

Add-Type @'
using System; using System.Runtime.InteropServices;
public static class FtWin {
  [StructLayout(LayoutKind.Sequential)] public struct FLASHWINFO { public uint cbSize; public IntPtr hwnd; public uint dwFlags; public uint uCount; public uint dwTimeout; }
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool FlashWindowEx(ref FLASHWINFO f);
}
'@
# Fenetre du Chromium Playwright : processus dont la ligne de commande porte le profil .chromium-claude.
# v11.11.3 : l alarme part AVANT ft-connexion.js, qui ouvre le navigateur. La fenetre n existait
# donc jamais encore ("fenetre Chromium introuvable" a chaque lot du 04/12/2026, et Get-Process
# en erreur sur une liste vide). Elle est maintenant attendue 4 min au plus, dans un PowerShell
# cache et detache : l appel rend la main tout de suite, ft-connexion.js peut partir.
# Secours : dans le PowerShell lance par Windows MCP, Get-CimInstance rend une ligne de commande
# vide pour Chromium (mesure le 04/12/2026) ; on prend alors la fenetre d un chrome.exe de ms-playwright.
function Find-FtFenetre {
  $ids = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like '*chromium-claude*' } | ForEach-Object { $_.ProcessId })
  $avec = @(Get-Process -Name chrome -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 })
  $w = $avec | Where-Object { $ids -contains $_.Id } | Select-Object -First 1
  if (-not $w) { $w = $avec | Where-Object { $_.Path -like '*ms-playwright*' } | Select-Object -First 1 }
  $w
}
$w = Find-FtFenetre
if (-not $w -and -not $env:FT_ATTENTE_FENETRE) {
  $env:FT_ATTENTE_FENETRE = '1'
  Start-Process powershell.exe -WindowStyle Hidden -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"", '-Alarme', '-SansToast')
  "fenetre Chromium pas encore ouverte : attendue en arriere-plan (4 min au plus)"; exit 0
}
if (-not $w) {
  $t0 = Get-Date
  while (-not $w -and ((Get-Date) - $t0).TotalSeconds -lt 240) { Start-Sleep -Seconds 2; $w = Find-FtFenetre }
}
if (-not $w) { "fenetre Chromium introuvable"; exit 0 }
$h = $w.MainWindowHandle
[FtWin]::ShowWindow($h, 9) > $null
$devant = [FtWin]::SetForegroundWindow($h)
# Clignote jusqu a ce que la fenetre passe au premier plan (FLASHW_ALL | FLASHW_TIMERNOFG).
$f = New-Object FtWin+FLASHWINFO
$f.cbSize = [Runtime.InteropServices.Marshal]::SizeOf($f); $f.hwnd = $h; $f.dwFlags = 3 -bor 12
[FtWin]::FlashWindowEx([ref]$f) > $null
"fenetre Chromium : premier plan=$devant, clignote"
