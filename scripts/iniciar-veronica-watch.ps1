param(
  [switch]$RegistrarInicio
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$vbsPath = Join-Path $scriptDir "iniciar-veronica-watch.vbs"

if ($RegistrarInicio) {
  $startupDir = [Environment]::GetFolderPath("Startup")
  $shortcutPath = Join-Path $startupDir "VeronicaAutoSync.lnk"
  $shell = New-Object -ComObject WScript.Shell
  $shortcut = $shell.CreateShortcut($shortcutPath)
  $shortcut.TargetPath = "wscript.exe"
  $shortcut.Arguments = "`"$vbsPath`""
  $shortcut.WorkingDirectory = (Split-Path -Parent $scriptDir)
  $shortcut.WindowStyle = 7
  $shortcut.Save()
  Write-Output "Acceso directo registrado en Inicio de Windows: $shortcutPath"
} else {
  Start-Process -FilePath "wscript.exe" -ArgumentList "`"$vbsPath`"" -WindowStyle Hidden
  Write-Output "Veronica AutoSync iniciado en segundo plano."
}
