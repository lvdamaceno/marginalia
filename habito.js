'use strict';
// Hábito diário: habito.json no repositório é a fonte de verdade (true = li, false = não li).
const DAY = 86400000;
const addDays = (iso, n) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
const weekdayOf = iso => new Date(iso).getUTCDay();
const todayIn = zone => new Intl.DateTimeFormat('en-CA', {timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
const percent = (part, total) => total ? Math.round(part * 100 / total) : 0;

function habitStats(dias, today) {
  const marked = Object.keys(dias).filter(d => d <= today).sort();
  const result = {current: 0, best: 0, months: [], weekdays: Array.from({length: 7}, () => ({read: 0, total: 0})), read: 0, total: 0};
  if (!marked.length) return result;
  // Hoje sem registro ainda não conta como falha.
  const end = today in dias ? today : addDays(today, -1);
  const months = new Map();
  let run = 0;
  for (let day = marked[0]; day <= end; day = addDays(day, 1)) {
    const value = dias[day];
    run = value === true ? run + 1 : 0;
    result.best = Math.max(result.best, run);
    const key = day.slice(0, 7);
    if (!months.has(key)) months.set(key, {key, read: 0, missed: 0, blank: 0});
    const month = months.get(key), weekday = result.weekdays[weekdayOf(day)];
    month[value === true ? 'read' : value === false ? 'missed' : 'blank']++;
    weekday.total++;
    result.total++;
    if (value === true) { weekday.read++; result.read++; }
  }
  result.current = run;
  result.months = [...months.values()].reverse();
  return result;
}

(() => {
  if (!document.getElementById('heatmap')) return;
  const $ = id => document.getElementById(id);
  const TOKEN_KEY = 'biblioteca-habito-token';
  // Em um fork, o repositório é deduzido do endereço do GitHub Pages.
  const owner = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : 'lvdamaceno';
  const repo = (location.hostname.endsWith('.github.io') && location.pathname.split('/')[1]) || 'biblioteca-jornada-intelectual';
  const API = `https://api.github.com/repos/${owner}/${repo}/contents/`;
  const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  let dias = {}, config = {ativo: true, hora: 20, fuso: 'America/Sao_Paulo', chavePublica: ''};

  const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; } };
  const say = (id, text) => { $(id).textContent = text; };
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const br = iso => iso.split('-').reverse().join('/');
  const label = value => value === true ? 'li' : value === false ? 'não li' : 'sem registro';

  async function github(file, options = {}) {
    const response = await fetch(API + file, {...options, cache: 'no-store', headers: {Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + getToken()}});
    if (!response.ok) {
      const error = Error(response.status === 401 ? 'Token inválido ou expirado.' : response.status === 403 || response.status === 404 ? 'O token não tem acesso de escrita (Contents) a este repositório.' : 'O GitHub respondeu ' + response.status + '.');
      error.status = response.status;
      throw error;
    }
    return response.json();
  }
  const decode = content => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(content.replace(/\n/g, '')), c => c.charCodeAt(0))));
  const encode = data => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data, null, 2) + '\n')));

  async function load(file) {
    // Com token, lê direto do GitHub: o Pages leva alguns minutos para republicar.
    if (getToken()) {
      try { return decode((await github(file + '?ref=main')).content); } catch (error) { say('data-warning', 'Exibindo a versão publicada. ' + error.message); }
    }
    const response = await fetch(file, {cache: 'no-store'});
    if (!response.ok) throw Error('HTTP ' + response.status);
    return response.json();
  }

  async function save(file, change, message) {
    for (let attempt = 0; ; attempt++) {
      const current = await github(file + '?ref=main');
      const data = decode(current.content);
      change(data);
      try {
        await github(file, {method: 'PUT', body: JSON.stringify({message, content: encode(data), sha: current.sha, branch: 'main'})});
        return data;
      } catch (error) {
        if (error.status !== 409 || attempt) throw error;
      }
    }
  }

  async function mark(value) {
    const date = $('mark-date').value;
    if (!date || date > todayIn(config.fuso)) return say('mark-status', 'Escolha uma data até hoje.');
    if (!getToken()) {
      $('token-panel').open = true;
      return say('mark-status', 'Configure o token abaixo para gravar no GitHub.');
    }
    const buttons = document.querySelectorAll('[data-mark]');
    buttons.forEach(b => { b.disabled = true; });
    say('mark-status', 'Salvando…');
    try {
      const data = await save('habito.json', data => {
        if (value === null) delete data.dias[date];
        else data.dias[date] = value;
        data.dias = Object.fromEntries(Object.entries(data.dias).sort());
      }, `Hábito ${date}: ${label(value)}`);
      dias = data.dias;
      render();
      say('mark-status', `Salvo: ${br(date)} — ${label(value)}.`);
    } catch (error) {
      say('mark-status', 'Não foi possível salvar. ' + error.message);
    } finally {
      buttons.forEach(b => { b.disabled = false; });
    }
  }

  function renderHeatmap() {
    const today = todayIn(config.fuso), year = $('heatmap-year').value;
    const first = year === 'recent' ? addDays(today, -364) : year + '-01-01';
    const last = year === 'recent' ? today : year + '-12-31';
    const nodes = [], offset = weekdayOf(first);
    // Linha 1: meses; linhas 2 a 8: domingo a sábado.
    const place = (node, row, column) => { node.style.gridRow = row; node.style.gridColumn = column; nodes.push(node); };
    let read = 0, index = offset, labelColumn = -3;
    for (let day = first; day <= last; day = addDays(day, 1)) {
      const value = dias[day];
      const square = el('button', null, 'heat ' + (value === true ? 'heat-read' : value === false ? 'heat-missed' : 'heat-blank'));
      square.type = 'button';
      square.tabIndex = -1;
      square.title = `${br(day)}: ${label(value)}`;
      square.setAttribute('aria-label', square.title);
      if (day === today) square.className += ' heat-today';
      if (day > today) square.disabled = true;
      if (value === true) read++;
      square.addEventListener('click', () => {
        $('mark-date').value = day;
        say('mark-status', square.title);
      });
      const column = Math.floor(index / 7) + 1;
      if ((day === first || day.endsWith('-01')) && column - labelColumn >= 3) {
        labelColumn = column;
        place(el('span', new Intl.DateTimeFormat('pt-BR', {month: 'short', timeZone: 'UTC'}).format(new Date(day)).replace('.', ''), 'heat-month'), 1, column);
      }
      place(square, index++ % 7 + 2, column);
    }
    $('heatmap').replaceChildren(...nodes);
    say('heatmap-total', `${read} ${read === 1 ? 'dia lido' : 'dias lidos'} no período`);
    $('heatmap-scroll').scrollLeft = year === 'recent' ? $('heatmap-scroll').scrollWidth : 0;
  }

  function render() {
    const today = todayIn(config.fuso), stats = habitStats(dias, today);
    const metrics = [
      ['Sequência atual', stats.current + (stats.current === 1 ? ' dia' : ' dias')],
      ['Maior sequência', stats.best + (stats.best === 1 ? ' dia' : ' dias')],
      ['Aproveitamento', percent(stats.read, stats.total) + '%'],
      ['Neste mês', String(Object.keys(dias).filter(d => d.startsWith(today.slice(0, 7)) && dias[d]).length)],
      ['Neste ano', String(Object.keys(dias).filter(d => d.startsWith(today.slice(0, 4)) && dias[d]).length)],
      ['Hoje', label(dias[today])]
    ];
    $('habit-metrics').replaceChildren(...metrics.map(([name, value]) => {
      const card = el('div', null, 'metric');
      card.append(el('strong', value), el('span', name));
      return card;
    }));
    const row = (cells, tag) => {
      const tr = el('tr');
      tr.append(...cells.map(text => el(tag, text)));
      return tr;
    };
    const monthName = key => new Intl.DateTimeFormat('pt-BR', {month: 'short', year: 'numeric', timeZone: 'UTC'}).format(new Date(key + '-01'));
    $('month-report').replaceChildren(row(['Mês', 'Li', 'Não li', 'Sem registro', '%'], 'th'), ...stats.months.map(m => row([monthName(m.key), m.read, m.missed, m.blank, percent(m.read, m.read + m.missed + m.blank) + '%'], 'td')));
    $('weekday-report').replaceChildren(row(['Dia', 'Li', '%'], 'th'), ...stats.weekdays.map((w, i) => row([WEEKDAYS[i], w.read, percent(w.read, w.total) + '%'], 'td')));
    renderHeatmap();
  }

  const fromBase64 = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - text.length % 4) % 4)), c => c.charCodeAt(0));

  async function enableReminder() {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) throw Error('Este navegador não aceita push. No iPhone, instale o app na tela de início e abra por lá.');
      if (!config.chavePublica) throw Error('Falta a chave pública em lembrete.json. Siga a configuração inicial abaixo.');
      if (await Notification.requestPermission() !== 'granted') throw Error('Permissão de notificação negada.');
      const registration = await navigator.serviceWorker.ready;
      const key = fromBase64(config.chavePublica);
      let subscription = await registration.pushManager.getSubscription();
      // Inscrição feita com uma chave antiga não funciona: refaz.
      if (subscription && String(new Uint8Array(subscription.options.applicationServerKey)) !== String(key)) {
        await subscription.unsubscribe();
        subscription = null;
      }
      subscription ??= await registration.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: key});
      $('subscription').value = JSON.stringify(subscription);
      $('subscription-box').hidden = false;
      say('reminder-status', 'Aparelho inscrito. Salve o texto abaixo no secret PUSH_SUBSCRIPTION.');
    } catch (error) {
      say('reminder-status', error.message);
    }
  }

  async function saveReminder() {
    if (!getToken()) {
      $('token-panel').open = true;
      return say('reminder-status', 'Configure o token abaixo para gravar no GitHub.');
    }
    const hora = Number($('reminder-hour').value), ativo = $('reminder-active').checked;
    say('reminder-status', 'Salvando…');
    try {
      config = await save('lembrete.json', data => Object.assign(data, {hora, ativo}), `Lembrete: ${ativo ? hora + 'h' : 'desativado'}`);
      say('reminder-status', ativo ? `Lembrete diário às ${hora}h.` : 'Lembrete desativado.');
    } catch (error) {
      say('reminder-status', 'Não foi possível salvar. ' + error.message);
    }
  }

  async function reload() {
    say('data-warning', '');
    const [habit, reminder] = await Promise.allSettled(['habito.json', 'lembrete.json'].map(load));
    if (reminder.status === 'fulfilled') config = reminder.value;
    if (habit.status === 'fulfilled' && habit.value?.dias) dias = habit.value.dias;
    else say('data-warning', 'Registros indisponíveis. Confira habito.json.');
    const today = todayIn(config.fuso);
    $('mark-date').max = today;
    $('mark-date').value = today;
    $('reminder-hour').value = String(config.hora);
    $('reminder-active').checked = config.ativo;
    const years = [...new Set(Object.keys(dias).map(d => d.slice(0, 4)))].sort().reverse();
    $('heatmap-year').replaceChildren(...[['recent', 'Últimos 12 meses'], ...years.map(y => [y, y])].map(([value, text]) => {
      const option = el('option', text);
      option.value = value;
      return option;
    }));
    say('token-state', getToken() ? 'Token salvo neste aparelho.' : 'Nenhum token neste aparelho.');
    render();
  }

  $('reminder-hour').replaceChildren(...Array.from({length: 24}, (_, h) => {
    const option = el('option', String(h).padStart(2, '0') + ':00');
    option.value = String(h);
    return option;
  }));
  $('mark-yes').addEventListener('click', () => mark(true));
  $('mark-no').addEventListener('click', () => mark(false));
  $('mark-clear').addEventListener('click', () => mark(null));
  $('heatmap-year').addEventListener('change', renderHeatmap);
  $('reminder-enable').addEventListener('click', enableReminder);
  $('reminder-save').addEventListener('click', saveReminder);
  $('subscription-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('subscription').value); say('reminder-status', 'Copiado.'); } catch { $('subscription').select(); }
  });
  $('token-save').addEventListener('click', () => {
    const token = $('token').value.trim();
    if (!token) return;
    try { localStorage.setItem(TOKEN_KEY, token); } catch { return say('token-state', 'O navegador bloqueou o armazenamento.'); }
    $('token').value = '';
    reload();
  });
  $('token-remove').addEventListener('click', () => {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* indisponível */ }
    reload();
  });
  reload();
})();
