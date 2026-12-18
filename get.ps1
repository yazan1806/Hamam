# Hamam 2.1.0 for Windows. Run in a child scope to preserve the caller's settings.
& {
    $ErrorActionPreference = 'Stop'
    if ($env:OS -ne 'Windows_NT' -or ![Environment]::Is64BitOperatingSystem) {
        throw 'Hamam needs 64-bit Windows.'
    }
    $launcher = Join-Path ([IO.Path]::GetTempPath()) ("Hamam-" + [guid]::NewGuid() + ".ps1")
    try {
        $url = 'https://github.com/yazan1806/Hamam/releases/download/v2.1.0/Get-Hamam.ps1'
        $expected = 'D92B658BE96E85C21AB0DA7F97E150C27F6DFEF6DBC2EF6ED173E2C41029BADE'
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
