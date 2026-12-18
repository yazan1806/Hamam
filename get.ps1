# Hamam 2.3.0 for Windows. Run in a child scope to preserve the caller's settings.
& {
    $ErrorActionPreference = 'Stop'
    if ($env:OS -ne 'Windows_NT' -or ![Environment]::Is64BitOperatingSystem) {
        throw 'Hamam needs 64-bit Windows.'
    }
    $launcher = Join-Path ([IO.Path]::GetTempPath()) ("Hamam-" + [guid]::NewGuid() + ".ps1")
    try {
        $url = 'https://github.com/yazan1806/Hamam/releases/download/v2.3.0/Get-Hamam.ps1'
        $expected = '7A974190C2340D76BC35212AF70A49939C86F81C96F04534F1527F407A9E4BF1'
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
