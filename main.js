const { app, BrowserWindow, shell, ipcMain, globalShortcut } = require('electron')
const path = require('path')
const http = require('http')
const fs = require('fs')

const PORT = 34521

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript',
  '.css':  'text/css',
  '.png':  'image/png',
  '.ico':  'image/x-icon',
  '.json': 'application/json',
  '.cur':  'image/vnd.microsoft.cursor',
  '.ani':  'application/octet-stream',
}

function startLocalServer() {
  const server = http.createServer((req, res) => {
    const urlPath = req.url.split('?')[0]
    const filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath)
    const ext = path.extname(filePath)
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not found'); return }
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'text/plain' })
      res.end(data)
    })
  })
  server.listen(PORT, 'localhost')
  return server
}

let mainWin = null
let memoWin = null

// クイックメモ専用の小窓（フレームレス・角丸・最前面）
function createMemoWin() {
  memoWin = new BrowserWindow({
    width: 460,
    height: 300,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  })
  memoWin.loadURL(`http://localhost:${PORT}/memo.html`)
  memoWin.on('blur', () => { if (memoWin && !memoWin.isDestroyed()) memoWin.hide() })
  memoWin.on('closed', () => { memoWin = null })
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 420,
    minHeight: 500,
    title: 'KanFlow',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#eef2ff',
      symbolColor: '#4f46e5',
      height: 48,
    },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      devTools: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  mainWin = win
  win.on('closed', () => {
    mainWin = null
    if (memoWin && !memoWin.isDestroyed()) memoWin.destroy() // 小窓だけ残ってアプリが生き残るのを防ぐ
  })

  ipcMain.on('set-titlebar-overlay', (_, opts) => {
    if (!win.isDestroyed()) win.setTitleBarOverlay(opts)
  })

  win.loadURL(`http://localhost:${PORT}`)

  win.webContents.setWindowOpenHandler(({ url }) => {
    // Firebase auth popup (firebaseapp.com / accounts.google.com) must open within Electron
    // so the SDK can receive the postMessage callback after OAuth completes
    if (url.includes('firebaseapp.com') || url.includes('accounts.google.com')) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 500,
          height: 680,
          webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
          }
        }
      }
    }
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

let localServer

app.setAppUserModelId('com.kanflow.app') // Windows通知に必要

app.whenReady().then(() => {
  localServer = startLocalServer()
  createWindow()
  // グローバルホットキー：本体は出さずクイックメモ小窓だけをトグル
  globalShortcut.register('CommandOrControl+Shift+Space', () => {
    if (!memoWin || memoWin.isDestroyed()) createMemoWin()
    if (memoWin.isVisible()) { memoWin.hide(); return }
    memoWin.center()
    memoWin.show()
    memoWin.focus()
    memoWin.webContents.send('memo-shown') // テキストエリアへ確実にフォーカス＆テーマ同期
  })
  ipcMain.on('memo-win-hide', () => { if (memoWin && !memoWin.isDestroyed()) memoWin.hide() })
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('will-quit', () => globalShortcut.unregisterAll())

app.on('window-all-closed', () => {
  localServer?.close()
  app.quit()
})
