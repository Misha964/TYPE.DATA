$ErrorActionPreference = 'Stop'
$existing = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue | Where-Object DisplayName -eq 'TYPE.DATA'
if ($existing) { throw 'Existing TYPE.DATA installation. Skipping isolated install test to preserve it.' }
$tdDir = Join-Path $env:TEMP ('TYPE.DATA-Install-Test-' + [guid]::NewGuid().ToString('N'))
$tdInstaller = (Resolve-Path 'release/TYPE.DATA-Setup.exe').Path
try {
 $tdProcess = Start-Process -FilePath $tdInstaller -ArgumentList "/S /currentuser /D=$tdDir" -WindowStyle Hidden -PassThru -Wait
 if ($tdProcess.ExitCode -ne 0) { throw "Setup exit code $($tdProcess.ExitCode)" }
 node tests/installed.cjs (Join-Path $tdDir 'TYPE.DATA.exe')
 if ($LASTEXITCODE -ne 0) { throw 'Installed EXE smoke test failed' }
} finally {
 $tdUninstall = Join-Path $tdDir 'Uninstall TYPE.DATA.exe'
 if (Test-Path -LiteralPath $tdUninstall -PathType Leaf) {
  Start-Process -FilePath $tdUninstall -ArgumentList '/S /currentuser' -WindowStyle Hidden -Wait
 }
}
