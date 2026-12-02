# Android Studio Desk — release-candidate status

## Included in the release-candidate source bundle

- Android SDK / ADB detection, connected-device discovery and AVD management.
- APK installation, app list/launch/uninstall, screenshots, file transfer, reboot/shutdown and activity log.
- scrcpy launch/stop handling with native window positioning over the Gaming Studio preview.
- Separate transparent Electron overlay for saved control markers and drag-to-edit profile positions.
- Windows DPI-aware coordinate conversion for the native scrcpy window.
- Saved local control profiles with import/export, create, rename, duplicate, reset and delete actions.
- Global keyboard hook and existing discrete ADB game mappings, enabled only when Gaming Mode is explicitly turned on.
- scrcpy exit lifecycle handling and device-switch overlay cleanup.
- Windows GitHub Actions workflow configured to install dependencies, run tests, build the renderer, package NSIS/ZIP artifacts, and upload build artifacts.

## Verification performed in the available Linux workspace

- Electron main/preload/overlay preload/Android utility JavaScript syntax checks — passed.
- `node --test tests/*.test.cjs` — 5 tests passed.
- Release ZIP integrity — passed.
- Dependency installation timed out in this isolated workspace; the Vite production build was not run.
- JSX transpilation was not rerun in this workspace because the TypeScript compiler package was unavailable.
- Windows native window positioning, DPI behavior, scrcpy overlay interaction and physical-device input were not testable in this Linux workspace.

## Known limitations — not a complete BlueStacks replacement

- Video is displayed by a separate native scrcpy window positioned over the editor. It is not decoded inside the React renderer.
- The overlay visualizes and edits marker positions; it is not a complete multi-touch virtual input engine.
- Existing Gaming Mode / ADB mappings send discrete actions. Continuous joystick holds, simultaneous touch pointers, mouse-look, macros and automatic per-game profiles are not implemented.
- Native window positioning is Windows-only and still requires verification on the target PC, including display scaling and multi-monitor layouts.
- ADB, scrcpy, USB debugging and Android device authorization are prerequisites.

## Release decision

**Not release-approved yet.** The Windows GitHub Actions workflow must pass, and the native scrcpy window/overlay plus actual device controls must be tested on a Windows machine with a connected Android device before calling this end-to-end complete.

## Security and compatibility

This is an independent implementation using Android SDK / ADB and scrcpy interfaces. It does not copy proprietary BlueStacks code or assets or bypass licensing/security controls. Electron context isolation remains enabled and Node integration remains disabled in renderer windows.
