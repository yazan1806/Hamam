# Installing Hamam on Windows

Use a normal PowerShell terminal. Hamam runs under your Windows account and does not need administrator rights. You need a 64-bit Windows 10 or 11 PC with Explorer as the desktop shell. Check **Settings → System → About → System type**. Use **x64** for Intel and AMD, or **arm64** for Windows on Arm.

Read the [privacy policy](PRIVACY.md) and [code signing policy](CODE_SIGNING.md). The app opens after installation. Automatic startup on later sign-ins is off until you enable **Start at login** in the tray.

## Install from PowerShell

Paste this block into PowerShell on 64-bit Windows 10 or 11. It selects Intel/AMD or Arm, downloads the v2.0.0 kit and verifies its SHA-256 before installing for your Windows account. No administrator access, Node.js or GitHub CLI required. The installer is unsigned. [Review the installer](https://github.com/yazan1806/Hamam/blob/v2.0.0/install.ps1) before running it.

```powershell
$arch = if ("$env:PROCESSOR_ARCHITECTURE $env:PROCESSOR_ARCHITEW6432" -match 'ARM64') { 'arm64' } else { 'x64' }
$dir = Join-Path $env:TEMP ("Hamam-" + [guid]::NewGuid())
curl.exe -fL "https://github.com/yazan1806/Hamam/releases/download/v2.0.0/Hamam-Setup-$arch.zip" -o "$dir.zip"
if ($LASTEXITCODE -ne 0) { throw 'Download failed' }
$sha = @{ x64='9132D8AE32CB2022E01314132BCF9267ABCCDC0EB27702A4AF7F2C1605AF64EB'; arm64='7A74378AC3293CE7B6019EB4178A498F67CEC192D96606838E7FF3090845EB08' }
if ((Get-FileHash "$dir.zip").Hash -ne $sha[$arch]) { throw 'Checksum mismatch' }
Expand-Archive -LiteralPath "$dir.zip" -DestinationPath $dir
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "$dir\install.ps1" -Architecture $arch
```

Open the pigeon icon near the clock to enable **Start at login**. Quit Hamam from the tray before updating. See the [installation guide](https://github.com/yazan1806/Hamam/blob/v2.0.0/INSTALL.md) for removal and troubleshooting.


## Option 1 · Release files

On the GitHub Releases page download these three files from the same release into one folder. For Windows on Arm substitute arm64 for x64.

- `install.ps1`
- `Hamam-win-x64.zip`
- `Hamam-win-x64.zip.sha256`

Leave the application ZIP compressed. If you received the combined installation kit, extract the outer ZIP first. Open the folder containing install.ps1, right-click an empty area and select **Open in Terminal**.

The installer is unsigned. Review it and use only a release you trust. The checksum catches corruption and mismatched files. It cannot authenticate the publisher. If Windows marked the reviewed script as downloaded, open its Properties, check **Unblock** if present, and select **Apply**. Respect any policies managed by your organization.

Run this for an Intel or AMD PC.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1
```

On Windows on Arm, run this instead.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Architecture arm64
```

RemoteSigned applies only to this PowerShell process. Add `-NoStart` to install without launching. The Start menu entry is **Hamam Wallpaper**. Files live under `%LOCALAPPDATA%\Programs\HamamWallpaper`.

### Download through the terminal

You can also download the files using GitHub CLI. Use a fresh directory for each release.

```powershell
$repo = 'yazan1806/Hamam'
$arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64') { 'arm64' } else { 'x64' }
$dir = Join-Path $env:TEMP ("Hamam-" + [guid]::NewGuid())
gh release download --repo $repo --dir $dir --pattern install.ps1 --pattern "Hamam-win-$arch.zip" --pattern "Hamam-win-$arch.zip.sha256"
if ($LASTEXITCODE -ne 0) { throw 'Download failed' }
Set-Location -LiteralPath $dir
Get-Content .\install.ps1
```

After reviewing the script, run the matching installation command above.

## Option 2 · Build from source

Install Node.js 24 LTS with npm. From the directory containing package.json, run the following. GitHub source archives need this step because they omit the compiled app.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run package
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1
```

For Arm use `npm.cmd run package -- arm64` and add `-Architecture arm64` to the final command. The installer finds local packages in the dist folder. Building uses Windows tar.exe.

## First launch

1. Close any other live wallpaper application. Select **Use Windows location** to request a location fix. If detection fails, type a city, select **Search**, then select a result. **Use offline sky** works without a connection.
2. Open the pigeon icon near the clock. It may be inside the hidden icons menu. Select **Start at login** if desired.
3. Under **Displays**, choose **Automatic panorama**, **Separate scenes** or **Primary only**. Changes to the Windows display layout are detected automatically. Use Windows **Extend** mode for distinct screens.
4. Hover over the tower to launch the flock. Enable **Rooftop life → Perch on desktop icons** for folder pigeons. Rustyfiles users should enable its live wallpaper setting.
5. Change city or switch offline under **Sky and weather → Location**. Choosing offline clears the saved coordinates. Fixed light and weather presets also work offline.

## Update or remove

Quit from the tray first. To update, repeat the installation using a fresh matching release. The installer checks the archive and keeps the previous installation until the new files and shortcut are in place. To uninstall, run this from the folder containing the script.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Uninstall
```

Preferences remain in `%APPDATA%\Hamam Wallpaper`. You may delete that folder after uninstalling if you want to erase the local settings and cache.

## Troubleshooting

- If wallpaper is hidden, quit other wallpaper apps and verify Windows Explorer is running. Restart Hamam after restarting Explorer. Managed PCs that block PowerShell or Win32 desktop embedding may be incompatible.
- If Windows location is disabled, search by city or choose offline. Weather requires access to Open-Meteo. The app keeps the last successful forecast in memory for up to an hour.
- If a screen stays blank, try **Separate scenes**. Check the detected screen count in the tray and the last lines of `%APPDATA%\Hamam Wallpaper\performance.txt`. Review logs for private data before sharing.
- If the checksum fails, download the ZIP and checksum from the same release again. Do not edit the checksum.
