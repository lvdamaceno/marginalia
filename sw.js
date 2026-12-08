'use strict';

// A lista de capas acompanha a coleção, inclusive quando um fork muda os livros.
importScripts('./livros.js');

const SCOPE = self.registration.scope;
const PREFIX = 'biblioteca:' + SCOPE + ':';
const CACHE = PREFIX + 'v1';
const SHELL = [
  './', 'index.html', 'estilo.css', 'app.js', 'livros.js', 'progresso.json',
  'manifest.webmanifest', 'pwa.js', 'icons/icon-192.png', 'icons/icon-512.png',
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
    await Promise.allSettled(covers.map(url => cache.add(new Request(url, {cache: 'reload'}))));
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

async function freshOrCached(request) {
  const cache = await caches.open(CACHE);
  try {
    // Prioriza o catálogo e o progresso mais recentes quando houver conexão.
    const response = await fetch(request, {cache: 'no-cache'});
    if (response.ok) {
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
  event.respondWith(freshOrCached(request));
});
