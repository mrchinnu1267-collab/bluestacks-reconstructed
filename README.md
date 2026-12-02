# Android Studio Desk

Android Studio Desk is an independent Windows desktop manager for Android SDK emulators and Android devices. It uses the official Android SDK Platform-Tools (ADB), Android Emulator, and scrcpy. It is not a BlueStacks clone and does not use BlueStacks proprietary code or assets.

## Current capabilities

- Detect Android SDK installations and enumerate AVDs and connected ADB devices.
- Launch and stop Android virtual devices.
- Inspect device properties, battery, Android version, display resolution, and connection type.
- Install APKs; list, launch, and uninstall user-installed applications.
- Capture screenshots and transfer files through ADB.
- Send basic taps, swipes, text, and Android key events.
- Launch and stop scrcpy, with a Windows-only native window positioning layer for the Gaming Studio preview.
- Create and manage local game-control profiles, with draggable overlay markers.
- Enable an opt-in global keyboard hook for explicitly configured keys.

## Important Gaming Studio limitations

The live Android image is rendered by a separate native scrcpy window positioned over the editor. It is **not** decoded inside the React renderer. The transparent Electron overlay currently displays and edits control markers; the markers are not yet a full virtual multi-touch input engine.

The current global Gaming Mode forwards configured key events to the renderer, where the existing mappings issue discrete ADB actions. Continuous analog joystick input, simultaneous multi-touch pointers, mouse-look-to-touch translation, configurable macros, and automatic per-game profiles are not implemented. Do not treat this version as a finished BlueStacks replacement.

## Requirements

- Windows 10/11 x64.
- Node.js 22 or newer and npm.
- Android SDK Platform-Tools (`adb`) and Android Emulator if using AVDs.
- scrcpy installed and available on `PATH` (or in a standard WinGet/Program Files location).
- USB debugging enabled and the device authorized for ADB, or an already paired ADB-over-Wi-Fi connection.

## Development

Run these commands from the project folder in PowerShell. Use `npm.cmd` if PowerShell blocks the `npm.ps1` script.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

## Windows packaging

```powershell
npm.cmd run dist:win
```

The installer and ZIP outputs are written to `release/`. GitHub Actions runs the automated tests, renderer build, and Windows packaging on pushes and pull requests. The workflow artifact is available for 14 days after a successful run.

## Native scrcpy overlay

The native window positioning implementation is Windows-only and uses Win32 window APIs through PowerShell. It needs to be verified on the target PC with the actual display scaling, monitor layout, scrcpy version, and Android device. If scrcpy is closed directly, the app hides the overlay and disables Gaming Mode for that session.

## Security notes

Electron renderer windows use context isolation and disable Node integration. ADB commands are passed as argument arrays rather than interpolated into a shell command. Gaming Mode is opt-in and only listens for configured keys. Keep Android USB debugging disabled when it is not needed, and authorize only devices you trust.

## Verification status

The checked-in automated suite currently covers Android SDK path discovery and ADB/AVD output parsing. Native Windows window placement, the scrcpy overlay, keyboard-hook behavior in the packaged app, and physical-device gaming input still require Windows hardware testing. A passing CI build does not prove those hardware-dependent behaviors.
