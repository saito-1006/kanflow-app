const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('electronAPI', {
  setTitleBarOverlay: (opts) => ipcRenderer.send('set-titlebar-overlay', opts),
  onOpenMemo: (cb) => ipcRenderer.on('open-memo', () => cb()),
  hideMemoWin: () => ipcRenderer.send('memo-win-hide'),
  onMemoShown: (cb) => ipcRenderer.on('memo-shown', () => cb()),
})
