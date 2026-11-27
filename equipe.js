(() => {
  "use strict";

  const D = window.CARDAPIO;
  const App = window.CardapioApp;
  const esc = App.esc;
  const Q = D.questionario || { perguntas: {} };
  const PIN = String((D.equipe && D.equipe.pin) || "");

  // ---------- armazenamento local (fica só neste tablet) ----------
  const CHAVE_USO = "cardapio-uso-v1";
  const CHAVE_PAUSA = "cardapio-quiosque-pausado";
  const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento: segue sem contar */ } };

  const vazio = () => ({ desde: new Date().toISOString(), detalhes: {}, quizInicio: 0, quizFim: 0, respostas: {}, indicados: {}, descansoSaidas: 0 });
  function carregar() {
    try { return Object.assign(vazio(), JSON.parse(ler(CHAVE_USO)) || {}); } catch { return vazio(); }
  }
  let uso = carregar();
  const salvar = () => gravar(CHAVE_USO, JSON.stringify(uso));
  const somar = (obj, k, n = 1) => (obj[k] = (obj[k] || 0) + n);

  // ---------- contagem anônima ----------
  let questionarioContado = false;
  document.addEventListener("uso:detalhe", (e) => {
    const { id, origem } = e.detail;
    uso.detalhes[id] = uso.detalhes[id] || {};
    somar(uso.detalhes[id], origem);
    salvar();
  });
  document.addEventListener("uso:questionario-inicio", () => {
    questionarioContado = false;
    uso.quizInicio++;
    salvar();
  });
  document.addEventListener("uso:questionario-fim", (e) => {
    if (questionarioContado) return; // voltar e ver o resultado de novo não conta duas vezes
    questionarioContado = true;
    uso.quizFim++;
    for (const r of e.detail.respostas) {
      uso.respostas[r.pergunta] = uso.respostas[r.pergunta] || {};
      r.opcoes.forEach((o) => somar(uso.respostas[r.pergunta], o));
    }
    e.detail.indicados.forEach((id) => somar(uso.indicados, id));
    salvar();
  });
  document.addEventListener("uso:descanso-saiu", () => { uso.descansoSaidas++; salvar(); });

  // ---------- modo quiosque ----------
  const quiosqueConfigurado = !!(D.quiosque && D.quiosque.ativo);
  let quiosque = false;

  function telaCheia() {
    const doc = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    const pedir = doc.requestFullscreen || doc.webkitRequestFullscreen;
    if (!pedir) return;
    try {
      const r = pedir.call(doc, { navigationUI: "hide" });
      if (r && r.catch) r.catch(() => {});
    } catch { /* o navegador não deixou: tenta de novo no próximo toque */ }
  }
  function sairTelaCheia() {
    const sair = document.exitFullscreen || document.webkitExitFullscreen;
    if ((document.fullscreenElement || document.webkitFullscreenElement) && sair) {
      try { const r = sair.call(document); if (r && r.catch) r.catch(() => {}); } catch { /* ok */ }
    }
  }

  const viewport = document.querySelector('meta[name="viewport"]');
  const viewportOriginal = viewport ? viewport.content : "";

  function ligarQuiosque() {
    quiosque = true;
    document.body.classList.add("quiosque");
    if (viewport) viewport.content = `${viewportOriginal}, maximum-scale=1, user-scalable=no`;
    if (!history.state) history.pushState({ quiosque: true }, "");
  }
  function desligarQuiosque() {
    quiosque = false;
    document.body.classList.remove("quiosque");
    if (viewport) viewport.content = viewportOriginal;
    sairTelaCheia();
  }

  // Tela cheia precisa de um toque da pessoa para ser pedida
  addEventListener("pointerdown", () => { if (quiosque) telaCheia(); }, { capture: true, passive: true });
  // Sem menu do toque longo
  addEventListener("contextmenu", (e) => { if (quiosque) e.preventDefault(); });
  // Sem zoom com dois dedos (iPad)
  document.addEventListener("gesturestart", (e) => { if (quiosque) e.preventDefault(); });
  document.addEventListener("touchmove", (e) => { if (quiosque && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  // Botão voltar: sempre deixa uma entrada no histórico para não sair do app
  addEventListener("popstate", () => {
    if (!quiosque) return;
    setTimeout(() => { if (!history.state) history.pushState({ quiosque: true }, ""); }, 0);
  });

  if (quiosqueConfigurado && !App.celular && ler(CHAVE_PAUSA) !== "1") ligarQuiosque();

  // ---------- camadas da equipe ----------
  const camada = document.createElement("div");
  camada.className = "equipe-camada";
  camada.hidden = true;
  document.body.appendChild(camada);
  const marca = document.getElementById("marca");

  function abrirCamada(html, classe) {
    camada.className = `equipe-camada ${classe}`;
    camada.innerHTML = html;
    camada.hidden = false;
    camada.offsetWidth;
    camada.classList.add("aberta");
    document.getElementById("app").inert = true;
  }
  function fecharCamada() {
    if (camada.hidden) return;
    camada.hidden = true;
    camada.innerHTML = "";
    App.atualizarInert();
  }
  document.addEventListener("cardapio:reiniciar", fecharCamada);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !camada.hidden) { e.preventDefault(); fecharCamada(); }
  });

  // Segurar o nome da clínica por 3 segundos abre o PIN
  (() => {
    let timer = null, x = 0, y = 0;
    const cancelar = () => { clearTimeout(timer); timer = null; };
    marca.addEventListener("pointerdown", (e) => {
      x = e.clientX; y = e.clientY;
      cancelar();
      timer = setTimeout(() => { timer = null; pedirPin(); }, 3000);
    });
    marca.addEventListener("pointermove", (e) => { if (timer && Math.hypot(e.clientX - x, e.clientY - y) > 12) cancelar(); });
    ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => marca.addEventListener(ev, cancelar));
  })();

  // ---------- PIN ----------
  function pedirPin() {
    if (!PIN) { abrirPainel(); return; }
    const teclas = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "apagar"];
    abrirCamada(`
      <div class="pin" role="dialog" aria-modal="true" aria-labelledby="pinTitulo">
        <h2 id="pinTitulo">Área da equipe</h2>
        <p class="pin-ajuda" id="pinAjuda" aria-live="polite">Digite o PIN</p>
        <div class="pin-pontos" aria-hidden="true">${[...PIN].map(() => "<span></span>").join("")}</div>
        <div class="pin-teclado">
          ${teclas.map((t) => t === "" ? "<span></span>"
            : t === "apagar" ? `<button type="button" class="tecla apagar" data-t="apagar" aria-label="Apagar">
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z M12 9l6 6 M18 9l-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></button>`
            : `<button type="button" class="tecla" data-t="${t}">${t}</button>`).join("")}
        </div>
        <button type="button" class="pin-cancelar">Cancelar</button>
      </div>`, "modo-pin");

    let digitado = "";
    const caixa = camada.querySelector(".pin");
    const pontos = [...camada.querySelectorAll(".pin-pontos span")];
    const ajuda = camada.querySelector("#pinAjuda");
    const desenhar = () => pontos.forEach((p, i) => p.classList.toggle("cheio", i < digitado.length));

    function teclar(t) {
      if (t === "apagar") digitado = digitado.slice(0, -1);
      else if (digitado.length < PIN.length) digitado += t;
      desenhar();
      if (digitado.length === PIN.length) {
        if (digitado === PIN) { setTimeout(abrirPainel, 120); return; }
        ajuda.textContent = "PIN incorreto. Tente de novo.";
        caixa.classList.remove("errou");
        caixa.offsetWidth;
        caixa.classList.add("errou");
        setTimeout(() => { digitado = ""; desenhar(); }, 350);
      }
    }
    camada.querySelector(".pin-teclado").addEventListener("click", (e) => {
      const b = e.target.closest(".tecla");
      if (b) teclar(b.dataset.t);
    });
    camada.querySelector(".pin-cancelar").addEventListener("click", fecharCamada);
    const teclado = (e) => {
      if (camada.hidden || !camada.classList.contains("modo-pin")) { removeEventListener("keydown", teclado); return; }
      if (/^\d$/.test(e.key)) teclar(e.key);
      if (e.key === "Backspace") teclar("apagar");
    };
    addEventListener("keydown", teclado);
    camada.querySelector(".tecla").focus({ preventScroll: true });
  }

  // ---------- painel com os números ----------
  const nomeProc = (id) => (D.procedimentos.find((p) => p.id === id) || { nome: `${id} (removido)` }).nome;
  const data = (iso) => new Date(iso).toLocaleDateString("pt-BR");
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  function barras(itens, vazioTexto) {
    if (!itens.length) return `<p class="equipe-vazio">${esc(vazioTexto)}</p>`;
    const max = Math.max(...itens.map((i) => i.valor));
    return `<ol class="barras">${itens.map((i) => `
      <li>
        <div class="barra-topo"><span class="barra-nome">${esc(i.nome)}</span><span class="barra-valor">${i.valor}</span></div>
        <div class="barra-trilho"><div class="barra" style="width:${Math.max(2, (i.valor / max) * 100)}%"></div></div>
        ${i.nota ? `<p class="barra-nota">${esc(i.nota)}</p>` : ""}
      </li>`).join("")}</ol>`;
  }

  function htmlPainel() {
    const totalDetalhes = Object.values(uso.detalhes).reduce((s, d) => s + (d.cardapio || 0) + (d.questionario || 0), 0);
    const maisAbertos = Object.entries(uso.detalhes)
      .map(([id, d]) => ({ nome: nomeProc(id), valor: (d.cardapio || 0) + (d.questionario || 0), nota: d.questionario ? `${d.questionario} pelo resultado do questionário` : "" }))
      .sort((a, b) => b.valor - a.valor).slice(0, 8);
    const maisIndicados = Object.entries(uso.indicados)
      .map(([id, n]) => ({ nome: nomeProc(id), valor: n }))
      .sort((a, b) => b.valor - a.valor).slice(0, 6);

    // Respostas agrupadas por pergunta, na ordem em que aparecem no questionário
    const grupos = Object.entries(Q.perguntas)
      .filter(([id]) => uso.respostas[id])
      .map(([id, q]) => `
        <div class="equipe-grupo">
          <h4>${esc(q.titulo)}</h4>
          ${barras(Object.entries(uso.respostas[id]).map(([nome, valor]) => ({ nome, valor })).sort((a, b) => b.valor - a.valor), "")}
        </div>`).join("");

    return `
      <div class="painel-equipe" role="dialog" aria-modal="true" aria-labelledby="equipeTitulo">
        <header class="equipe-topo">
          <div>
            <h2 id="equipeTitulo">Área da equipe</h2>
            <p>Números deste tablet desde ${data(uso.desde)}. Nada aqui identifica as clientes.</p>
          </div>
          <button type="button" class="fechar equipe-fechar" aria-label="Fechar área da equipe">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          </button>
        </header>

        <div class="equipe-rolagem">
          <section class="equipe-numeros">
            <div><strong>${totalDetalhes}</strong><span>procedimentos abertos</span></div>
            <div><strong>${uso.quizInicio}</strong><span>questionários começados</span></div>
            <div><strong>${uso.quizFim}</strong><span>questionários terminados${uso.quizInicio ? ` (${pct(uso.quizFim, uso.quizInicio)}%)` : ""}</span></div>
            <div><strong>${uso.descansoSaidas}</strong><span>vezes que abriram o cardápio pela tela de descanso</span></div>
          </section>

          <div class="equipe-colunas">
            <section class="equipe-secao">
              <h3>Procedimentos mais abertos</h3>
              ${barras(maisAbertos, "Nenhum procedimento foi aberto ainda.")}
            </section>
            <section class="equipe-secao">
              <h3>Mais indicados pelo questionário</h3>
              ${barras(maisIndicados, "Ninguém terminou o questionário ainda.")}
            </section>
          </div>

          <section class="equipe-secao">
            <h3>O que as clientes marcam no questionário</h3>
            ${grupos || `<p class="equipe-vazio">Ninguém terminou o questionário ainda.</p>`}
          </section>

          <section class="equipe-secao equipe-ajustes">
            <h3>Modo quiosque</h3>
            ${quiosqueConfigurado && App.celular ? `<p>Desligado neste aparelho: em celulares o modo quiosque e a volta automática para a tela de descanso não funcionam, para não atrapalhar quem abre o link no próprio telefone.</p>` : quiosqueConfigurado ? `
              <p>${quiosque ? "Ligado: tela cheia, botão voltar bloqueado e sem zoom." : "Pausado neste tablet. Ligue de novo antes de deixar o tablet com as clientes."}</p>
              <button type="button" class="botao-secundario alternar-quiosque">${quiosque ? "Pausar modo quiosque" : "Ligar modo quiosque"}</button>
            ` : `<p>Desligado no arquivo de dados (quiosque.ativo).</p>`}
          </section>

          <section class="equipe-secao equipe-ajustes">
            <h3>Números</h3>
            <p>Os números ficam guardados só neste tablet. Se os dados do navegador forem apagados, eles se perdem.</p>
            <div class="equipe-botoes">
              <button type="button" class="botao-primario baixar">Baixar planilha</button>
              <button type="button" class="botao-secundario zerar">Zerar números</button>
            </div>
          </section>
        </div>
      </div>`;
  }

  function abrirPainel() {
    uso = carregar();
    abrirCamada(htmlPainel(), "modo-painel");
    camada.querySelector(".equipe-fechar").addEventListener("click", fecharCamada);
    camada.querySelector(".baixar").addEventListener("click", baixarPlanilha);

    const zerar = camada.querySelector(".zerar");
    let confirmar = null;
    zerar.addEventListener("click", () => {
      if (!confirmar) {
        zerar.textContent = "Toque de novo para zerar";
        zerar.classList.add("perigo");
        confirmar = setTimeout(() => { confirmar = null; zerar.textContent = "Zerar números"; zerar.classList.remove("perigo"); }, 4000);
        return;
      }
      clearTimeout(confirmar);
      uso = vazio();
      salvar();
      abrirPainel();
    });

    const alternar = camada.querySelector(".alternar-quiosque");
    alternar && alternar.addEventListener("click", () => {
      if (quiosque) { desligarQuiosque(); gravar(CHAVE_PAUSA, "1"); }
      else { ligarQuiosque(); gravar(CHAVE_PAUSA, "0"); telaCheia(); }
      abrirPainel();
    });
    camada.querySelector(".equipe-fechar").focus({ preventScroll: true });
  }

  function baixarPlanilha() {
    const linhas = [["Tipo", "Item", "Detalhe", "Quantidade"]];
    for (const [id, d] of Object.entries(uso.detalhes)) {
      linhas.push(["Procedimento aberto", nomeProc(id), "pelo cardápio", d.cardapio || 0]);
      linhas.push(["Procedimento aberto", nomeProc(id), "pelo questionário", d.questionario || 0]);
    }
    linhas.push(["Questionário", "Começados", "", uso.quizInicio]);
    linhas.push(["Questionário", "Terminados", "", uso.quizFim]);
    linhas.push(["Tela de descanso", "Vezes que abriram o cardápio", "", uso.descansoSaidas]);
    for (const [pid, ops] of Object.entries(uso.respostas)) {
      const titulo = (Q.perguntas[pid] && Q.perguntas[pid].titulo) || pid;
      for (const [op, n] of Object.entries(ops)) linhas.push(["Resposta", titulo, op, n]);
    }
    for (const [id, n] of Object.entries(uso.indicados)) linhas.push(["Indicado no resultado", nomeProc(id), "", n]);

    const celula = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = "﻿" + linhas.map((l) => l.map(celula).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `cardapio-uso-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
})();
