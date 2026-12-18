#Requires -Version 5.1
[CmdletBinding()]
param(
  [ValidateSet('x64','arm64')][string]$Architecture='x64',
  [switch]$NoStart,
  [switch]$NoStartup,
  [switch]$Uninstall
)
$ErrorActionPreference='Stop'
if (-not [Environment]::Is64BitOperatingSystem) {throw 'Hamam needs 64-bit Windows.'}
$root=[IO.Path]::GetFullPath((Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Programs'))
$target=Join-Path $root 'HamamWallpaper'
$exe=Join-Path $target 'HamamWallpaper.exe'
$shortcut=Join-Path ([Environment]::GetFolderPath('Programs')) 'Hamam Wallpaper.lnk'
$marker='.hamam-install'
function Assert-HamamDirectory([string]$Directory) {
  $item=Get-Item -LiteralPath $Directory -Force
  if ($item.Parent.FullName -ne $root -or $item.Attributes -band [IO.FileAttributes]::ReparsePoint -or
      !(Test-Path -LiteralPath (Join-Path $Directory $marker)) -or
      (Get-Content -LiteralPath (Join-Path $Directory $marker) -Raw).Trim() -ne 'com.hamam.wallpaper') {
    throw "Refusing to replace unrecognized folder $Directory"
  }
}
if(Test-Path -LiteralPath $target){Assert-HamamDirectory $target}
if(Get-Process -Name HamamWallpaper -ErrorAction SilentlyContinue | Where-Object Path -eq $exe){
  throw 'Quit Hamam Wallpaper from its tray menu before updating or removing it.'
}
$ws=New-Object -ComObject WScript.Shell
if((Test-Path -LiteralPath $shortcut) -and $ws.CreateShortcut($shortcut).TargetPath -ne $exe){
  throw 'A different shortcut already uses the name Hamam Wallpaper.'
}
$key='HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$loginName='com.hamam.wallpaper'
$loginCommand='"'+$exe+'"'
$upgrade=Test-Path -LiteralPath $target
if($Uninstall){
  if(!(Test-Path -LiteralPath $target)){Write-Output 'Hamam Wallpaper is not installed.';return}
  $command=(Get-ItemProperty -LiteralPath $key -ErrorAction SilentlyContinue).$loginName
  if($command -eq $exe -or $command -eq $loginCommand){
    Remove-ItemProperty -LiteralPath $key -Name $loginName
  }
  if(Test-Path -LiteralPath $shortcut){Remove-Item -LiteralPath $shortcut}
  Assert-HamamDirectory $target
  Remove-Item -LiteralPath $target -Recurse -Force
  Write-Output 'Uninstalled. Your preferences were kept.'
  return
}
Write-Output "Hamam installs to $target and adds a Start menu shortcut."
$register = !$upgrade -and !$NoStartup
if($register){
  Write-Output 'Hamam will start when you sign in. Uncheck Start at login in the pigeon tray menu to turn it off.'
  $existing=(Get-ItemProperty -LiteralPath $key -ErrorAction SilentlyContinue).$loginName
  if($null -ne $existing -and $existing -ne $loginCommand -and $existing -ne $exe){
    throw 'Another startup command uses this name. Install with -NoStartup to leave it untouched.'
  }
} elseif($upgrade){Write-Output 'Keeping your existing Start at login preference.'}
else {Write-Output 'Skipping login registration.'}
Write-Output 'Hamam checks GitHub for updates automatically. Turn this off in Updates > Automatic updates.'
Write-Output 'Choose Use offline sky to skip weather requests. City search and weather use Open-Meteo.'
Write-Output 'Privacy policy https://github.com/yazan1806/Hamam/blob/main/PRIVACY.md'
$archive=Join-Path $PSScriptRoot "Hamam-win-$Architecture.zip"
if(!(Test-Path -LiteralPath $archive)){$archive=Join-Path $PSScriptRoot "dist\Hamam-win-$Architecture.zip"}
$expected=((Get-Content -LiteralPath "$archive.sha256" -Raw).Trim() -split '\s+')[0]
if($expected -notmatch '^[0-9A-Fa-f]{64}$' -or (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expected){
  throw 'Checksum mismatch. Download the matching release files again.'
}
$null=New-Item -ItemType Directory -Path $root -Force
$id=[guid]::NewGuid().ToString('N')
$stage=Join-Path $root "HamamWallpaper-stage-$id"
$previous=Join-Path $root "HamamWallpaper-previous-$id"
$null=New-Item -ItemType Directory -Path $stage
Set-Content -LiteralPath (Join-Path $stage $marker) -Value 'com.hamam.wallpaper' -Encoding ascii
try {
  Expand-Archive -LiteralPath $archive -DestinationPath $stage
  if(!(Test-Path -LiteralPath "$stage\HamamWallpaper.exe") -or !(Test-Path -LiteralPath "$stage\resources\app.asar")){
    throw 'Incomplete release.'
  }
  if(Test-Path -LiteralPath $target){
    Assert-HamamDirectory $target
    Move-Item -LiteralPath $target -Destination $previous
  }
  try {
    Assert-HamamDirectory $stage
    Move-Item -LiteralPath $stage -Destination $target
    $link=$ws.CreateShortcut($shortcut)
    $link.TargetPath=$exe
    $link.WorkingDirectory=$target
    $link.Save()
    if($register){
      if(!(Test-Path -LiteralPath $key)){ $null=New-Item -Path $key -Force }
      $null=New-ItemProperty -LiteralPath $key -Name $loginName -PropertyType String -Value $loginCommand -Force
    }
  } catch {
    if(!$upgrade -and (Test-Path -LiteralPath $shortcut) -and $ws.CreateShortcut($shortcut).TargetPath -eq $exe){
      Remove-Item -LiteralPath $shortcut
    }
    if((Test-Path -LiteralPath $target) -and !(Test-Path -LiteralPath $stage)){
      Assert-HamamDirectory $target
      Move-Item -LiteralPath $target -Destination $stage
    }
    if(Test-Path -LiteralPath $previous){
      Assert-HamamDirectory $previous
      Move-Item -LiteralPath $previous -Destination $target
    }
    throw
  }
  if(Test-Path -LiteralPath $previous){
    Assert-HamamDirectory $previous
    Remove-Item -LiteralPath $previous -Recurse -Force
  }
  Write-Output "Installed $exe"
  if(!$NoStart){Start-Process -FilePath $exe -WindowStyle Normal}
} finally {
  if(Test-Path -LiteralPath $stage){
    Assert-HamamDirectory $stage
    Remove-Item -LiteralPath $stage -Recurse -Force
  }
}
