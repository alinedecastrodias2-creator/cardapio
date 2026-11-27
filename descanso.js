(() => {
  "use strict";

  const D = window.CARDAPIO;
  const C = D.descanso;
  const App = window.CardapioApp;
  if (!C || !C.ativo) return;

  const esc = App.esc;
  const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  const el = {
    tela: document.getElementById("descanso"),
    slides: document.getElementById("descansoSlides"),
    pontos: document.getElementById("descansoPontos"),
    chamada: document.getElementById("descansoChamada"),
  };
  const nomeCategoria = Object.fromEntries(D.categorias.map((c) => [c.id, c.nome]));
  const porId = (id) => D.procedimentos.find((p) => p.id === id);

  // ---------- quais slides aparecem ----------
  function escolherProcedimentos() {
    let lista = (C.destaques || []).map(porId).filter(Boolean);
    if (!lista.length) lista = D.procedimentos.filter((p) => p.destaque);
    if (lista.length < 3) {
      // completa priorizando quem tem foto, uma de cada categoria
      const resto = D.procedimentos
        .filter((p) => !lista.includes(p))
        .sort((a, b) => (b.foto ? 1 : 0) - (a.foto ? 1 : 0));
      const usadas = new Set(lista.map((p) => p.categoria));
      for (const p of resto) {
        if (lista.length >= 5) break;
        if (!usadas.has(p.categoria)) { lista.push(p); usadas.add(p.categoria); }
      }
      for (const p of resto) {
        if (lista.length >= 5) break;
        if (!lista.includes(p)) lista.push(p);
      }
    }
    return lista;
  }

  function slideProcedimento(p) {
    const rotulo = p.destaque ? "Mais procurado" : nomeCategoria[p.categoria] || "";
    return `
      <div class="slide">
        <div class="slide-midia">${App.midia(p)}</div>
        <div class="slide-texto">
          <p class="slide-rotulo">${esc(rotulo)}</p>
          <h2 class="slide-nome">${esc(p.nome)}</h2>
          <p class="slide-resumo">${esc(p.resumo)}</p>
          <p class="slide-preco">${App.formatarPreco(p)}</p>
        </div>
      </div>`;
  }

  function slidePromocao(pr) {
    const base = pr.procedimento && porId(pr.procedimento);
    const visual = base || { id: "promocao", nome: pr.titulo, categoria: D.categorias[0]?.id, foto: null };
    return `
      <div class="slide promo">
        <div class="slide-midia">${App.midia(visual)}</div>
        <div class="slide-texto">
          <p class="slide-rotulo">${esc(pr.titulo)}</p>
          <h2 class="slide-nome">${esc(pr.texto || "")}</h2>
        </div>
      </div>`;
  }

  const htmlSlides = [];
  if (C.promocao && C.promocao.titulo) htmlSlides.push(slidePromocao(C.promocao));
  escolherProcedimentos().forEach((p) => htmlSlides.push(slideProcedimento(p)));
  if (!htmlSlides.length) return;

  el.slides.innerHTML = htmlSlides.join("");
  el.pontos.innerHTML = htmlSlides.map(() => "<span></span>").join("");
  el.chamada.textContent = C.chamada || "Deslize para cima para conhecer mais";
  el.tela.tabIndex = -1;
  const slides = [...el.slides.children];
  const pontos = [...el.pontos.children];
  const duracao = Math.max(3, C.trocarACadaSegundos || 7) * 1000;
  el.tela.style.setProperty("--duracao", `${duracao}ms`);

  // ---------- passagem dos slides ----------
  let indice = -1;
  let timer = null;

  function irPara(i) {
    slides.forEach((s, j) => {
      s.classList.toggle("ativo", j === i);
      s.setAttribute("aria-hidden", String(j !== i));
    });
    pontos.forEach((p, j) => p.classList.toggle("ativo", j === i));
    indice = i;
  }
  function avancar() { irPara((indice + 1) % slides.length); }
  function rodar() {
    clearInterval(timer);
    if (slides.length > 1) timer = setInterval(avancar, duracao);
  }
  function parar() { clearInterval(timer); timer = null; }

  // ---------- mostrar e esconder ----------
  let escondendo = null;
  let saindo = false;
  const aberto = () => !el.tela.hidden && el.tela.classList.contains("aberto") && !saindo;

  function mostrar() {
    if (aberto()) return;
    clearTimeout(escondendo);
    el.tela.hidden = false;
    el.tela.offsetWidth;
    el.tela.classList.add("aberto");
    document.body.classList.add("descanso-aberto");
    irPara(0);
    rodar();
    el.tela.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent("descanso:mostrou"));
  }

  function limpar() {
    el.tela.hidden = true;
    el.tela.classList.remove("aberto", "subindo");
    el.tela.style.transform = "";
    slides.forEach((s) => s.classList.remove("ativo"));
    saindo = false;
  }

  // modo "cima": a tela continua subindo até sair; sem modo: some aos poucos
  function esconder(modo) {
    if (!aberto()) return;
    parar();
    document.body.classList.remove("descanso-aberto");
    document.dispatchEvent(new CustomEvent("uso:descanso-saiu"));
    if (modo === "cima" && !reduzMovimento.matches) {
      saindo = true;
      el.tela.classList.add("subindo");
      el.tela.style.transform = "translateY(-100%)";
      escondendo = setTimeout(limpar, 460);
      return;
    }
    el.tela.classList.remove("aberto");
    el.tela.style.transform = "";
    escondendo = setTimeout(limpar, 320);
  }

  // Deslizar para cima: a tela acompanha o dedo e sobe se o gesto for
  // longo ou rápido o bastante. Um toque simples também abre o cardápio.
  (() => {
    let g = null;
    el.tela.addEventListener("pointerdown", (e) => {
      if (!aberto() || g) return; // ignora um segundo dedo
      g = { y: e.clientY, t: performance.now(), id: e.pointerId, d: 0, moveu: false };
      try { el.tela.setPointerCapture(e.pointerId); } catch { /* ok */ }
    });
    el.tela.addEventListener("pointermove", (e) => {
      if (!g || e.pointerId !== g.id) return;
      let d = e.clientY - g.y;
      if (!g.moveu && Math.abs(d) < 8) return;
      g.moveu = true;
      el.tela.classList.add("arrastando");
      if (d > 0) d = Math.pow(d, 0.6); // resistência ao puxar para baixo
      g.d = d;
      el.tela.style.transform = "translateY(" + d + "px)";
    });
    function soltar(e, cancelado) {
      if (!g || e.pointerId !== g.id) return;
      const { d, t, moveu } = g;
      g = null;
      el.tela.classList.remove("arrastando");
      if (cancelado) { el.tela.style.transform = ""; return; }
      if (!moveu) { esconder(); return; }
      // sobe se passou de 20% da tela, ou se foi um deslize rápido (não um arrasto curto e lento)
      const velocidade = -d / (performance.now() - t);
      if (-d > innerHeight * 0.2 || (velocidade > 0.5 && -d > 50)) esconder("cima");
      else el.tela.style.transform = ""; // volta para o lugar
    }
    el.tela.addEventListener("pointerup", (e) => soltar(e, false));
    el.tela.addEventListener("pointercancel", (e) => soltar(e, true));
  })();
  addEventListener("keydown", (e) => {
    if (aberto() && e.key !== "Tab") esconder(e.key === "ArrowUp" ? "cima" : undefined);
  });

  document.addEventListener("cardapio:reiniciar", mostrar);
  document.addEventListener("visibilitychange", () => {
    if (!aberto()) return;
    document.hidden ? parar() : rodar();
  });
  reduzMovimento.addEventListener?.("change", () => aberto() && rodar());

  window.CardapioDescanso = { mostrar, esconder, aberto };
  if (C.abrirAoIniciar) mostrar();
})();
