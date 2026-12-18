# Hamam 2.0.0 for Windows. Run in a child scope to preserve the caller's settings.
& {
    $ErrorActionPreference = 'Stop'
    if ($env:OS -ne 'Windows_NT' -or ![Environment]::Is64BitOperatingSystem) {
        throw 'Hamam needs 64-bit Windows.'
    }
    $launcher = Join-Path ([IO.Path]::GetTempPath()) ("Hamam-" + [guid]::NewGuid() + ".ps1")
    try {
        $url = 'https://github.com/yazan1806/Hamam/releases/download/v2.0.0/Get-Hamam.ps1'
        $expected = '7B7F7F81501469D33952FFBF714CA706EF671EE689B8F00FD4F7E900D8685E42'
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
