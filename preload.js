const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('terminalAPI', {
  getFilePath: (file) => webUtils.getPathForFile(file),
  getHomedir: () => ipcRenderer.invoke('get-homedir'),
  openExternal: (url) => ipcRenderer.send('open-external', url),
  createTerminal: (opts) => ipcRenderer.invoke('create-terminal', opts),
  sendInput: (id, data) => ipcRenderer.send('terminal-input', { id, data }),
  resize: (id, cols, rows) => ipcRenderer.send('terminal-resize', { id, cols, rows }),
  kill: (id) => ipcRenderer.send('terminal-kill', { id }),
  getCwd: (id) => ipcRenderer.invoke('get-cwd', { id }),

  onData: (callback) => {
    const handler = (event, payload) => callback(payload);
    ipcRenderer.on('terminal-data', handler);
    return () => ipcRenderer.removeListener('terminal-data', handler);
  },
  onExit: (callback) => {
    const handler = (event, payload) => callback(payload);
    ipcRenderer.on('terminal-exit', handler);
    return () => ipcRenderer.removeListener('terminal-exit', handler);
  },

  pickFolder: () => ipcRenderer.invoke('pick-folder'),
  onNewTab: (cb) => ipcRenderer.on('new-tab', cb),
  onNewTabInFolder: (cb) => ipcRenderer.on('new-tab-in-folder', cb),
  onCloseTab: (cb) => ipcRenderer.on('close-tab', cb),
  onClosePane: (cb) => ipcRenderer.on('close-pane', cb),
  onSplitHorizontal: (cb) => ipcRenderer.on('split-horizontal', cb),
  onSplitVertical: (cb) => ipcRenderer.on('split-vertical', cb),
  onNextTab: (cb) => ipcRenderer.on('next-tab', cb),
  onPrevTab: (cb) => ipcRenderer.on('prev-tab', cb),
  onRenameTab: (cb) => ipcRenderer.on('rename-tab', cb),
  onSelectAll: (cb) => ipcRenderer.on('select-all', cb),
  onToggleSearch: (cb) => ipcRenderer.on('toggle-search', cb),
  onClearTerminal: (cb) => ipcRenderer.on('clear-terminal', cb),
  onZoomIn: (cb) => ipcRenderer.on('zoom-in', cb),
  onZoomOut: (cb) => ipcRenderer.on('zoom-out', cb),
  onZoomReset: (cb) => ipcRenderer.on('zoom-reset', cb),
  getPaneInfo: (id) => ipcRenderer.invoke('get-pane-info', { id }),
  getSavedTabs: () => ipcRenderer.invoke('get-saved-tabs'),
  saveTabs: (snapshot) => ipcRenderer.send('save-tabs', snapshot),
  notifyTab: (payload) => ipcRenderer.send('notify-tab', payload),
  setBadge: (count) => ipcRenderer.send('set-badge', count),
  onGotoTab: (cb) => ipcRenderer.on('goto-tab', (event, n) => cb(n)),
  onActivateSession: (cb) => ipcRenderer.on('activate-session', (event, id) => cb(id)),
  onWindowFocus: (cb) => ipcRenderer.on('window-focus', () => cb()),
  onFullscreenChange: (cb) => ipcRenderer.on('fullscreen-changed', (event, isFullscreen) => cb(isFullscreen)),

  // Snippets
  getSnippets: () => ipcRenderer.invoke('get-snippets'),
  saveSnippet: (snippet) => ipcRenderer.invoke('save-snippet', snippet),
  deleteSnippet: (id) => ipcRenderer.invoke('delete-snippet', id),
  moveSnippet: (fromId, toId, after) => ipcRenderer.invoke('move-snippet', { fromId, toId, after }),
  onToggleSnippets: (cb) => ipcRenderer.on('toggle-snippets', cb),
});
