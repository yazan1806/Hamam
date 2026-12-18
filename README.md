# Hamam

**Install in PowerShell** · Windows 10/11 · x64 and ARM64

New installs start automatically when you sign in. To turn this off, uncheck **Start at login** in the pigeon tray menu. Updates keep your current setting.

```powershell
irm https://raw.githubusercontent.com/yazan1806/Hamam/main/get.ps1 | iex
```

This runs the [installer script](get.ps1) from this repository. Only run it if you trust the source. It verifies the launcher and package, then installs and opens Hamam without administrator access. The app is unsigned.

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

## Already installed?

**2.0.0 or 2.0.1** · Choose **Quit** from the pigeon tray icon, then run this once in PowerShell. The [upgrade script](upgrade.ps1) updates your existing copy in place and preserves settings and your startup choice. These older versions cannot check for updates themselves.

```powershell
irm https://raw.githubusercontent.com/yazan1806/Hamam/main/upgrade.ps1 | iex
```

**2.1.0 and later** · Automatic updates are on by default. Hamam checks for newer stable releases about a minute after opening and every six hours while running. The app verifies the update, briefly closes and reopens itself. Use **Updates → Automatic updates** to opt out or **Updates → Check for updates** to run a check now.

[Code signing policy](CODE_SIGNING.md) · [Privacy policy](PRIVACY.md) · [Manual installation](INSTALL.md) · [Download the release](https://github.com/yazan1806/Hamam/releases/latest)

A pixel-art live wallpaper for Windows. Hover over the pigeon tower to send a flock across the sky, chase the rooftop cat with your pointer, or wave at a neighbour on the terraces.

![A flock roosting above the Nile at sunset](preview.png)

See the [installation guide](INSTALL.md) for removal and troubleshooting.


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
4. Review the final Windows ZIP files before signing. From PowerShell 7 on the maintainer’s Windows account run `./sign-updates.ps1` with the reviewed packages in dist. Verify the signed manifest using the public key from the previous release. Never regenerate the trust key for routine releases. Loss of the key requires a manual client migration.
5. Attach dist/updates.json, both Hamam-win-*.zip archives, matching .sha256 files, the installer scripts, guide and setup kits to a draft release. Verify the uploaded files against the manifest before publishing a stable tag named vMAJOR.MINOR.PATCH. Update the installer hash pins for new installs. Never replace existing release assets. Keep published migration scripts and their original target packages available.
