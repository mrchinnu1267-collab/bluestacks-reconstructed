const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

function unique(values) { return [...new Set(values.filter(Boolean).map(v => path.resolve(v)))]; }
function sdkCandidates(env = process.env, platform = process.platform, home = os.homedir()) {
  const candidates = [env.ANDROID_SDK_ROOT, env.ANDROID_HOME];
  if (platform === 'win32') candidates.push(path.join(env.LOCALAPPDATA || path.join(home, 'AppData', 'Local'), 'Android', 'Sdk'));
  if (platform === 'darwin') candidates.push(path.join(home, 'Library', 'Android', 'sdk'));
  candidates.push(path.join(home, 'Android', 'Sdk'));
  return unique(candidates);
}
function findSdk(env = process.env, platform = process.platform, home = os.homedir(), exists = fs.existsSync) {
  return sdkCandidates(env, platform, home).find(p => exists(path.join(p, 'platform-tools', platform === 'win32' ? 'adb.exe' : 'adb'))) || null;
}
function toolPaths(sdk, platform = process.platform) {
  if (!sdk) return { adb: null, emulator: null, sdkmanager: null };
  const exe = platform === 'win32' ? '.exe' : '';
  return {
    adb: path.join(sdk, 'platform-tools', `adb${exe}`),
    emulator: path.join(sdk, 'emulator', `emulator${exe}`),
    sdkmanager: path.join(sdk, 'cmdline-tools', 'latest', 'bin', `sdkmanager${platform === 'win32' ? '.bat' : ''}`)
  };
}
function run(file, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(file, args, { windowsHide: true, ...options });
    let stdout = '', stderr = '';
    child.stdout?.on('data', d => stdout += d.toString());
    child.stderr?.on('data', d => stderr += d.toString());
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve({ stdout: stdout.trim(), stderr: stderr.trim() }) : reject(new Error(stderr.trim() || `${path.basename(file)} exited with code ${code}`)));
  });
}
function parseAvdList(output) {
  return output.split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('Available Android Virtual Devices') && !s.startsWith('The following')).map(name => name.replace(/^\*\s*/, '')).filter(name => /^[\w.-]+$/.test(name));
}
function parseDevices(output) {
  return output.split(/\r?\n/).slice(1).map(line => line.trim()).filter(Boolean).map(line => {
    const [serial, state, ...rest] = line.split(/\s+/);
    return { serial, state, details: rest.join(' ') };
  }).filter(d => d.serial && d.state);
}
module.exports = { sdkCandidates, findSdk, toolPaths, run, parseAvdList, parseDevices };
