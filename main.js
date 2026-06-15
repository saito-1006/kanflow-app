const { app, BrowserWindow, shell } = require('electron')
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

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 420,
    minHeight: 500,
    title: 'KanFlow',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      devTools: false,
    },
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

app.whenReady().then(() => {
  localServer = startLocalServer()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  localServer?.close()
  app.quit()
})
