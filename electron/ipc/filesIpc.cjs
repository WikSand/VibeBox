const { shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { IPC_CHANNELS } = require('../../shared/ipcChannels.cjs');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function registerFilesIpc(ipcMain, getMainWindow) {
  ipcMain.handle(IPC_CHANNELS.SHELL_OPEN_EXTERNAL, (_e, url) => {
    if (isSafeHttpUrl(url)) {
      return shell.openExternal(String(url).trim());
    }
    return false;
  });

  ipcMain.handle(IPC_CHANNELS.FILES_EXPORT_PROJECT, async (_e, { filename, html, css, js, mode }) => {
    const mainWindow = getMainWindow();
    if (mode === 'folder') {
      const res = await dialog.showOpenDialog(mainWindow, {
        title: 'Выберите папку для сохранения файлов проекта',
        properties: ['openDirectory', 'createDirectory'],
      });
      if (res.canceled || !res.filePaths[0]) return { canceled: true };
      const dir = res.filePaths[0];
      const hasJs = Boolean((js || '').trim());
      const scriptTag = hasJs ? '  <script src="script.js" defer></script>\n' : '';
      const safeTitle = escapeHtml(filename || 'MarkupLab Project');
      const linkedHtml = `<!DOCTYPE html>\n<html lang="ru">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${safeTitle}</title>\n  <link rel="stylesheet" href="style.css" />\n</head>\n<body>\n${html}\n${scriptTag}</body>\n</html>\n`;
      fs.writeFileSync(path.join(dir, 'index.html'), linkedHtml, 'utf-8');
      fs.writeFileSync(path.join(dir, 'style.css'), css || '', 'utf-8');
      if (hasJs) fs.writeFileSync(path.join(dir, 'script.js'), js, 'utf-8');
      return { canceled: false, path: dir };
    }

    const defaultName = (filename || 'markuplab-project').replace(/\.html$/i, '') + '.html';
    const res = await dialog.showSaveDialog(mainWindow, {
      title: 'Сохранить HTML-файл',
      defaultPath: defaultName,
      filters: [{ name: 'HTML файлы', extensions: ['html', 'htm'] }],
    });
    if (res.canceled || !res.filePath) return { canceled: true };
    fs.writeFileSync(res.filePath, html, 'utf-8');
    return { canceled: false, path: res.filePath };
  });
}

module.exports = { registerFilesIpc };
