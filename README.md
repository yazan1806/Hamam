# Hamam

A pixel-art live wallpaper for Windows. Hover over the pigeon tower to send a flock across the sky, chase the rooftop cat with your pointer, or wave at a neighbour on the terraces.

![A flock roosting above the Nile at sunset](preview.png)

**[Installation and terminal commands](INSTALL.md)** · Windows 10/11 · x64 and ARM64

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


## Quick start from a checkout

Open PowerShell in this folder with Node.js 24 installed. These commands build and install the x64 edition for the current Windows user.

```powershell
npm.cmd ci
npm.cmd run package
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1
```

The [installation guide](INSTALL.md) covers release downloads, Arm builds, login, updates and removal. Prebuilt releases need no Node.js installation.

## How screens work

Hamam reads Windows display bounds, scaling and work areas at launch. Connecting, disconnecting, rotating, rearranging or rescaling a display triggers a fresh layout. The tray menu shows the detected monitor count.

| Mode | Behaviour |
| --- | --- |
| Automatic panorama | A single display gets its own fitted scene. A landscape primary and a directly adjoining taller portrait display on its right can share a continuous rooftop. Other screens get fitted scenes of their own. |
| Separate scenes | Renders one scene per display, including left-hand, stacked, portrait and mixed-DPI layouts. |
| Primary only | Keeps the remaining screens free. |

A shared panorama requires the portrait panel to cover the full height of the primary, enough width for the neighbourhood, and no other panel inside the combined rectangle. Hover flights are linked between scenes. The cat and individual pigeons cross a physical seam only within a joined panorama. Separate scenes each have their own animals. Cloned displays mirror the Windows desktop.

## Controls

Use the pigeon tray icon for lighting, weather, the flock size, optional audio sync, battery saver and login. Hover over the cat to make it run. Hover over a resident to wave. The tray can also trigger a demo flight, feeding, fireworks and a rooftop visitor.

Optional folder perches use up to four alphabetically selected desktop directories. Windows Explorer positions refresh periodically. With Rustyfiles the app watches the desktop layout and follows saved moves. The Rustyfiles adapter assumes its standard icon grid and may need adjustment for custom spacing or different shell versions.

## Privacy and services

- Choose Windows location, search for a city or use an offline sky. Windows detection runs only when requested. A failed fix leaves the city field available. To refresh after travelling, choose location again.
- The [Open-Meteo geocoder](https://open-meteo.com/en/docs/geocoding-api) receives city searches. The [forecast service](https://open-meteo.com/en/docs) receives coordinates rounded to two decimal places. Live conditions, local time zone and daylight come from the forecast. Hamam requests updates every 15 minutes while active. City data comes from [GeoNames](https://www.geonames.org/). Check the providers’ terms before redistributing commercially.
- Settings including the selected location are stored in the user's roaming application data. Choosing offline clears the saved location. System time and a fixed daylight schedule work offline.
- Audio sync and folder perches default to off. Optional music analysis uses Windows loopback locally on the primary scene. Video tracks are stopped immediately. No audio, desktop images or file names are uploaded.
- No account is needed. The public build loads bundled code only. It never imports updates from the desktop.

## Development

Use Windows and Node.js 24. Run `npm ci`, then `npm start` for the live wallpaper or `npm test` for layout, hidden-window rendering, folder movement and flight regression tests. Run `npx electron preview.cjs` to regenerate the artwork above. The app runs behind Explorer using a Windows shell integration that can vary by Windows build. Test on hardware before publishing.

The desktop host is in desktop.js. displays.js plans physical surfaces, main.js manages renderers, and scene.js, flock.js and neighbourhood.js draw the world. The installer uses a per-user folder and checks the archive before replacing the previous install.

### Release checklist

1. Review the project license and third-party notices before publishing. No license for the original artwork or code is implied by these instructions.
2. Run `npm test`, `npm run package` and `npm run package -- arm64` or use the Windows workflow. The workflow produces a downloadable build artifact without publishing anything.
3. Smoke-test on x64 and Arm hardware, including hot-plug, sleep, location denial and uninstallation. These packages are unsigned.
4. Attach install.ps1, INSTALL.md, both Hamam-win-*.zip archives and their matching .sha256 files to the same GitHub release. Keep binaries out of the source tree.
