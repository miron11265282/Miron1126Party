const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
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
// Miron Hub: уровень и достижения игрока видны в лаунчере (файл MironHub/games/party.json)
const HUB_JS = `(() => { try { const p = curProf(), lv = levelOf(p.xp).l; return { level: lv, money: SV.coins + ' монет', nick: p.nick,
  achievements: ACHS.filter(a => !a.hidden || SV.ach[a.id]).map(a => ({ id: a.id, icon: SV.ach[a.id] ? '★' : '☆', name: a.n[0], desc: a.d[0], got: !!SV.ach[a.id] })) }; } catch (e) { return null; } })()`;
function hubReport() {
  if (!win || win.isDestroyed()) return;
  win.webContents.executeJavaScript(HUB_JS).then(d => { if (!d) return; const dir = path.join(app.getPath('appData'), 'MironHub', 'games'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'party.json'), JSON.stringify(d)); }).catch(() => {});
}
app.whenReady().then(() => { create(); setupUpdates(); setInterval(hubReport, 20000); win.on('close', hubReport); });
app.on('window-all-closed', () => app.quit());
