# Hamam 2.0.1 for Windows. Run in a child scope to preserve the caller's settings.
& {
    $ErrorActionPreference = 'Stop'
    if ($env:OS -ne 'Windows_NT' -or ![Environment]::Is64BitOperatingSystem) {
        throw 'Hamam needs 64-bit Windows.'
    }
    $launcher = Join-Path ([IO.Path]::GetTempPath()) ("Hamam-" + [guid]::NewGuid() + ".ps1")
    try {
        $url = 'https://github.com/yazan1806/Hamam/releases/download/v2.0.1/Get-Hamam.ps1'
        $expected = '1089D90DBA64FF7FA56982572EFB4CFB24795CF2F5E00F9F037398A702396E11'
        curl.exe -fsSL $url -o $launcher
        if ($LASTEXITCODE -ne 0) { throw 'Hamam launcher download failed.' }
        if ((Get-FileHash -LiteralPath $launcher -Algorithm SHA256).Hash -ne $expected) {
            throw 'Launcher checksum mismatch. Installation stopped.'
        }
        powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File $launcher
        if ($LASTEXITCODE -ne 0) { throw 'Hamam installation failed.' }
    } finally {
        if (Test-Path -LiteralPath $launcher) { Remove-Item -LiteralPath $launcher }
    }
}
