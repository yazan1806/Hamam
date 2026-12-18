# Installing Hamam on Windows

Use a normal PowerShell terminal. Hamam runs under your Windows account and does not need administrator rights. You need a 64-bit Windows 10 or 11 PC with Explorer as the desktop shell. Check **Settings → System → About → System type**. Use **x64** for Intel and AMD, or **arm64** for Windows on Arm.

Read the [privacy policy](PRIVACY.md) and [code signing policy](CODE_SIGNING.md). The app opens after installation. New installs start at Windows sign-in for the current user. Updates preserve your existing setting, including the previous default of off in 2.0.0.

## Install from PowerShell

For the latest release, review the [launcher](https://github.com/yazan1806/Hamam/blob/main/get.ps1) and run this command if you trust the repository. The installer is unsigned.

```powershell
irm https://raw.githubusercontent.com/yazan1806/Hamam/main/get.ps1 | iex
```

Uncheck **Start at login** in the pigeon tray menu to disable automatic startup. Quit Hamam from the tray before updating. See the [installation guide](https://github.com/yazan1806/Hamam/blob/v2.0.1/INSTALL.md) for removal and troubleshooting.


## Koi pond

Right-click the pigeon in the Windows tray and select **Wallpaper → Living pond**. Choose **Classic Koi** for the original pond. People already using Koi keep Classic Koi after updating. Choose **Wallpaper → Rooftops** to bring back your pigeons and cat. Hamam remembers the selection.

### Living pond

Draw a circle to lead the fish around it, shake the pointer back and forth to scatter them, or move steadily to guide a school. Rest the pointer near a koi to see its name, temperament and friendship level. Feeding helps fish grow and unlock new coats. Baby koi trail adults. Look for an occasional golden visitor.

Watch for frogs, dragonflies, snails, a turtle and a shy crab. Portrait gardens have a waterfall and bridge. Seasonal petals, live rain and night lights follow the Sky and weather controls and the computer's calendar. For the name formation, choose **Dance name** and use a short word. Try **Demo dance** to see it without audio.

The tray includes controls for wildlife, gestures, garden effects and choreography. **Performance mode** reduces pond resolution and frame rate on either pond. It keeps music detection available. Turn off **Dance to music** separately if you don't use it.

### Classic Koi

Move the pointer quickly over the fish to scatter them, or stop to make ripples. Use the tray to feed them, pick 6, 10, 16 or 24 fish, toggle the pufferfish, or try **Demo dance**. **Dance to music** uses the same optional system audio setting as the pigeons.

**Displays → Automatic panorama** connects a compatible taller portrait display on the right to the main landscape display. Other layouts get independent ponds. **Separate scenes** and **Primary only** also work.

**Play Tide Chase** opens a separate arcade window. Click to start, steer with the mouse, eat smaller fish and avoid larger ones. Press **M** for music or **Esc** to exit. Resizing resets the round. The best score stays on this PC.

## Upgrade an existing copy

For **2.0.0 and 2.0.1**, quit Hamam from the tray and run this one-time command. Review [upgrade.ps1](upgrade.ps1) before running it.

```powershell
irm https://raw.githubusercontent.com/yazan1806/Hamam/main/upgrade.ps1 | iex
```

This updates the existing installation to 2.3.0, preserves preferences and the login entry, and reopens the wallpaper. It does not install a second copy. If you have disabled Start at login, open Hamam manually to receive updates.

For **2.1.0 and later**, the installed app automatically checks GitHub about a minute after opening and every six hours while running. Finish the weather setup first. It downloads the package matching the installed architecture, verifies the signed manifest and file hash, then briefly restarts. A failed transfer leaves your app running. The updater attempts to restore the previous folder if the new process fails to launch or exits within seven seconds.

Use **Updates → Automatic updates** to disable background checks. Use **Updates → Check for updates** to check manually and install an available update immediately. If GitHub is unreachable or verification fails, the tray offers a retry. The private development edition and unpacked portable builds are outside this update channel.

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

RemoteSigned applies only to this PowerShell process. Add `-NoStart` to skip the immediate launch. Add `-NoStartup` on a fresh install to skip sign-in registration. Use both switches to skip both. The Start menu entry is **Hamam Wallpaper**. Files live under `%LOCALAPPDATA%\Programs\HamamWallpaper`.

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
2. Open the pigeon icon near the clock. It may be inside the hidden icons menu. Toggle **Start at login** to disable or re-enable automatic startup.
3. Under **Displays**, choose **Automatic panorama**, **Separate scenes** or **Primary only**. Changes to the Windows display layout are detected automatically. Use Windows **Extend** mode for distinct screens.
4. Hover over the tower to launch the flock. Enable **Rooftop life → Perch on desktop icons** for folder pigeons. Rustyfiles users should enable its live wallpaper setting.
5. Change city or switch offline under **Sky and weather → Location**. Choosing offline clears the saved coordinates. Fixed light and weather presets also work offline.

## Update or remove

For a manual repair or uninstall, quit from the tray first. To repair, repeat the installation with the latest release. The installer checks the archive and keeps the previous installation until the new files and shortcut are in place. To uninstall, run this from the folder containing the script.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Uninstall
```

Preferences remain in `%APPDATA%\Hamam Wallpaper`. You may delete that folder after uninstalling if you want to erase the local settings and cache.

## Troubleshooting

- If wallpaper is hidden, quit other wallpaper apps and verify Windows Explorer is running. Restart Hamam after restarting Explorer. Managed PCs that block PowerShell or Win32 desktop embedding may be incompatible.
- If Windows location is disabled, search by city or choose offline. Weather requires access to Open-Meteo. The app keeps the last successful forecast in memory for up to an hour.
- If a screen stays blank, try **Separate scenes**. Check the detected screen count in the tray and the last lines of `%APPDATA%\Hamam Wallpaper\performance.txt`. Review logs for private data before sharing.
- If the checksum fails, download the ZIP and checksum from the same release again. Do not edit the checksum.
