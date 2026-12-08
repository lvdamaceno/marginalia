'use strict';

// A lista de capas acompanha a coleção, inclusive quando um fork muda os livros.
importScripts('./livros.js');

const SCOPE = self.registration.scope;
const PREFIX = 'marginalia:' + SCOPE + ':';
const CACHE = PREFIX + 'v24';
const SHELL = [
  './', 'index.html', 'calculadora.html', 'personalizar.html', 'dashboard.html', 'diario.html', 'habito.html', 'habito.js', 'habito.json', 'lembrete.json', 'mapa.html', 'linha-do-tempo.html', 'personalizar.js', 'dados.js', 'github.js', 'jornada.js', 'tema.js', 'menu.js', 'etapas.json', 'diario.json', 'metas.json', 'estilo.css', 'app.js', 'livros.js', 'progresso.json',
  'manifest.webmanifest', 'pwa.js', 'favicon.ico', 'favicon-32.png', 'icons/logo.svg', 'icons/damacenotech-icone-roxo.webp', 'icons/icon-192.png', 'icons/icon-512.png',
  'icons/maskable-512.png', 'icons/apple-touch-icon.png'
];

const localURL = path => {
  try {
    const url = new URL(path, SCOPE);
    return url.href.startsWith(SCOPE) ? url.href : null;
  } catch { return null; }
};

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // A instalação só é concluída quando os arquivos essenciais estiverem disponíveis.
    await cache.addAll(SHELL.map(path => new Request(localURL(path), {cache: 'reload'})));
    // Capas opcionais: uma imagem ausente não deve impedir a instalação.
    const covers = [...new Set(BOOKS.map(book => book.cover).filter(Boolean).map(localURL).filter(Boolean))];
    for (let i = 0; i < covers.length; i += 8) {
      await Promise.allSettled(covers.slice(i, i + 8).map(url => cache.add(new Request(url, {cache: 'reload'}))));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function freshOrCached(request, cacheMode = 'no-cache') {
  const cache = await caches.open(CACHE);
  try {
    // Prioriza o catálogo e o progresso mais recentes quando houver conexão.
    const response = await fetch(request, {cache: cacheMode});
    if (response.ok && (request.destination !== 'image' || (response.headers.get('content-type') || '').startsWith('image/'))) {
      try { await cache.put(request, response.clone()); } catch { /* cache cheio ou indisponível */ }
      return response;
    }
    return (await cache.match(request)) || response;
  } catch {
    const saved = await cache.match(request);
    if (saved) return saved;
    if (request.mode === 'navigate') {
      const home = await cache.match(localURL('index.html'));
      if (home) return home;
    }
    return new Response('Recurso indisponível offline.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;
  if (request.destination === 'image') {
    // Mostra a capa local imediatamente e atualiza em segundo plano.
    // As imagens usam também o cache HTTP normal para evitar baixar tudo a cada filtro.
    const refresh = freshOrCached(request, 'default');
    event.waitUntil(refresh.then(() => undefined).catch(() => undefined));
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request)) || refresh;
    })());
    return;
  }
  event.respondWith(freshOrCached(request));
});

self.addEventListener('push', event => {
  let data = {};
  try { data = event.data?.json() ?? {}; } catch { /* usa o texto padrão */ }
  event.waitUntil(self.registration.showNotification(data.title || 'Você leu hoje?', {
    body: data.body || 'Toque para marcar o dia.', icon: 'icons/icon-192.png', tag: 'lembrete-leitura'
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(localURL('habito.html')));
});
