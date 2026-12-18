#Requires -Version 5.1
# Local worker. The parent verifies the signature before downloading the archive.
param(
  [Parameter(Mandatory)][ValidatePattern('^[0-9a-f]{64}$')][string]$Digest,
  [Parameter(Mandatory)][ValidatePattern('^\d+\.\d+\.\d+$')][string]$Version,
  [Parameter(Mandatory)][ValidateSet('x64','arm64')][string]$Architecture,
  [switch]$Automatic
)
$ErrorActionPreference='Stop'
$env:PSModulePath=Join-Path $PSHOME 'Modules'
[Environment]::CurrentDirectory=$env:TEMP
Set-Location -LiteralPath $env:TEMP
$root=Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Programs'
$target=Join-Path $root 'HamamWallpaper'
$exe=Join-Path $target 'HamamWallpaper.exe'
$marker='.hamam-install'
$work=Get-Item -LiteralPath $PSScriptRoot
if($work.Parent.FullName -ne $root -or $work.Name -notmatch '^Hamam-update-[a-zA-Z0-9-]{6,40}$' -or
   ($work.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'Invalid update directory'}
$archive=Join-Path $work.FullName 'package.zip'
$stage=Join-Path $work.FullName 'new'
$backup=Join-Path $work.FullName 'previous'
function Assert-HamamInstall([string]$folder){
  $item=Get-Item -LiteralPath $folder
  if(($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
     (Get-Content -LiteralPath (Join-Path $folder $marker) -Raw).Trim() -ne 'com.hamam.wallpaper'){
    throw 'Unrecognized installation'
  }
}
function Move-HamamFolder([string]$source,[string]$destination){
  if($source -notin @($target,$stage,$backup) -or $destination -notin @($target,$stage,$backup)){throw 'Unexpected path'}
  Assert-HamamInstall $source
  for($i=0;$i -lt 30;$i++){
    try{[IO.Directory]::Move($source,$destination);return}
    catch{if($i -eq 29){throw};Start-Sleep -Milliseconds 250}
  }
}
function Get-HamamArch([string]$path){
  $reader=[IO.BinaryReader]::new([IO.File]::Open($path,'Open','Read','ReadWrite'))
  try{
    $reader.BaseStream.Position=60
    $reader.BaseStream.Position=$reader.ReadUInt32()+4
    switch($reader.ReadUInt16()){34404{return 'x64'};43620{return 'arm64'};default{throw 'Unsupported executable'}}
  }finally{$reader.Dispose()}
}
Assert-HamamInstall $target
if((Test-Path -LiteralPath $stage) -or (Test-Path -LiteralPath $backup)){throw 'Workspace already used'}
try{
if((Get-HamamArch $exe) -ne $Architecture){throw 'Wrong target architecture'}
$oldVersion=(Get-Item -LiteralPath $exe).VersionInfo.ProductVersion
if([version]$oldVersion -ge [version]$Version){throw 'Already current or newer'}
if((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $Digest){throw 'Invalid archive'}
$ProgressPreference='SilentlyContinue'
Expand-Archive -LiteralPath $archive -DestinationPath $stage
$newExe=Join-Path $stage 'HamamWallpaper.exe'
$info=(Get-Item -LiteralPath $newExe).VersionInfo
if($info.ProductName -ne 'Hamam' -or $info.ProductVersion -ne $Version -or
   (Get-HamamArch $newExe) -ne $Architecture -or !(Test-Path -LiteralPath "$stage\resources\app.asar")){
  throw 'Unexpected update contents'
}
Set-Content -LiteralPath "$stage\$marker" -Value 'com.hamam.wallpaper' -Encoding ascii
if(Get-Process -Name HamamWallpaper -ErrorAction SilentlyContinue|Where-Object Path -eq $exe){throw 'Quit Hamam Wallpaper first'}
if((Get-Item -LiteralPath $exe).VersionInfo.ProductVersion -ne $oldVersion){throw 'Installation changed'}
  Move-HamamFolder $target $backup
  Move-HamamFolder $stage $target
  $new=Start-Process -FilePath $exe -WorkingDirectory $target -WindowStyle Hidden -PassThru
  if($new.WaitForExit(7000)){throw 'Updated app exited during startup'}
}catch{
  if(Test-Path -LiteralPath $backup){
    if(Test-Path -LiteralPath $target){Move-HamamFolder $target $stage}
    Move-HamamFolder $backup $target
  }
  if(!(Test-Path -LiteralPath $backup) -and (Test-Path -LiteralPath $exe)){
    if((Test-Path -LiteralPath $stage) -and ((Get-Item -LiteralPath $stage).Attributes -band [IO.FileAttributes]::ReparsePoint) -eq 0 -and (Resolve-Path -LiteralPath $stage).Path -eq (Join-Path $work.FullName 'new')){
      Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
    }
    Remove-Item -LiteralPath $archive -ErrorAction SilentlyContinue
  }
  if($Automatic -and (Test-Path -LiteralPath $exe)){Start-Process -FilePath $exe -WorkingDirectory $target -WindowStyle Hidden}
  throw
}
Assert-HamamInstall $backup
if((Resolve-Path -LiteralPath $backup).Path -eq (Join-Path $work.FullName 'previous')){
  Remove-Item -LiteralPath $backup -Recurse -Force
}
Remove-Item -LiteralPath $archive
Remove-Item -LiteralPath $PSCommandPath
if(!(Get-ChildItem -LiteralPath $work.FullName -Force)){[IO.Directory]::Delete($work.FullName,$false)}
