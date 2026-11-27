(() => {
  "use strict";

  const D = window.CARDAPIO;
  const Q = D.questionario;
  const App = window.CardapioApp;
  if (!Q || !Q.perguntas || !Q.perguntas[Q.inicio]) {
    document.getElementById("abrirQuiz")?.remove();
    return;
  }

  const $ = (id) => document.getElementById(id);
  const el = {
    abrir: $("abrirQuiz"), quiz: $("quiz"), palco: $("quizPalco"),
    voltar: $("quizVoltar"), fechar: $("quizFechar"), progresso: $("quizProgresso"),
  };
  const esc = App.esc;
  const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  // Estado: pergunta atual, fila de próximas e o caminho já respondido
  let atual = null;
  let fila = [];
  let caminho = []; // [{ id, escolhidas: [índices], filaAntes: [...] }]
  let travado = false;

  // ---------- navegação entre perguntas ----------
  function comecar() {
    document.dispatchEvent(new CustomEvent("uso:questionario-inicio"));
    atual = Q.inicio;
    fila = [];
    caminho = [];
    mostrar(renderPergunta(atual, []), "inicio");
  }

  function jaVisto(id) {
    return id === atual || caminho.some((c) => c.id === id) || fila.includes(id);
  }

  function responder(escolhidas) {
    const q = Q.perguntas[atual];
    caminho.push({ id: atual, escolhidas, filaAntes: fila.slice() });

    const extras = [];
    escolhidas.forEach((i) => (q.opcoes[i].seguir || []).forEach((s) => {
      if (Q.perguntas[s] && !jaVisto(s) && !extras.includes(s)) extras.push(s);
    }));
    fila = [...extras, ...fila];
    if (q.proxima && Q.perguntas[q.proxima] && !jaVisto(q.proxima)) fila.push(q.proxima);

    atual = fila.shift() || null;
    if (atual) mostrar(renderPergunta(atual, []), "frente");
    else mostrar(renderResultado(), "frente");
  }

  function voltar() {
    if (travado) return;
    const anterior = caminho.pop();
    if (!anterior) { fechar(); return; }
    fila = anterior.filaAntes;
    atual = anterior.id;
    mostrar(renderPergunta(atual, anterior.escolhidas), "tras");
  }

  // Estimativa de quantas perguntas ainda faltam (para a barra de progresso)
  function restantes() {
    if (!atual) return 0;
    let n = 1 + fila.length;
    const vistos = new Set([atual, ...fila, ...caminho.map((c) => c.id)]);
    let prox = Q.perguntas[atual].proxima;
    for (const id of fila) prox = Q.perguntas[id].proxima || prox;
    while (prox && Q.perguntas[prox] && !vistos.has(prox)) {
      vistos.add(prox); n++;
      prox = Q.perguntas[prox].proxima;
    }
    return n;
  }

  function atualizarProgresso() {
    const feitas = caminho.length;
    const falta = restantes();
    const p = falta === 0 ? 1 : feitas / (feitas + falta);
    el.progresso.style.transform = `scaleX(${Math.max(0.04, p)})`;
    el.voltar.textContent = caminho.length ? "Voltar" : "Sair";
  }

  // ---------- telas ----------
  function renderPergunta(id, preSelecionadas) {
    const q = Q.perguntas[id];
    const varias = q.tipo === "varias";
    const passo = document.createElement("div");
    passo.className = "quiz-passo";
    passo.innerHTML = `
      <div class="quiz-conteudo">
        <h2 class="quiz-pergunta" id="quizTitulo">${esc(q.titulo)}</h2>
        ${q.ajuda ? `<p class="quiz-ajuda">${esc(q.ajuda)}</p>` : ""}
        <div class="quiz-opcoes" role="${varias ? "group" : "radiogroup"}" aria-labelledby="quizTitulo">
          ${q.opcoes.map((o, i) => `
            <button type="button" class="opcao ${varias ? "varias" : "uma"}" role="${varias ? "checkbox" : "radio"}"
              aria-checked="${preSelecionadas.includes(i)}" data-i="${i}">
              <span class="opcao-marca" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </span>
              <span class="opcao-texto">${esc(o.texto)}${o.detalhe ? `<small>${esc(o.detalhe)}</small>` : ""}</span>
            </button>`).join("")}
        </div>
      </div>
      ${varias ? `<div class="quiz-acoes"><button type="button" class="botao-primario continuar">Continuar</button></div>` : ""}`;

    const botoes = [...passo.querySelectorAll(".opcao")];
    const continuar = passo.querySelector(".continuar");
    const marcadas = () => botoes.filter((b) => b.getAttribute("aria-checked") === "true").map((b) => +b.dataset.i);
    const atualizarContinuar = () => { if (continuar) continuar.disabled = marcadas().length === 0; };
    atualizarContinuar();

    passo.querySelector(".quiz-opcoes").addEventListener("click", (e) => {
      const b = e.target.closest(".opcao");
      if (!b || travado) return;
      const i = +b.dataset.i;
      if (!varias) {
        botoes.forEach((x) => x.setAttribute("aria-checked", String(x === b)));
        travado = true; // mostra a seleção por um instante antes de avançar
        setTimeout(() => { travado = false; responder([i]); }, reduzMovimento.matches ? 60 : 200);
        return;
      }
      const ligar = b.getAttribute("aria-checked") !== "true";
      b.setAttribute("aria-checked", String(ligar));
      if (ligar) {
        // "Nenhuma" desmarca as outras, e qualquer outra desmarca "Nenhuma"
        botoes.forEach((x) => {
          if (x === b) return;
          const sozinha = q.opcoes[+x.dataset.i].sozinha;
          if (q.opcoes[i].sozinha || sozinha) x.setAttribute("aria-checked", "false");
        });
      }
      atualizarContinuar();
    });
    continuar && continuar.addEventListener("click", () => {
      const m = marcadas();
      if (m.length && !travado) responder(m);
    });
    return passo;
  }

  function calcular() {
    const marcas = new Map(); // marca -> { preferencia }
    for (const c of caminho) {
      const q = Q.perguntas[c.id];
      for (const i of c.escolhidas) {
        for (const m of q.opcoes[i].marca || []) {
          const atualM = marcas.get(m);
          marcas.set(m, { preferencia: (atualM ? atualM.preferencia : true) && !!q.preferencia });
        }
      }
    }
    let retirados = 0;
    const lista = [];
    for (const p of D.procedimentos) {
      let pontos = 0, base = 0;
      const motivos = [];
      for (const [m, peso] of Object.entries(p.perfil || {})) {
        const info = marcas.get(m);
        if (!info) continue;
        pontos += peso;
        if (!info.preferencia && peso > 0) {
          base += peso;
          motivos.push({ texto: (Q.rotulos && Q.rotulos[m]) || m, peso });
        }
      }
      if (base <= 0) continue;
      if ((p.evitarSe || []).some((m) => marcas.has(m))) { retirados++; continue; }
      motivos.sort((a, b) => b.peso - a.peso);
      lista.push({ p, pontos, base, motivos: [...new Set(motivos.map((x) => x.texto))].slice(0, 3) });
    }
    lista.sort((a, b) => b.pontos - a.pontos || b.base - a.base);
    return { lista, retirados };
  }

  const juntar = (itens) => itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`;

  function cardResultado(r, principal) {
    const p = r.p;
    return `
      <li>
        <button type="button" class="resultado-card ${principal ? "principal" : ""}" data-id="${esc(p.id)}" aria-label="${esc(p.nome)}, ver detalhes">
          <div class="resultado-midia">${App.midia(p)}</div>
          <div class="resultado-corpo">
            <h3>${esc(p.nome)}</h3>
            <p class="motivo">Indicado para ${esc(juntar(r.motivos))}</p>
            <div class="resultado-rodape">
              ${App.formatarPreco(p)}
              ${p.duracao ? `<span class="duracao">${esc(p.duracao)}</span>` : ""}
            </div>
          </div>
        </button>
      </li>`;
  }

  function renderResultado() {
    const { lista, retirados } = calcular();
    const max = Q.maxIndicados || 4;
    const principais = lista.slice(0, max);
    const outros = lista.slice(max, max + 4);
    document.dispatchEvent(new CustomEvent("uso:questionario-fim", { detail: {
      respostas: caminho.map((c) => ({ pergunta: c.id, opcoes: c.escolhidas.map((i) => Q.perguntas[c.id].opcoes[i].texto) })),
      indicados: principais.map((r) => r.p.id),
    } }));
    const passo = document.createElement("div");
    passo.className = "quiz-passo resultado";
    passo.innerHTML = `
      <div class="quiz-conteudo">
        ${principais.length ? `
          <h2 class="quiz-pergunta" id="quizTitulo">Indicados para você</h2>
          <p class="quiz-ajuda">Uma sugestão com base nas suas respostas. Na avaliação, a profissional confirma o melhor tratamento para você.</p>
          <ol class="resultado-lista">${principais.map((r, i) => cardResultado(r, i === 0)).join("")}</ol>
          ${outros.length ? `
            <h3 class="resultado-sub">Também podem ajudar</h3>
            <ol class="resultado-lista menor">${outros.map((r) => cardResultado(r, false)).join("")}</ol>` : ""}
        ` : `
          <h2 class="quiz-pergunta" id="quizTitulo">Vamos conversar na avaliação</h2>
          <p class="quiz-ajuda">Nenhum procedimento do cardápio combinou com essas respostas. Na avaliação, a profissional indica o melhor caminho para você.</p>
        `}
        ${retirados ? `<p class="resultado-nota">Alguns procedimentos não aparecem aqui por causa da situação que você marcou. Na avaliação, a profissional explica quando eles podem ser feitos.</p>` : ""}
      </div>
      <div class="quiz-acoes">
        <button type="button" class="botao-secundario refazer">Responder de novo</button>
        <button type="button" class="botao-primario ver-todos">Ver todos os procedimentos</button>
      </div>`;
    passo.querySelector(".refazer").addEventListener("click", comecar);
    passo.querySelector(".ver-todos").addEventListener("click", () => fechar());
    passo.addEventListener("click", (e) => {
      const card = e.target.closest(".resultado-card");
      if (card) App.abrirDetalhes(card.dataset.id, card);
    });
    return passo;
  }

  // Troca de tela: a nova entra do lado para onde a pessoa está indo
  function mostrar(novo, direcao) {
    const antigo = el.palco.querySelector(".quiz-passo:not(.saindo)");
    if (antigo) {
      antigo.querySelector("#quizTitulo")?.removeAttribute("id");
      antigo.setAttribute("aria-hidden", "true");
      antigo.inert = true;
    }
    const dir = direcao === "tras" ? -1 : 1;
    novo.style.setProperty("--dir", dir);
    el.palco.appendChild(novo);
    atualizarProgresso();

    if (direcao !== "inicio" && !reduzMovimento.matches) {
      novo.classList.add("entrando");
      novo.offsetWidth;
      novo.classList.remove("entrando");
    }
    if (antigo) {
      antigo.style.setProperty("--dir", dir);
      antigo.classList.add("saindo");
      setTimeout(() => antigo.remove(), 180);
    }
    // leva o foco para a pergunta, para leitores de tela e teclado
    const titulo = novo.querySelector("#quizTitulo");
    if (titulo) { titulo.tabIndex = -1; titulo.focus({ preventScroll: true }); }
    novo.scrollTop = 0;
  }

  // ---------- abrir e fechar ----------
  let fechando = null;
  function abrir() {
    clearTimeout(fechando);
    el.palco.innerHTML = "";
    el.quiz.hidden = false;
    el.quiz.offsetWidth;
    el.quiz.classList.add("aberto");
    document.body.classList.add("quiz-aberto");
    App.atualizarInert();
    comecar();
    if (!history.state || !history.state.quiz) history.pushState({ quiz: true }, "");
  }

  function fechar({ doHistorico = false, semHistorico = false } = {}) {
    if (el.quiz.hidden || !el.quiz.classList.contains("aberto")) return;
    el.quiz.classList.remove("aberto");
    document.body.classList.remove("quiz-aberto");
    App.atualizarInert();
    el.abrir.focus({ preventScroll: true });
    fechando = setTimeout(() => { el.quiz.hidden = true; el.palco.innerHTML = ""; }, 220);
    if (!doHistorico && !semHistorico && history.state && history.state.quiz) history.back();
  }

  el.abrir.addEventListener("click", abrir);
  el.voltar.addEventListener("click", voltar);
  el.fechar.addEventListener("click", () => fechar());
  document.addEventListener("cardapio:voltar", () => fechar({ doHistorico: true }));
  document.addEventListener("cardapio:reiniciar", () => fechar({ semHistorico: true }));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !e.defaultPrevented && !el.quiz.hidden) fechar();
  });
})();
