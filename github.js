'use strict';
// Leitura e gravação no repositório com o token do próprio usuário, salvo só no navegador dele.
const GitHub = (() => {
  const TOKEN_KEY = 'marginalia-token';
  const OLD_KEY = 'biblioteca-habito-token'; // nome anterior do projeto
  // Em um fork, o repositório é deduzido do endereço do GitHub Pages.
  const pages = location.hostname.endsWith('.github.io');
  const owner = pages ? location.hostname.split('.')[0] : 'lvdamaceno';
  const repo = (pages && location.pathname.split('/')[1]) || 'marginalia';
  const API = `https://api.github.com/repos/${owner}/${repo}/contents/`;

  const token = () => { try { return localStorage.getItem(TOKEN_KEY) || localStorage.getItem(OLD_KEY) || ''; } catch { return ''; } };
  const setToken = value => { localStorage.removeItem(OLD_KEY); if (value) localStorage.setItem(TOKEN_KEY, value); else localStorage.removeItem(TOKEN_KEY); };

  async function request(file, options = {}) {
    const response = await fetch(API + file, {...options, cache: 'no-store', headers: {Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token()}});
    if (!response.ok) {
      const error = Error(response.status === 401 ? 'Token inválido ou expirado.' : response.status === 403 || response.status === 404 ? 'O token não tem acesso de escrita (Contents) a este repositório.' : 'O GitHub respondeu ' + response.status + '.');
      error.status = response.status;
      throw error;
    }
    return response.json();
  }
  const decode = content => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(content.replace(/\n/g, '')), c => c.charCodeAt(0))));
  const encode = data => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data, null, 2) + '\n')));

  const read = async file => decode((await request(file + '?ref=main')).content);

  // change altera os dados atuais do repositório; se devolver false, nada é gravado.
  async function save(file, change, message) {
    for (let attempt = 0; ; attempt++) {
      const current = await request(file + '?ref=main');
      const data = decode(current.content);
      if (change(data) === false) return data;
      try {
        await request(file, {method: 'PUT', body: JSON.stringify({message, content: encode(data), sha: current.sha, branch: 'main'})});
        return data;
      } catch (error) {
        if (error.status !== 409 || attempt) throw error;
      }
    }
  }

  return {token, setToken, read, save};
})();
