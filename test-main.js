console.log('Starting test-main.js');

try {
  const electron = require('electron');
  console.log('1. electron type:', typeof electron);

  if (typeof electron === 'string') {
    console.log('ERROR: electron is a string (path):', electron);
    console.log('This means we are running in node, not electron!');
    process.exit(1);
  }

  console.log('2. electron.app:', typeof electron.app);
  console.log('3. electron.ipcMain:', typeof electron.ipcMain);

  const { app, ipcMain } = require('electron');
  console.log('4. destructured app:', typeof app);
  console.log('5. destructured ipcMain:', typeof ipcMain);

  if (typeof ipcMain !== 'undefined') {
    console.log('SUCCESS: ipcMain is available!');
    app.quit();
  } else {
    console.log('ERROR: ipcMain is undefined!');
    process.exit(1);
  }
} catch (error) {
  console.error('Error:', error);
  process.exit(1);
}
