# One-time in-place upgrade for the public 2.0.x Windows releases.
& {
  $ErrorActionPreference='Stop'
  $root=Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Programs'
  $target=Join-Path $root 'HamamWallpaper'
  $exe=Join-Path $target 'HamamWallpaper.exe'
  if(!(Test-Path -LiteralPath $exe) -or (Get-Content -LiteralPath "$target\.hamam-install" -Raw).Trim() -ne 'com.hamam.wallpaper'){
    throw 'No public Hamam installation found. Use the normal installation command instead.'
  }
  $current=(Get-Item -LiteralPath $exe).VersionInfo.ProductVersion
  if([version]$current -ge [version]'2.1.0'){Write-Output 'Automatic updates are already available in the Updates tray menu.';return}
  if($current -notin '2.0.0','2.0.1'){throw 'Unsupported installation'}
  if(Get-Process -Name HamamWallpaper -ErrorAction SilentlyContinue|Where-Object Path -eq $exe){
    throw 'Choose Quit in the Hamam tray menu, then run this command again.'
  }
  $reader=[IO.BinaryReader]::new([IO.File]::OpenRead($exe))
  try{
    $reader.BaseStream.Position=60
    $reader.BaseStream.Position=$reader.ReadUInt32()+4
    $arch=switch($reader.ReadUInt16()){34404{'x64'};43620{'arm64'};default{throw 'Unsupported CPU'}}
  }finally{$reader.Dispose()}
  Write-Output 'Updating Hamam in place. Disable future automatic updates under Updates in the tray.'
  $url='https://github.com/yazan1806/Hamam/releases/download/v2.1.0'
  $hashes=@{x64='507C7EB7AA9DEC57CE5BE5A5843C9CD0602B55149E9D7B141DF9318CA492C167';arm64='9942C0D0397186B07073842A2C12434E2DA3FB50E2420E22A333EB895AA60882'}
  $dir=Join-Path $root ("Hamam-update-"+[guid]::NewGuid())
  $null=New-Item -ItemType Directory -Path $dir
  $helper=Join-Path $dir 'apply-update.ps1'
  curl.exe -fsSL "$url/apply-update.ps1" -o $helper
  if($LASTEXITCODE -ne 0 -or (Get-FileHash -LiteralPath $helper).Hash -ne '676FEA9573B51BC77930D76E798EF3DBB024B162FD3BD040D9B5E65258DECF23'){throw 'Update helper verification failed'}
  curl.exe -fL "$url/Hamam-win-$arch.zip" -o "$dir\package.zip"
  if($LASTEXITCODE -ne 0){throw 'Update download failed'}
  powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File $helper -Version 2.1.0 -Architecture $arch -Digest $hashes[$arch]
  if($LASTEXITCODE){throw 'Update did not finish. Check the message above.'}
  Write-Output 'Updated to Hamam 2.1.0. Future updates are automatic.'
}
