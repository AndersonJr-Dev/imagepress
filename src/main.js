const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

let mainWindow;

function createWindow() {
  // Criar a janela do navegador
  mainWindow = new BrowserWindow({
    width: 600,
    height: 400,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'assets/icon.png'), // Opcional
    title: 'ImagePress - Otimizador de Imagens'
  });

  // Carregar o arquivo HTML
  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  // Abrir DevTools em desenvolvimento (opcional)
  // mainWindow.webContents.openDevTools();
}

// Este método será chamado quando o Electron terminar de inicializar
app.whenReady().then(createWindow);

// Sair quando todas as janelas estiverem fechadas
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Manipulador IPC para compressão de imagens
ipcMain.handle('image:compress', async (event, filePath) => {
  try {
    // Verificar se o arquivo existe
    if (!fs.existsSync(filePath)) {
      throw new Error('Arquivo não encontrado');
    }

    // Analisar o caminho do arquivo
    const parsedPath = path.parse(filePath);
    const { dir, name, ext } = parsedPath;

    // Verificar se é uma imagem suportada
    const supportedFormats = ['.jpg', '.jpeg', '.png'];
    if (!supportedFormats.includes(ext.toLowerCase())) {
      throw new Error('Formato de arquivo não suportado. Use JPG ou PNG.');
    }

    // Criar caminho de saída
    const outputPath = path.join(dir, `${name}-min${ext}`);

    // Processar a imagem com Sharp
    let sharpInstance = sharp(filePath);

    if (ext.toLowerCase() === '.jpg' || ext.toLowerCase() === '.jpeg') {
      sharpInstance = sharpInstance.jpeg({ quality: 80 });
    } else if (ext.toLowerCase() === '.png') {
      sharpInstance = sharpInstance.png({ quality: 80 });
    }

    // Salvar a imagem otimizada
    await sharpInstance.toFile(outputPath);

    // Obter informações sobre os tamanhos dos arquivos
    const originalStats = fs.statSync(filePath);
    const compressedStats = fs.statSync(outputPath);
    const originalSize = (originalStats.size / 1024).toFixed(2);
    const compressedSize = (compressedStats.size / 1024).toFixed(2);
    const savings = ((1 - compressedStats.size / originalStats.size) * 100).toFixed(1);

    return {
      success: true,
      message: `Imagem ${name}${ext} otimizada com sucesso!`,
      details: {
        originalSize: `${originalSize} KB`,
        compressedSize: `${compressedSize} KB`,
        savings: `${savings}% menor`,
        outputPath: outputPath
      }
    };

  } catch (error) {
    console.error('Erro ao processar imagem:', error);
    return {
      success: false,
      message: `Erro ao processar imagem: ${error.message}`
    };
  }
});