const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')

function createWindow () {
  const win = new BrowserWindow({
    width: 384, // Match the mobile-like width from the design
    height: 640,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    frame: false, // Frameless for custom UI
    transparent: true, // Transparent for rounded corners
    resizable: false, // Fixed size like a widget
    icon: path.join(__dirname, '../build/icon.ico'),
  })

  // In dev, load from localhost. In prod, load index.html
  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    win.loadURL('http://localhost:5173')
    // win.webContents.openDevTools({ mode: 'detach' }) // Optional: open devtools
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // IPC handlers for window controls
  ipcMain.on('minimize-window', () => {
    win.minimize()
  })

  ipcMain.on('close-window', () => {
    win.close()
  })
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
