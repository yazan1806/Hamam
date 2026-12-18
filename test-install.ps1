# Run only on an isolated machine or disposable Windows CI runner.
$ErrorActionPreference='Stop'
$key='HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$name='com.hamam.wallpaper'
$target="$env:LOCALAPPDATA\Programs\HamamWallpaper"
function Get-HamamLogin {(Get-ItemProperty -LiteralPath $key -ErrorAction SilentlyContinue).$name}
if((Test-Path -LiteralPath $target) -or $null -ne (Get-HamamLogin)){throw 'Existing install or startup entry. Test cancelled.'}
function Invoke-HamamInstall {
  powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 @args
  if($LASTEXITCODE){throw 'Installer failed'}
}
function Test-HamamSwitch($state){
  & .\node_modules\.bin\electron.cmd test-login.cjs $state
  if($LASTEXITCODE){throw 'Tray switch failed'}
}
$env:HAMAM_TEST_TEMP_INSTALL='yes'
try{
  Invoke-HamamInstall -NoStart
  if((Get-HamamLogin) -ne ('"'+$target+'\HamamWallpaper.exe"')){throw 'Wrong login command'}
  Test-HamamSwitch on
  if($null -ne (Get-HamamLogin)){throw 'Login command remains'}
  Invoke-HamamInstall -NoStart
  if($null -ne (Get-HamamLogin)){throw 'Update re-enabled startup'}
  Test-HamamSwitch off
  Invoke-HamamInstall -NoStart
  if(!(Get-HamamLogin)){throw 'Update disabled startup'}
  Invoke-HamamInstall -Uninstall
  if($null -ne (Get-HamamLogin)){throw 'Stale login command'}
  Invoke-HamamInstall -NoStart -NoStartup
  if($null -ne (Get-HamamLogin)){throw 'Opt-out ignored'}
} finally {
  $env:HAMAM_TEST_TEMP_INSTALL=$null
  if(Test-Path -LiteralPath $target){Invoke-HamamInstall -Uninstall}
}
Write-Output 'PASS install defaults, tray toggle, update, uninstall and opt-out'
