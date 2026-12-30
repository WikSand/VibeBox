const { Menu, shell } = require('electron');
const { USER_DATA } = require('./storage.cjs');
const { IPC_CHANNELS } = require('../shared/ipcChannels.cjs');

function createAppMenu(getMainWindow) {
  const isMac = process.platform === 'darwin';
  const sendNav = (action) => {
    const win = getMainWindow();
    if (win && !win.isDestroyed()) {
      win.webContents.send(IPC_CHANNELS.DESKTOP_ACTION_EVENT, action);
    }
  };

  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    {
      label: 'Файл',
      submenu: [
        { label: 'Экспорт текущего кода (HTML)…', accelerator: 'CmdOrCtrl+S', click: () => sendNav('export-html') },
        { label: 'Открыть папку локальных данных…', click: () => shell.openPath(USER_DATA) },
        { type: 'separator' },
        isMac ? { role: 'close', label: 'Закрыть окно' } : { role: 'quit', label: 'Выход' },
      ],
    },
    {
      label: 'Правка',
      submenu: [
        { role: 'undo', label: 'Отменить' },
        { role: 'redo', label: 'Повторить' },
        { type: 'separator' },
        { role: 'cut', label: 'Вырезать' },
        { role: 'copy', label: 'Копировать' },
        { role: 'paste', label: 'Вставить' },
        { role: 'selectAll', label: 'Выделить всё' },
      ],
    },
    {
      label: 'Навигация',
      submenu: [
        { label: 'Каталог курсов', accelerator: 'CmdOrCtrl+1', click: () => sendNav('view:courses') },
        { label: 'Текущий урок', accelerator: 'CmdOrCtrl+2', click: () => sendNav('view:learn') },
        { label: 'Тренажёр (практика)', accelerator: 'CmdOrCtrl+3', click: () => sendNav('view:practice') },
        { label: 'Песочница', accelerator: 'CmdOrCtrl+4', click: () => sendNav('view:playground') },
        { label: 'Справочник', accelerator: 'CmdOrCtrl+5', click: () => sendNav('view:reference') },
        { label: 'Мой прогресс', accelerator: 'CmdOrCtrl+6', click: () => sendNav('view:progress') },
      ],
    },
    {
      label: 'Настройки',
      submenu: [
        { label: 'Оформление и редактор…', accelerator: 'CmdOrCtrl+,', click: () => sendNav('open-appearance') },
        { label: 'Сеть и Google Gemini API…', click: () => sendNav('open-settings') },
        { label: 'Обновление приложения…', click: () => sendNav('open-updates') },
        { label: 'Открыть / скрыть наставника', accelerator: 'CmdOrCtrl+I', click: () => sendNav('toggle-ai') },
      ],
    },
    {
      label: 'Вид',
      submenu: [
        { label: 'Переключить светлую/тёмную тему', accelerator: 'CmdOrCtrl+Shift+T', click: () => sendNav('toggle-theme') },
        { type: 'separator' },
        { role: 'reload', label: 'Перезагрузить' },
        { role: 'toggleDevTools', label: 'Инструменты разработчика' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Масштаб 100%' },
        { role: 'zoomIn', label: 'Увеличить' },
        { role: 'zoomOut', label: 'Уменьшить' },
        { role: 'togglefullscreen', label: 'Полноэкранный режим' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

module.exports = { createAppMenu };
