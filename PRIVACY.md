# Hamam privacy policy

Hamam has no account requirement, advertising or application analytics. You can use the wallpaper without enabling location, weather, microphone access, audio analysis or folder perches.

## Installation and removal

The online installation command downloads scripts and packages from GitHub. GitHub receives ordinary network request details, including your IP address. See [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

The installer adds the app under `%LOCALAPPDATA%\Programs\HamamWallpaper` and creates a Start menu shortcut. It opens the app unless you choose `-NoStart`. On fresh installations the installer registers Hamam in the current user’s Windows Run key unless you specify `-NoStartup`. The tray menu can disable or restore this entry. Updates leave it unchanged and uninstall removes it. See [removal instructions](INSTALL.md#update-or-remove). Uninstalling keeps local preferences and caches. To erase them, close Hamam and remove `%APPDATA%\Hamam Wallpaper` after uninstalling.

## Update checks

Installed copies from 2.1.0 check GitHub for a signed update manifest after startup and every six hours while active. New versions download and restart automatically. GitHub receives ordinary request information such as the IP address and the requested filename, including processor architecture when downloading a package. Hamam sends no account, location or installation identifier as part of this check. Disable **Updates → Automatic updates** in the tray to stop scheduled checks. Choosing an offline sky affects weather only.

## Weather is optional

Choose **Use offline sky** on first launch to skip all weather requests. You can switch back under **Sky and weather → Location**. Choosing offline removes the saved location from the active settings.

- **Use Windows location** requests a fix from Windows only when selected. The operating system may use its own location services. See the [Microsoft privacy statement](https://privacy.microsoft.com/privacystatement).
- **Search** sends the city text you submit to Open-Meteo. Selecting a result saves its label and coordinates rounded to two decimal places. A Windows fix is rounded the same way before storage or transmission.
- Hamam sends the rounded coordinates to Open-Meteo to retrieve weather, time zone and daylight data, normally every 15 minutes while active with live weather or the local daylight clock. The provider receives your IP address. See [Open-Meteo’s privacy information](https://open-meteo.com/en/terms). City results use GeoNames data.

## Local processing

Hamam uses display geometry and pointer positions for animation. Optional folder perches read desktop folder names and icon positions locally, including Rustyfiles layout data where available. Optional music sync analyzes system playback locally. Electron requests desktop capture for loopback audio and stops the video tracks immediately. Hamam does not upload desktop images, audio, folder names or pointer positions.

Settings and diagnostic logs are stored in the application data directory above. Logs can contain display geometry, performance metrics and errors. Review any files before sharing them with support.

Tide Chase saves its best score locally on this computer.

Living pond saves fish names, traits, feeding history and friendship in local browser storage. The optional dance name stays in local settings. Pointer paths are used in memory for gestures. These details are not sent to a server.
