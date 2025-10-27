# ImagePress

Aplicativo de desktop Electron para otimizar imagens arrastadas (JPG/PNG) usando a biblioteca `sharp`. Simples, rápido e focado em usabilidade: arraste e solte, aguarde o processamento e obtenha uma imagem otimizada ao lado do arquivo original.

## Recursos
- Arrastar e soltar imagens diretamente na janela.
- Suporte a `JPG`, `JPEG` e `PNG`.
- Otimização com `sharp` ajustando qualidade para 80% (configurável).
- Mensagens de status e resultados por arquivo (tamanho original, tamanho final e economia).
- Arquitetura segura: `preload.js` expõe uma API mínima via `contextBridge`.

## Stack
- Electron (Processo Principal + Renderer)
- Node.js (`path`, `fs`)
- `sharp` para processamento de imagem

## Pré-requisitos
- Node.js 16+ (recomendado LTS)
- NPM ou Yarn

## Instalação
```bash
npm install
```

Se o `sharp` apresentar problemas na instalação em Windows, certifique-se de:
- Ter o Node.js LTS instalado
- Ter o Visual C++ Redistributable (geralmente já incluso)

## Execução
```bash
npm start
```

## Uso
1. Abra o app.
2. Arraste arquivos `JPG/PNG` para a área "Arraste suas imagens (JPG/PNG) aqui".
3. Aguarde a mensagem de "Processando..." seguida de confirmação de sucesso.
4. O arquivo otimizado é salvo no mesmo diretório com sufixo `-min` (ex.: `foto-min.jpg`).

## Estrutura de Pastas
```
ImagePress/
├── package.json
├── package-lock.json
├── README.md
├── .gitignore
└── src/
    ├── main.js        # Processo Principal: cria janela e lida com IPC
    ├── preload.js     # Ponte segura: expõe API para renderer
    ├── index.html     # UI básica com zona de drop
    ├── style.css      # Estilos da interface
    └── renderer.js    # Lógica de drag-and-drop e chamadas IPC
```

## Como Funciona
- `src/main.js`
  - Cria uma `BrowserWindow` (600x400) e carrega `index.html`.
  - Registra `ipcMain.handle('image:compress', filePath)` que:
    - Usa `path.parse(filePath)` para obter `dir`, `name`, `ext`.
    - Define `outputPath` como `path.join(dir, `${name}-min${ext}`)`.
    - Usa `sharp(filePath)` e aplica:
      - `.jpeg({ quality: 80 })` para `.jpg/.jpeg`.
      - `.png({ quality: 80 })` para `.png`.
    - Salva com `.toFile(outputPath)` e retorna detalhes para o renderer.

- `src/preload.js`
  - Expõe `window.api.compressImage(filePath)` usando `ipcRenderer.invoke`.

- `src/renderer.js`
  - Implementa `dragover`, `dragleave` e `drop` na área de drop.
  - Para cada arquivo, chama `window.api.compressImage(file.path)` e atualiza UI.

## Boas Práticas e Próximos Passos
- Adicionar pasta `assets/` para ícones (atualmente opcional).
- Configurar lint/format (ESLint + Prettier).
- Empacotar com `electron-builder` ou `electron-forge` para criar instaladores.
- Testes básicos (unitários do IPC e integrações do renderer).

## Scripts
- `start`: inicia o aplicativo Electron.

## Licença
MIT

## Desenvolvedor
Anderson Assumpção Junior