# Hamam

**Install in PowerShell** · Windows 10/11 · x64 and ARM64

New installs start automatically when you sign in. To turn this off, uncheck **Start at login** in the pigeon tray menu. Updates keep your current setting.

```powershell
irm https://raw.githubusercontent.com/yazan1806/Hamam/main/get.ps1 | iex
```

This runs the [installer script](get.ps1) from this repository. Only run it if you trust the source. It verifies the launcher and package, then installs and opens Hamam without administrator access. The app is unsigned.

[Code signing policy](CODE_SIGNING.md) · [Privacy policy](PRIVACY.md) · [Manual installation](INSTALL.md) · [Download the release](https://github.com/yazan1806/Hamam/releases/latest)

A pixel-art live wallpaper for Windows. Hover over the pigeon tower to send a flock across the sky, chase the rooftop cat with your pointer, or wave at a neighbour on the terraces.

![A flock roosting above the Nile at sunset](preview.png)

Quit Hamam from the tray before updating. See the [installation guide](https://github.com/yazan1806/Hamam/blob/v2.0.1/INSTALL.md) for removal and troubleshooting.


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

## License

Hamam’s original source code and artwork are available under the [MIT License](LICENSE). Third-party software retains its own licenses.

## Development

Use Windows and Node.js 24. Run `npm ci`, then `npm start` for the live wallpaper or `npm test` for layout, hidden-window rendering, folder movement and flight regression tests. Run `npx electron preview.cjs` to regenerate the artwork above. The app runs behind Explorer using a Windows shell integration that can vary by Windows build. Test on hardware before publishing.

The desktop host is in desktop.js. displays.js plans physical surfaces, main.js manages renderers, and scene.js, flock.js and neighbourhood.js draw the world. The installer uses a per-user folder and checks the archive before replacing the previous install.

### Release checklist

1. Review the project license and third-party notices before publishing.
2. Run `npm test`, `npm run package` and `npm run package -- arm64` or use the Windows workflow. The workflow produces a downloadable build artifact without publishing anything.
3. Smoke-test on x64 and Arm hardware, including hot-plug, sleep, location denial and uninstallation. These packages are unsigned.
4. Attach install.ps1, INSTALL.md, both Hamam-win-*.zip archives and their matching .sha256 files to the same GitHub release. Keep binaries out of the source tree.
