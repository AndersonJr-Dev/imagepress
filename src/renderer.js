// Aguardar o DOM carregar completamente
document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const statusMessage = document.getElementById('status-message');
    const resultsContainer = document.getElementById('results');

    // Função para atualizar mensagem de status
    function updateStatus(message, type = '') {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
    }

    // Função para adicionar resultado
    function addResult(result) {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        resultItem.innerHTML = `
            <h4>${result.message}</h4>
            <div class="result-details">
                <span>Original: ${result.details.originalSize}</span>
                <span>Comprimido: ${result.details.compressedSize}</span>
                <span>Economia: ${result.details.savings}</span>
            </div>
        `;
        
        resultsContainer.appendChild(resultItem);
        resultsContainer.scrollTop = resultsContainer.scrollHeight;
    }

    // Função para processar arquivo
    async function processFile(file) {
        try {
            updateStatus(`Processando ${file.name}...`, 'processing');
            
            // Chamar a API do processo principal
            const result = await window.api.compressImage(file.path);
            
            if (result.success) {
                updateStatus(`✅ ${result.message}`, 'success');
                addResult(result);
            } else {
                updateStatus(`❌ ${result.message}`, 'error');
            }
        } catch (error) {
            console.error('Erro ao processar arquivo:', error);
            updateStatus(`❌ Erro ao processar ${file.name}: ${error.message}`, 'error');
        }
    }

    // Função para processar múltiplos arquivos
    async function processFiles(files) {
        const imageFiles = Array.from(files).filter(file => {
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
            return validTypes.includes(file.type) || 
                   file.name.toLowerCase().match(/\.(jpg|jpeg|png)$/);
        });

        if (imageFiles.length === 0) {
            updateStatus('❌ Nenhuma imagem válida encontrada. Use arquivos JPG ou PNG.', 'error');
            return;
        }

        updateStatus(`Processando ${imageFiles.length} imagem(ns)...`, 'processing');

        // Processar arquivos sequencialmente
        for (let i = 0; i < imageFiles.length; i++) {
            const file = imageFiles[i];
            await processFile(file);
            
            // Pequena pausa entre processamentos
            if (i < imageFiles.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        if (imageFiles.length > 1) {
            updateStatus(`✅ Processamento concluído! ${imageFiles.length} imagens otimizadas.`, 'success');
        }
    }

    // Event Listeners para Drag and Drop
    
    // Prevenir comportamento padrão para toda a janela
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        document.addEventListener(eventName, (e) => {
            e.preventDefault();
            e.stopPropagation();
        });
    });

    // Dragover - quando arquivo está sendo arrastado sobre a zona
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('hovered');
    });

    // Dragenter - quando arquivo entra na zona
    dropZone.addEventListener('dragenter', (e) => {
        e.preventDefault();
        dropZone.classList.add('hovered');
    });

    // Dragleave - quando arquivo sai da zona
    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        // Verificar se realmente saiu da zona (não apenas de um elemento filho)
        if (!dropZone.contains(e.relatedTarget)) {
            dropZone.classList.remove('hovered');
        }
    });

    // Drop - quando arquivo é solto na zona
    dropZone.addEventListener('drop', async (e) => {
        e.preventDefault();
        dropZone.classList.remove('hovered');
        
        const files = e.dataTransfer.files;
        
        if (files.length > 0) {
            await processFiles(files);
        }
    });

    // Clique na zona para abrir seletor de arquivos (funcionalidade extra)
    dropZone.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = 'image/jpeg,image/jpg,image/png';
        
        input.addEventListener('change', async (e) => {
            if (e.target.files.length > 0) {
                await processFiles(e.target.files);
            }
        });
        
        input.click();
    });

    // Mensagem inicial
    updateStatus('Arraste imagens aqui ou clique para selecionar arquivos');

    // Verificar se a API está disponível
    if (!window.api) {
        updateStatus('❌ Erro: API não disponível. Verifique o preload.js', 'error');
        console.error('window.api não está disponível');
    }
});