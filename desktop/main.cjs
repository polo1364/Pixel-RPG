'use strict';
const { app, BrowserWindow, dialog, session } = require('electron');
const path = require('node:path');
const { PORT, createServer } = require('./server.cjs');

// Avoid cold ANGLE shader compilation for UI tiles during boss reveals.
// Canvas 2D and compositing retain hardware acceleration.
if (process.platform === 'win32') app.commandLine.appendSwitch('disable-gpu-rasterization');

// Chromium moves loaded images to a file on disk to save memory. A slow write holds up
// tile drawing and compositing, which froze some boss entrances for 100-500 ms.
app.commandLine.appendSwitch('enable-features', 'CompressParkableStrings:max_disk_capacity_mb/1');

// A stable profile survives replacing or moving the portable application folder.
const testProfile = process.env.PIXEL_RPG_TEST_PROFILE;
app.setPath('userData', testProfile || path.join(app.getPath('appData'), 'Pixel-RPG'));
// Keep the HTTP User-Agent ASCII; the visible window title remains Chinese.
app.setName('Pixel-RPG');
const origin = `http://127.0.0.1:${PORT}`;
let window, server;
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    if (!window) return;
    if (window.isMinimized()) window.restore();
    window.show(); window.focus();
  });
  app.whenReady().then(async () => {
    const root = app.getAppPath();
    server = createServer(root, app.isPackaged ? path.join(root, 'vendor') : path.join(root, 'desktop/vendor'));
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(PORT, '127.0.0.1', resolve);
    });
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    // All scripts, fonts and media are shipped locally. No external network is needed.
    session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
      callback({ cancel: /^https?:/.test(details.url) && new URL(details.url).origin !== origin });
    });
    // Automated background playtests only (requires the throwaway test profile):
    // keep the window off-screen and never take focus from the person using the PC.
    const background = !!testProfile && process.env.PIXEL_RPG_BACKGROUND === '1';
    window = new BrowserWindow({ title: '仙途行旅 Pixel-RPG', width: 1440, height: 960,
      minWidth: 390, minHeight: 390, backgroundColor: '#14100c', autoHideMenuBar: true,
      ...(background ? { show: false, x: -32000, y: -32000, skipTaskbar: true, focusable: false } : {}),
      webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true,
        ...(background ? { backgroundThrottling: false } : {}) } });
    if (background) window.showInactive();
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    window.webContents.on('will-navigate', (event, url) => {
      if (new URL(url).origin !== origin) event.preventDefault();
    });
    await window.loadURL(`${origin}/index.html`);
  }).catch(error => {
    dialog.showErrorBox('Pixel-RPG 無法啟動', error.code === 'EADDRINUSE'
      ? '8322 連接埠已被占用。請先關閉 Pixel-RPG 開發伺服器或另一份遊戲，再重新啟動。現有程式未被停止。'
      : String(error.message || error));
    app.quit();
  });
  app.on('window-all-closed', () => app.quit());
  app.on('will-quit', () => { if (server) { server.close(); server.closeAllConnections(); } });
}
