'use strict';

const promptField = document.getElementById('ai-prompt');
const copyButton = document.getElementById('copy-prompt');
const copyStatus = document.getElementById('copy-status');

copyButton.addEventListener('click', async () => {
  try {
    if (!navigator.clipboard) throw new Error('Área de transferência indisponível');
    await navigator.clipboard.writeText(promptField.value);
    copyStatus.textContent = 'Prompt copiado! Agora cole na IA de sua preferência.';
  } catch {
    promptField.focus();
    promptField.select();
    promptField.setSelectionRange(0, promptField.value.length);
    copyStatus.textContent = 'Prompt selecionado. Use a opção Copiar do seu dispositivo.';
  }
});
