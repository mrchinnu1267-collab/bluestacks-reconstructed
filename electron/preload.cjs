const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('androidDesk', {
  getStatus: () => ipcRenderer.invoke('desk:status'),
  refresh: () => ipcRenderer.invoke('desk:refresh'),
  startEmulator: (name) => ipcRenderer.invoke('desk:start-emulator', name),
  stopEmulator: (serial) => ipcRenderer.invoke('desk:stop-emulator', serial),
  installApk: (serial) => ipcRenderer.invoke('desk:install-apk', serial),
  screenshot: (serial) => ipcRenderer.invoke('desk:screenshot', serial),
  openSdkManager: () => ipcRenderer.invoke('desk:open-sdk-manager'),
  onLog: (callback) => {
    const listener = (_event, entry) => callback(entry);
    ipcRenderer.on('desk:log', listener);
    return () => ipcRenderer.removeListener('desk:log', listener);
  }
});
