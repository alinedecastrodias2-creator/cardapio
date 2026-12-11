/* Funcionamento offline.
   Sempre que mudar dados.js, fotos ou o visual, aumente a VERSAO
   para os tablets baixarem tudo de novo. Novas fotos também entram
   na lista ARQUIVOS (ou são guardadas na primeira vez que aparecem). */
const VERSAO = 13;
const CACHE = `cardapio-v${VERSAO}`;
const CACHE_FONTES = "cardapio-fontes";

const ARQUIVOS = [
  "./",
  "index.html",
  "estilo.css",
  "app.js",
  "questionario.js",
  "questionario.css",
  "descanso.js",
  "descanso.css",
  "equipe.js",
  "equipe.css",
  "dados.js",
  "manifest.webmanifest",
  "logos/monograma-vinho.svg",
  "logos/nome-vinho.svg",
  "logos/completa-creme.svg",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/icone-maskable-512.png",
  "icones/apple-touch-icon.png",
  "fotos/botox-testa.jpg",
  "fotos/botox-entre-sobrancelhas.jpg",
  "fotos/botox-olhos.jpg",
  "fotos/harmonizacao-glutea.jpg",
  "fotos/spa-capilar.jpg",
  "fotos/laser-co2.jpg",
  "fotos/peim.jpg",
  "fotos/peeling-1.jpg",
  "fotos/peeling-2.jpg",
  "fotos/peeling-3.jpg",
  "fotos/velaryan-1.jpg",
  "fotos/velaryan-2.jpg",
  "fotos/emsculpt.png",
];

self.addEventListener("install", (e) => {
  // cache: "reload" garante que a versão nova venha do servidor, e não de
  // uma cópia antiga guardada pelo navegador
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE && n !== CACHE_FONTES).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Fontes do Google: guarda na primeira visita online
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.open(CACHE_FONTES).then(async (c) => {
        const salvo = await c.match(req);
        if (salvo) return salvo;
        try {
          const resp = await fetch(req);
          c.put(req, resp.clone());
          return resp;
        } catch {
          return new Response("", { status: 503 });
        }
      })
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // Arquivos do app: usa o cache primeiro; o que faltar é baixado e guardado
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const salvo = await c.match(req, { ignoreSearch: true });
      if (salvo) return salvo;
      try {
        const resp = await fetch(req);
        if (resp.ok) c.put(req, resp.clone());
        return resp;
      } catch {
        if (req.mode === "navigate") return c.match("index.html");
        return new Response("", { status: 504 });
      }
    })
  );
});
