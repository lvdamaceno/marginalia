// Usado pelo workflow: "checar" decide se há lembrete; "enviar" dispara o Web Push.
const fs = require('node:fs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function decide(config, habit, now, manual = false) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: config.fuso, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'}).formatToParts(now).map(p => [p.type, p.value]));
  const data = `${parts.year}-${parts.month}-${parts.day}`;
  // ">=" tolera os atrasos do agendamento do GitHub Actions.
  const enviar = manual || (config.ativo && Number(parts.hour) >= config.hora && !(data in habit.dias));
  return {data, enviar};
}

async function send() {
  const {VAPID_PRIVATE_KEY: key, PUSH_SUBSCRIPTION: raw} = process.env;
  const {chavePublica} = read('lembrete.json');
  if (!key || !raw || !chavePublica) {
    console.log('::warning::Lembrete não configurado (VAPID_PRIVATE_KEY, PUSH_SUBSCRIPTION ou chavePublica).');
    // Falha só no teste manual, para não gerar e-mail de erro todo dia.
    if (process.env.GITHUB_EVENT_NAME === 'workflow_dispatch') process.exitCode = 1;
    return;
  }
  const webpush = require('web-push');
  webpush.setVapidDetails('https://github.com/' + (process.env.GITHUB_REPOSITORY || ''), chavePublica, key);
  let subscriptions;
  try { subscriptions = [JSON.parse(raw)].flat(); } catch { throw Error('PUSH_SUBSCRIPTION não é um JSON válido.'); }
  const payload = JSON.stringify({title: 'Você leu hoje?', body: 'Toque para marcar o dia.'});
  const results = await Promise.allSettled(subscriptions.map(s => webpush.sendNotification(s, payload, {TTL: 14400})));
  for (const [i, result] of results.entries()) {
    // Não registra o endpoint: os logs do repositório são públicos.
    if (result.status === 'rejected') console.log(`::error::Aparelho ${i + 1}: falha ${result.reason.statusCode || ''}. Se for 404 ou 410, refaça a inscrição.`);
  }
  if (results.every(r => r.status === 'rejected')) process.exitCode = 1;
}

if (require.main === module) {
  if (process.argv[2] === 'enviar') send().catch(error => { console.error(error.message); process.exitCode = 1; });
  else {
    const {data, enviar} = decide(read('lembrete.json'), read('habito.json'), new Date(), process.env.MANUAL === 'true');
    console.log(`data=${data}\nenviar=${enviar}`);
  }
}
module.exports = {decide};
