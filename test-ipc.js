const electron = require('electron');
console.log('Electron object:', typeof electron);
console.log('Electron keys:', Object.keys(electron).slice(0, 50));
console.log('ipcMain:', typeof electron.ipcMain);

const { app, ipcMain } = require('electron');
console.log('app:', typeof app);
console.log('ipcMain after destructure:', typeof ipcMain);
