const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { findSdk, toolPaths, run, parseAvdList, parseDevices } = require('./android-tools.cjs');

let win;
let sdkPath;
let tools;
const emulatorProcesses = new Map();
function log(message, level = 'info') { win?.webContents.send('desk:log', { message, level, time: new Date().toLocaleTimeString() }); }
function createWindow() {
  win = new BrowserWindow({ width: 1440, height: 920, minWidth: 1120, minHeight: 720, backgroundColor: '#f6f8fc', title: 'Android Studio Desk', webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  if (process.env.VITE_DEV_SERVER_URL) win.loadURL(process.env.VITE_DEV_SERVER_URL);
  else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}
function requireTool(name) { const value = tools?.[name]; if (!value || !fs.existsSync(value)) throw new Error(`${name} was not found. Install Android SDK Platform-Tools and Emulator, then set ANDROID_SDK_ROOT.`); return value; }
async function refresh() {
  sdkPath = findSdk(); tools = toolPaths(sdkPath);
  if (!sdkPath) return { ready: false, sdkPath: null, avds: [], devices: [], message: 'Android SDK not detected. Set ANDROID_SDK_ROOT or install Android Studio.' };
  let avds = [], devices = [];
  try { const r = await run(requireTool('emulator'), ['-list-avds']); avds = parseAvdList(r.stdout); } catch (e) { log(e.message, 'warning'); }
  try { const r = await run(requireTool('adb'), ['devices', '-l']); devices = parseDevices(r.stdout); } catch (e) { log(e.message, 'warning'); }
  return { ready: true, sdkPath, avds, devices, message: 'Android SDK detected.' };
}
function validAvd(name) { if (typeof name !== 'string' || !/^[\w.-]{1,80}$/.test(name)) throw new Error('Invalid AVD name.'); return name; }
function validSerial(serial) { if (typeof serial !== 'string' || !/^[\w.-]{1,100}$/.test(serial)) throw new Error('Invalid device serial.'); return serial; }
ipcMain.handle('desk:status', refresh);
ipcMain.handle('desk:refresh', refresh);
ipcMain.handle('desk:start-emulator', async (_e, rawName) => {
  const name = validAvd(rawName); const file = requireTool('emulator');
  if (emulatorProcesses.has(name) && !emulatorProcesses.get(name).killed) throw new Error(`${name} is already starting.`);
  const child = spawn(file, ['-avd', name], { windowsHide: true, detached: false, stdio: 'ignore' });
  emulatorProcesses.set(name, child); child.on('exit', () => emulatorProcesses.delete(name));
  log(`Launching Android virtual device: ${name}`); return { started: true, name, pid: child.pid };
});
ipcMain.handle('desk:stop-emulator', async (_e, rawSerial) => { const serial = validSerial(rawSerial); await run(requireTool('adb'), ['-s', serial, 'emu', 'kill']); log(`Sent shutdown request to ${serial}`); return { stopped: true }; });
ipcMain.handle('desk:install-apk', async (_e, rawSerial) => {
  const serial = validSerial(rawSerial); const choice = await dialog.showOpenDialog(win, { title: 'Choose APK', properties: ['openFile'], filters: [{ name: 'Android packages', extensions: ['apk'] }] });
  if (choice.canceled || !choice.filePaths[0]) return { canceled: true };
  const apk = choice.filePaths[0]; const result = await run(requireTool('adb'), ['-s', serial, 'install', '-r', apk]); log(`APK installed on ${serial}: ${path.basename(apk)}`); return { installed: true, output: result.stdout };
});
ipcMain.handle('desk:screenshot', async (_e, rawSerial) => {
  const serial = validSerial(rawSerial); const folder = path.join(app.getPath('pictures'), 'AndroidStudioDesk'); fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, `screen-${serial.replace(/[^\w.-]/g, '_')}-${Date.now()}.png`);
  const child = spawn(requireTool('adb'), ['-s', serial, 'exec-out', 'screencap', '-p'], { windowsHide: true });
  const chunks = []; await new Promise((resolve, reject) => { child.stdout.on('data', d => chunks.push(d)); child.on('error', reject); child.on('close', code => code === 0 ? resolve() : reject(new Error('Screenshot capture failed.'))); });
  fs.writeFileSync(file, Buffer.concat(chunks)); log(`Screenshot saved: ${file}`); return { saved: true, file };
});
ipcMain.handle('desk:open-sdk-manager', async () => { const sdk = sdkPath || findSdk(); if (!sdk) throw new Error('Android SDK not detected.'); await shell.openPath(sdk); return { opened: true }; });
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
