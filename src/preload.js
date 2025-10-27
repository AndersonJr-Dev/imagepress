const { contextBridge, ipcRenderer } = require('electron');

// Expor API segura para o processo renderer
contextBridge.exposeInMainWorld('api', {
  // Função para comprimir imagem
  compressImage: (filePath) => ipcRenderer.invoke('image:compress', filePath),
  
  // Outras funções úteis podem ser adicionadas aqui no futuro
  getVersion: () => process.versions.electron,
  getPlatform: () => process.platform
});