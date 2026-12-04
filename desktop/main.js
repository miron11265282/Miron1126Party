const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
let autoUpdater = null;
try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) {}
Menu.setApplicationMenu(null);
app.commandLine.appendSwitch('ignore-gpu-blocklist');
let win;
function create() {
  win = new BrowserWindow({ width: 1600, height: 900, fullscreen: true, show: false, backgroundColor: '#E7E9EC', title: 'Miron1126Party ' + app.getVersion(),
    icon: path.join(__dirname, 'app', 'icon-512.png'), webPreferences: { contextIsolation: true, backgroundThrottling: false } });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.once('ready-to-show', () => win.show());
  setTimeout(() => { if (win && !win.isVisible()) win.show(); }, 4000);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}
function setupUpdates() {
  // портативная версия сама не обновляется, только установленная
  if (!autoUpdater || !app.isPackaged || process.env.PORTABLE_EXECUTABLE_FILE) return;
  autoUpdater.autoDownload = true; autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-downloaded', async i => {
    const r = await dialog.showMessageBox(win, { type: 'info', buttons: ['Обновить сейчас / Update now', 'Позже / Later'], defaultId: 0, cancelId: 1, title: 'Miron1126Party', message: 'Обновление ' + i.version + ' готово', detail: 'Игра перезапустится, прогресс сохранится.\nThe game will restart, your progress is kept.' });
    if (r.response === 0) autoUpdater.quitAndInstall(true, true);
  });
  autoUpdater.on('error', () => {});
  setTimeout(() => autoUpdater.checkForUpdates().catch(() => {}), 4000);
}
app.whenReady().then(() => { create(); setupUpdates(); });
app.on('window-all-closed', () => app.quit());
