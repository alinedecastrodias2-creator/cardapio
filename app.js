(() => {
  "use strict";

  const D = window.CARDAPIO;
  const $ = (id) => document.getElementById(id);
  const el = {
    app: $("app"), marca: $("marca"), frase: $("frase"),
    abas: $("abas"), abasAtiva: $("abasAtiva"),
    gradeArea: $("gradeArea"), grade: $("grade"),
    fundo: $("fundo"), painel: $("painel"), conteudo: $("painelConteudo"), fechar: $("fechar"),
  };
  const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  const modoFolha = matchMedia("(max-width: 900px) and (orientation: portrait), (max-width: 700px)");

  // Tons de vinho por categoria (matiz HSL) para o visual sem foto
  const TONS = [334, 340, 328, 345, 331, 337]; // variações do vinho #7E1140
  const tomCategoria = {};
  D.categorias.forEach((c, i) => (tomCategoria[c.id] = TONS[i % TONS.length]));
  const nomeCategoria = Object.fromEntries(D.categorias.map((c) => [c.id, c.nome]));

  let abaAtual = 0;
  let cardOrigem = null;

  // ---------- utilidades ----------
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function formatarPreco(p) {
    if (p.precoTexto) return `<span class="preco texto">${esc(p.precoTexto)}</span>`;
    if (p.preco == null) return `<span class="preco texto">Consulte</span>`;
    const centavos = p.preco % 1 !== 0;
    const valor = p.preco.toLocaleString("pt-BR", {
      style: "currency", currency: "BRL",
      minimumFractionDigits: centavos ? 2 : 0, maximumFractionDigits: 2,
    });
    return `<span class="preco">${p.aPartirDe ? "<small>a partir de</small>" : ""}${valor}</span>`;
  }

  function hash(t) {
    let h = 0;
    for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0;
    return Math.abs(h);
  }

  function monograma(p) {
    const palavra = p.nome.split(/\s+/)[0];
    const h = tomCategoria[p.categoria] + ((hash(p.id) % 17) - 8);
    return `<div class="monograma" style="--h:${h}" aria-hidden="true"><span>${esc(palavra)}</span></div>`;
  }

  // Antes e depois lado a lado, a partir de uma foto que já vem montada:
  // "empilhada" = antes e depois um em cima do outro;
  // "grade" = quatro fotos (2 x 2); usa a fileira de cima, antes à esquerda.
  function comparacao(p) {
    const c = p.fotoCard;
    const grade = c.formato === "grade";
    const r = grade ? 0.565 : 1.129; // proporção de cada pedaço da foto
    const tamanho = grade ? "200% 200%" : "100% 200%";
    let [antes, depois] = grade ? ["0% 0%", "100% 0%"] : ["0% 0%", "0% 100%"];
    if (c.antes === "baixo" || c.antes === "direita") [antes, depois] = [depois, antes];
    const lado = (posicao, rotulo) => `
      <div class="comp-lado">
        <div class="comp-celula" style="background-image:url('${esc(c.src)}');background-size:${tamanho};background-position:${posicao}"></div>
        <span class="comp-rotulo">${rotulo}</span>
      </div>`;
    return `<div class="comparacao" style="--r:${r}" role="img" aria-label="Antes e depois de ${esc(p.nome)}">${lado(antes, "Antes")}${lado(depois, "Depois")}</div>`;
  }

  function midia(p) {
    if (p.fotoCard && p.fotoCard.src) return comparacao(p);
    if (!p.foto) return monograma(p);
    return `<img${p.fotoInteira ? ' class="inteira"' : ""} src="${esc(p.foto)}" alt="" loading="lazy" decoding="async" data-id="${esc(p.id)}">`;
  }

  // Foto que não carrega vira o visual alternativo
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG" || !img.dataset.id) return;
    const p = D.procedimentos.find((x) => x.id === img.dataset.id);
    if (p) img.outerHTML = monograma(p);
  }, true);

  // ---------- topo ----------
  el.frase.textContent = D.clinica.frase;
  document.title = `${D.clinica.nome} · Procedimentos`;

  // ---------- abas ----------
  const porCategoria = (id) => D.procedimentos.filter((p) => p.categoria === id);

  function botaoAba(c, i, real) {
    const n = porCategoria(c.id).length;
    return `<button class="aba" type="button" ${real ? `role="tab" id="aba-${i}" aria-controls="grade" data-i="${i}"` : 'tabindex="-1"'}>${esc(c.nome)}<span class="contagem">${n}</span></button>`;
  }
  el.abas.innerHTML = D.categorias.map((c, i) => botaoAba(c, i, true)).join("");
  el.abasAtiva.innerHTML = D.categorias.map((c, i) => botaoAba(c, i, false)).join("");

  function posicionarIndicador() {
    const b = el.abas.children[abaAtual];
    if (!b) return;
    const largura = el.abas.offsetWidth;
    const esq = b.offsetLeft - el.abas.offsetLeft;
    const dir = largura - (esq + b.offsetWidth);
    el.abasAtiva.style.clipPath = `inset(0 ${dir}px 0 ${esq}px round 999px)`;
  }

  el.abas.addEventListener("click", (e) => {
    const b = e.target.closest(".aba");
    if (b) irParaAba(+b.dataset.i);
  });
  el.abas.addEventListener("keydown", (e) => {
    const n = D.categorias.length;
    let alvo = null;
    if (e.key === "ArrowRight") alvo = (abaAtual + 1) % n;
    if (e.key === "ArrowLeft") alvo = (abaAtual - 1 + n) % n;
    if (alvo == null) return;
    e.preventDefault();
    irParaAba(alvo, { instantaneo: true });
    el.abas.children[alvo].focus();
  });

  function irParaAba(i, { instantaneo = false } = {}) {
    if (i === abaAtual && el.grade.children.length) return;
    const dir = i > abaAtual ? 1 : -1;
    abaAtual = i;
    [...el.abas.children].forEach((b, j) => {
      b.setAttribute("aria-selected", j === i ? "true" : "false");
      b.tabIndex = j === i ? 0 : -1;
    });
    el.grade.setAttribute("aria-labelledby", `aba-${i}`);
    posicionarIndicador();
    el.abas.children[i].scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduzMovimento.matches ? "auto" : "smooth" });

    if (instantaneo || reduzMovimento.matches || !el.grade.children.length) {
      renderGrade();
      return;
    }
    el.grade.style.setProperty("--dir", dir);
    el.grade.classList.add("saindo");
    setTimeout(() => {
      renderGrade();
      el.grade.classList.remove("saindo");
      el.grade.classList.add("entrando");
      el.grade.offsetWidth; // aplica o estado inicial antes da transição
      el.grade.classList.remove("entrando");
    }, 120);
  }

  // ---------- grade ----------
  function renderGrade() {
    const c = D.categorias[abaAtual];
    const lista = porCategoria(c.id);
    el.gradeArea.scrollTop = 0;
    if (!lista.length) {
      el.grade.innerHTML = `<li class="vazio">Nenhum procedimento nesta categoria ainda.</li>`;
      return;
    }
    el.grade.innerHTML = lista.map((p) => `
      <li>
        <button class="card" type="button" data-id="${esc(p.id)}" aria-label="${esc(p.nome)}, ver detalhes">
          <div class="card-midia">
            ${midia(p)}
            ${p.destaque ? '<span class="selo">Mais procurado</span>' : ""}
          </div>
          <div class="card-corpo">
            <h2 class="card-nome">${esc(p.nome)}</h2>
            <p class="card-resumo">${esc(p.resumo)}</p>
            <div class="card-rodape">
              ${formatarPreco(p)}
              ${p.duracao ? `<span class="duracao">${esc(p.duracao)}</span>` : ""}
            </div>
          </div>
        </button>
      </li>`).join("");
  }

  let bloquearClique = false;
  el.grade.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card || bloquearClique) return;
    abrirDetalhes(card.dataset.id, card);
  });

  // Deslizar para os lados troca de categoria
  (() => {
    let x0 = 0, y0 = 0, t0 = 0, ativo = false;
    el.gradeArea.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      ativo = true; x0 = e.clientX; y0 = e.clientY; t0 = performance.now();
    });
    el.gradeArea.addEventListener("pointerup", (e) => {
      if (!ativo) return;
      ativo = false;
      const dx = e.clientX - x0, dy = e.clientY - y0, dt = performance.now() - t0;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && dt < 700) {
        const n = D.categorias.length;
        const alvo = dx < 0 ? Math.min(abaAtual + 1, n - 1) : Math.max(abaAtual - 1, 0);
        bloquearClique = true;
        setTimeout(() => (bloquearClique = false), 350);
        if (alvo !== abaAtual) irParaAba(alvo);
      }
    });
    el.gradeArea.addEventListener("pointercancel", () => (ativo = false));
  })();

  // ---------- detalhes ----------
  function lista(titulo, itens, classe = "") {
    if (!itens || !itens.length) return "";
    return `<section class="det-secao ${classe}"><h3>${titulo}</h3><ul>${itens.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`;
  }

  // Fotos de antes e depois: aparecem inteiras, uma ao lado da outra,
  // e passam para o lado com o dedo quando são mais de uma
  function galeria(p) {
    const fotos = (p.antesDepois || []).filter(Boolean);
    if (!fotos.length) return "";
    return `
      <section class="det-secao det-galeria">
        <h3>Antes e depois</h3>
        <div class="galeria-trilho${fotos.length > 1 ? " varias" : ""}">
          ${fotos.map((f, i) => `<figure class="galeria-item"><img src="${esc(f)}" alt="Antes e depois de ${esc(p.nome)}, foto ${i + 1} de ${fotos.length}" loading="lazy" decoding="async"></figure>`).join("")}
        </div>
        <p class="galeria-nota">${fotos.length > 1 ? "Deslize para ver mais. " : ""}Os resultados variam de pessoa para pessoa.</p>
      </section>`;
  }

  function renderDetalhes(p) {
    const fatos = [
      p.duracao && `<div><dt>Duração</dt><dd>${esc(p.duracao)}</dd></div>`,
      p.sessoes && `<div><dt>Sessões</dt><dd>${esc(p.sessoes)}</dd></div>`,
    ].filter(Boolean).join("");
    el.conteudo.innerHTML = `
      <div class="det-midia">${midia(p)}</div>
      <div class="det-corpo">
        <p class="det-categoria">${esc(nomeCategoria[p.categoria] || "")}</p>
        <h2 class="det-nome" id="painelTitulo">${esc(p.nome)}</h2>
        <p class="det-resumo">${esc(p.resumo)}</p>
        <div class="det-preco">
          ${formatarPreco(p)}
          ${fatos ? `<dl class="det-fatos">${fatos}</dl>` : ""}
        </div>
        ${p.descricao ? `<p class="det-texto">${esc(p.descricao)}</p>` : ""}
        ${lista("Benefícios", p.beneficios)}
        ${galeria(p)}
        ${lista("Cuidados depois", p.cuidados, "cuidados")}
        <p class="det-nota">Valores e número de sessões podem variar após avaliação.${D.clinica.whatsapp ? ` WhatsApp: ${esc(D.clinica.whatsapp)}` : ""}</p>
      </div>`;
    el.conteudo.scrollTop = 0;
  }

  const detalhesAbertos = () => !el.painel.hidden && el.painel.classList.contains("aberto");

  // O que fica atrás de uma camada aberta não recebe toque nem foco
  function atualizarInert() {
    const det = detalhesAbertos();
    el.app.inert = det || document.body.classList.contains("quiz-aberto");
    const quiz = document.getElementById("quiz");
    if (quiz) quiz.inert = det;
  }

  let fechando = null;
  function abrirDetalhes(id, origem) {
    const p = D.procedimentos.find((x) => x.id === id);
    if (!p) return;
    clearTimeout(fechando);
    cardOrigem = origem || null;
    const veioDoQuestionario = !!(origem && origem.classList.contains("resultado-card"));
    document.dispatchEvent(new CustomEvent("uso:detalhe", { detail: { id, origem: veioDoQuestionario ? "questionario" : "cardapio" } }));
    renderDetalhes(p);
    el.fundo.hidden = false;
    el.painel.hidden = false;
    el.painel.style.transform = "";
    el.painel.offsetWidth;
    el.fundo.classList.add("aberto");
    el.painel.classList.add("aberto");
    atualizarInert();
    el.fechar.focus({ preventScroll: true });
    if (!history.state || !history.state.detalhes) history.pushState({ detalhes: id }, "");
  }

  function fecharDetalhes({ doHistorico = false } = {}) {
    if (el.painel.hidden || !el.painel.classList.contains("aberto")) return;
    el.painel.classList.remove("aberto", "arrastando");
    el.painel.style.transform = "";
    el.fundo.classList.remove("aberto");
    el.fundo.style.opacity = "";
    atualizarInert();
    if (cardOrigem && document.contains(cardOrigem)) cardOrigem.focus({ preventScroll: true });
    fechando = setTimeout(() => {
      el.painel.hidden = true;
      el.fundo.hidden = true;
    }, 280);
    if (!doHistorico && history.state && history.state.detalhes) { ignorarVoltar = true; history.back(); }
  }

  el.fechar.addEventListener("click", () => fecharDetalhes());
  el.fundo.addEventListener("click", () => fecharDetalhes());
  let ignorarVoltar = false; // o "voltar" que nós mesmos disparamos ao fechar
  addEventListener("popstate", () => {
    if (ignorarVoltar) { ignorarVoltar = false; return; }
    if (detalhesAbertos()) fecharDetalhes({ doHistorico: true });
    else document.dispatchEvent(new CustomEvent("cardapio:voltar"));
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && detalhesAbertos()) { e.preventDefault(); fecharDetalhes(); }
    if (e.key === "Tab" && !el.painel.hidden) {
      // mantém o foco dentro do painel
      const focaveis = [...el.painel.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])")];
      const prim = focaveis[0], ult = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === prim) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); prim.focus(); }
    }
  });

  // Arrastar o painel para fechar (lateral no tablet deitado, para baixo em pé)
  (() => {
    let inicio = null;
    const AMORTECER = (d) => -Math.pow(Math.abs(d), 0.7);

    el.painel.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" || inicio) return; // ignora segundo dedo
      const folha = modoFolha.matches;
      if (folha && !e.target.closest(".det-midia, .painel-pega") && el.conteudo.scrollTop > 0) return;
      if (e.target.closest(".fechar")) return;
      inicio = { x: e.clientX, y: e.clientY, t: performance.now(), folha, eixo: null, id: e.pointerId, d: 0 };
    });

    el.painel.addEventListener("pointermove", (e) => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      if (!inicio.eixo) {
        if (Math.hypot(dx, dy) < 8) return;
        const horizontal = Math.abs(dx) > Math.abs(dy);
        if (inicio.folha ? horizontal : !horizontal) { inicio = null; return; }
        inicio.eixo = inicio.folha ? "y" : "x";
        el.painel.setPointerCapture(e.pointerId);
        el.painel.classList.add("arrastando");
      }
      let d = inicio.eixo === "x" ? dx : dy;
      if (d < 0) d = AMORTECER(d); // resistência ao puxar para o lado errado
      inicio.d = d;
      el.painel.style.transform = inicio.eixo === "x" ? `translateX(${d}px)` : `translateY(${d}px)`;
      const tam = inicio.eixo === "x" ? el.painel.offsetWidth : el.painel.offsetHeight;
      el.fundo.style.opacity = String(Math.max(0, 1 - Math.max(0, d) / tam));
    });

    function soltar(e) {
      if (!inicio || e.pointerId !== inicio.id) return;
      const { d, t, eixo } = inicio;
      inicio = null;
      if (!eixo) return;
      el.painel.classList.remove("arrastando");
      const tam = eixo === "x" ? el.painel.offsetWidth : el.painel.offsetHeight;
      const velocidade = Math.max(0, d) / (performance.now() - t);
      if (d > tam * 0.3 || velocidade > 0.11) {
        fecharDetalhes();
      } else {
        el.painel.style.transform = "";
        el.fundo.style.opacity = "";
      }
    }
    el.painel.addEventListener("pointerup", soltar);
    el.painel.addEventListener("pointercancel", soltar);
  })();

  // ---------- inatividade: volta ao início ----------
  // Celular: quem abre o link no próprio telefone não deve ser interrompido
  // pela volta automática nem travado pelo modo quiosque (isso é só do tablet).
  const celular = Math.min(screen.width, screen.height) < 600;
  document.documentElement.classList.toggle("celular", celular);

  if (D.inatividadeSegundos > 0 && !celular) {
    let timer;
    const reiniciar = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        fecharDetalhes();
        document.dispatchEvent(new CustomEvent("cardapio:reiniciar"));
        irParaAba(0, { instantaneo: true });
        el.gradeArea.scrollTop = 0;
      }, D.inatividadeSegundos * 1000);
    };
    ["pointerdown", "keydown", "wheel"].forEach((ev) => addEventListener(ev, reiniciar, { passive: true }));
    reiniciar();
  }

  // ---------- início ----------
  el.abasAtiva.style.transition = "none";
  irParaAba(0, { instantaneo: true });
  requestAnimationFrame(() => requestAnimationFrame(() => (el.abasAtiva.style.transition = "")));
  // reposiciona quando as fontes carregam ou a tela gira
  document.fonts && document.fonts.ready.then(posicionarIndicador);
  new ResizeObserver(posicionarIndicador).observe(el.abas);

  window.CardapioApp = { abrirDetalhes, fecharDetalhes, midia, formatarPreco, esc, atualizarInert, celular };

  // Atualização: quando sai uma versão nova, ela é baixada e a página
  // recarrega sozinha num momento em que ninguém está lendo (ao abrir,
  // na tela de descanso ou quando o app volta para a frente).
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    const tinhaVersaoAnterior = !!navigator.serviceWorker.controller;
    let recarregou = false;
    const recarregar = () => { if (!recarregou) { recarregou = true; location.reload(); } };
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!tinhaVersaoAnterior) return; // primeira instalação: nada a recarregar
      const descanso = window.CardapioDescanso;
      if (performance.now() < 20000 || document.hidden || (descanso && descanso.aberto())) recarregar();
      else {
        document.addEventListener("descanso:mostrou", recarregar, { once: true });
        document.addEventListener("visibilitychange", () => { if (!document.hidden) recarregar(); }, { once: true });
      }
    });
    addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").then((reg) => {
        reg.update().catch(() => {});
        // o tablet fica aberto o dia todo: procura versão nova a cada 30 min
        setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
      }).catch(() => {});
    });
  }
})();
