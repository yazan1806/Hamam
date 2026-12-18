# Maintainer only. Run in PowerShell 7 under the Windows account that owns the key.
#Requires -Version 7.2
param([switch]$Initialize)
$ErrorActionPreference='Stop'
$name='Hamam-Release-v1'
if($Initialize){
  if((Test-Path .\update-public.pem) -or [Security.Cryptography.CngKey]::Exists($name)){throw 'Key already initialized'}
  $key=[Security.Cryptography.CngKey]::Create([Security.Cryptography.CngAlgorithm]::ECDsaP256,$name)
}else{$key=[Security.Cryptography.CngKey]::Open($name)}
$signer=[Security.Cryptography.ECDsaCng]::new($key)
try {
  $pub=$signer.ExportSubjectPublicKeyInfoPem()
  if($Initialize){Set-Content .\update-public.pem $pub -Encoding ascii;return}
  if((Get-Content .\update-public.pem -Raw).Replace("`r","").Trim() -ne $pub.Replace("`r","").Trim()){throw 'Wrong signing key'}
  $version=(Get-Content package.json -Raw|ConvertFrom-Json).version
  $manifest=[ordered]@{app='com.hamam.wallpaper';version=$version}
  foreach($arch in 'x64','arm64'){
    $archive=Get-Item "dist\Hamam-win-$arch.zip"
    $file=Get-Item "dist\HamamWallpaper-win32-$arch\HamamWallpaper.exe"
    if($file.VersionInfo.ProductVersion -ne $version -or $file.VersionInfo.ProductName -ne 'Hamam'){throw 'Metadata mismatch'}
    $manifest[$arch]=@{sha256=(Get-FileHash $archive.FullName).Hash;size=$archive.Length}
  }
  $bytes=[Text.Encoding]::UTF8.GetBytes(($manifest|ConvertTo-Json -Compress))
  $signature=$signer.SignData($bytes,[Security.Cryptography.HashAlgorithmName]::SHA256)
  @{payload=[Convert]::ToBase64String($bytes);signature=[Convert]::ToBase64String($signature)}|ConvertTo-Json|Set-Content dist\updates.json -Encoding ascii
} finally {$signer.Dispose();$key.Dispose()}
