/* =====================================================================
   DADOS DO CARDÁPIO — edite só este arquivo.
   ---------------------------------------------------------------------
   • clinica: nome e frase que aparecem no topo.
   • categorias: as abas, na ordem em que aparecem. O "id" liga cada
     procedimento à sua aba.
   • procedimentos: um bloco por procedimento.

   Campos de cada procedimento:
     id          texto único, sem espaços (ex.: "toxina-botulinica")
     categoria   o id de uma das categorias acima
     nome        nome exibido
     resumo      uma linha curta para o card
     descricao   parágrafo da tela de detalhes
     preco       número em reais (ex.: 350 ou 1290.50) — ou null
     precoTexto  opcional: substitui o preço (ex.: "Sob avaliação")
     aPartirDe   true mostra "a partir de" antes do preço
     duracao     ex.: "60 min"
     sessoes     ex.: "4 a 6 sessões"
     beneficios  lista de frases curtas
     cuidados    opcional: lista de cuidados pós-procedimento
     foto        foto do card (ex.: "fotos/minha-foto.jpg") ou null.
                 Sem foto, o card ganha um visual próprio automaticamente.
     fotoCard    opcional: foto de antes e depois mostrada no card, com as
                 etiquetas "Antes" e "Depois". Ex.:
                 { src: "fotos/x.jpg", formato: "empilhada", antes: "cima" }
                 formato "empilhada" = uma foto em cima da outra
                 (antes: "cima" ou "baixo"); "grade" = 4 fotos (2 x 2),
                 usa a fileira de cima (antes: "esquerda" ou "direita").
     antesDepois opcional: lista de fotos de antes e depois, mostradas
                 inteiras na tela de detalhes. Use só fotos de pacientes
                 da própria clínica, com autorização por escrito.
     destaque    opcional: true mostra a etiqueta "Mais procurado"
     perfil      liga o procedimento ao questionário: cada palavra-chave
                 recebe um peso. Ex.: { flacidez: 4, gradual: 2 }
                 Peso maior = mais indicado quando a pessoa marca aquilo.
                 Peso negativo = menos indicado. As palavras-chave vêm das
                 opções do questionário (campo "marca"), no fim do arquivo.
     evitarSe    opcional: palavras-chave que tiram o procedimento do
                 resultado. Ex.: ["gestante"]

   Depois de editar, aumente o número de VERSAO no arquivo sw.js para
   os tablets baixarem a nova versão.
   ===================================================================== */

window.CARDAPIO = {
  clinica: {
    nome: "Dra. Mariana Amalia",
    frase: "Ginecologia integrativa • Estética íntima • Implantes hormonais",
    whatsapp: "", // opcional, só exibido como texto no rodapé dos detalhes
  },

  // Depois deste tempo sem toques, o cardápio fecha o que estiver aberto,
  // volta para a primeira aba e mostra a tela de descanso. Use 0 para desligar.
  // Em celulares isso não acontece, para não interromper quem está lendo.
  inatividadeSegundos: 90,

  // Tela de descanso: passa os destaques em tela cheia para chamar a
  // atenção de quem está na recepção. Um toque volta para o cardápio.
  descanso: {
    ativo: true,
    abrirAoIniciar: true, // já começa na tela de descanso ao abrir o app
    trocarACadaSegundos: 7,
    chamada: "Deslize para cima para conhecer mais", // texto no centro, embaixo
    // ids dos procedimentos que aparecem. Vazio = os que têm destaque: true
    // (se forem menos de 3, completa com outros do cardápio).
    destaques: ["harmonizacao-glutea", "toxina-botulinica", "bioestimulador", "spa-capilar"],
    // Primeiro slide. Para não mostrar promoção, deixe titulo: "".
    promocao: {
      titulo: "",
      texto: "",
      procedimento: "", // opcional: usa a foto deste procedimento
    },
  },

  // Área da equipe: segure o nome da clínica, no topo, por 3 segundos e
  // digite o PIN. Lá ficam os números de uso e o botão do modo quiosque.
  equipe: { pin: "1507" },

  // Modo quiosque: tela cheia, botão voltar bloqueado, sem zoom e sem o
  // menu do toque longo. Dá para pausar pela área da equipe.
  // Vale só para tablets e computadores; em celulares fica sempre desligado.
  quiosque: { ativo: true },

  categorias: [
    { id: "facial", nome: "Facial" },
    { id: "corporal", nome: "Corporal" },
    { id: "capilar", nome: "Capilar" },
  ],

  procedimentos: [
    // ---------------- FACIAL ----------------
    {
      id: "toxina-botulinica",
      categoria: "facial",
      nome: "Toxina botulínica (Botox)",
      resumo: "Suaviza as rugas da testa, entre as sobrancelhas e ao redor dos olhos.",
      descricao:
        "Pequenas aplicações relaxam os músculos que formam as rugas de expressão, e o rosto ganha um aspecto mais descansado e natural. O efeito começa a aparecer em poucos dias e dura, em média, de 4 a 6 meses.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 30 min",
      sessoes: "Sessão única, efeito de 4 a 6 meses",
      beneficios: ["Rugas de expressão mais suaves", "Aspecto descansado e natural", "Ajuda a prevenir novas linhas"],
      cuidados: [
        "Não se deite nas 4 horas seguintes",
        "Evite exercícios físicos no dia da aplicação",
        "Não massageie a região tratada",
      ],
      foto: null,
      fotoCard: { src: "fotos/botox-entre-sobrancelhas.jpg", formato: "empilhada", antes: "cima" },
      antesDepois: ["fotos/botox-entre-sobrancelhas.jpg", "fotos/botox-testa.jpg", "fotos/botox-olhos.jpg"],
      perfil: { "rugas-expressao": 5, prevencao: 4, "rugas-paradas": 2 },
      evitarSe: ["gestante"],
    },
    {
      id: "bioestimulador",
      categoria: "facial",
      nome: "Bioestimulador de colágeno",
      resumo: "Ativa o seu próprio colágeno para deixar a pele mais firme.",
      descricao:
        "Aplicado sob a pele, o bioestimulador faz o corpo produzir colágeno novo. A firmeza melhora aos poucos ao longo dos meses, no rosto ou no corpo, e o resultado costuma durar de 1 a 2 anos.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 40 min",
      sessoes: "2 a 3 sessões, com intervalo de semanas",
      beneficios: ["Melhora a flacidez do rosto e do corpo", "Pele mais firme e com mais viço", "Resultado gradual e duradouro"],
      cuidados: [
        "Faça as massagens orientadas pela profissional",
        "Evite sol e calor intenso nos primeiros dias",
      ],
      foto: null,
      perfil: { flacidez: 5, contorno: 3, "rugas-paradas": 3, "flacidez-corpo": 3, "flacidez-outras": 4, celulite: 1, gradual: 2 },
      evitarSe: ["gestante"],
    },

    // ---------------- CORPORAL ----------------
    {
      id: "harmonizacao-glutea",
      categoria: "corporal",
      nome: "Harmonização glútea",
      resumo: "Mais contorno, firmeza e volume para o bumbum, sem cirurgia.",
      descricao:
        "Une bioestimulador de colágeno, que firma a pele e melhora o aspecto da celulite, ao ácido hialurônico, que dá volume e projeção. O plano é montado para o seu corpo, e a recuperação é rápida.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 1 hora",
      sessoes: "2 a 4 sessões, conforme o plano",
      beneficios: ["Bumbum mais firme e com melhor contorno", "Melhora do aspecto da celulite e da flacidez", "Volume e projeção sem cirurgia"],
      cuidados: [
        "Evite treinos de glúteo nos primeiros dias",
        "Siga as orientações de massagem",
        "Depois de liberada, a musculação ajuda a manter o resultado",
      ],
      foto: null,
      fotoCard: { src: "fotos/harmonizacao-glutea.jpg", formato: "grade", antes: "esquerda" },
      antesDepois: ["fotos/harmonizacao-glutea.jpg"],
      perfil: { "gluteo-volume": 5, "flacidez-corpo": 4, celulite: 3, imediato: 1, gradual: 1 },
      evitarSe: ["gestante"],
    },

    // ---------------- CAPILAR ----------------
    {
      id: "spa-capilar",
      categoria: "capilar",
      nome: "Spa capilar",
      resumo: "Tratamento do couro cabeludo para fios mais fortes.",
      descricao:
        "Começa com a análise do seu couro cabeludo. Depois vem um protocolo feito para você, com limpeza profunda e ativos que estimulam os fios, para ajudar a controlar a queda e fortalecer o cabelo.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 1 hora",
      sessoes: "Tratamento de cerca de 3 meses",
      beneficios: ["Couro cabeludo limpo e equilibrado", "Ajuda a reduzir a queda", "Fios mais fortes e com brilho"],
      cuidados: ["Siga os cuidados em casa indicados para o seu cabelo"],
      foto: null,
      perfil: { queda: 4, afinamento: 4, "couro-cabeludo": 4, "cuidar-cabelo": 4, gradual: 1 },
    },
  ],

  /* ===================================================================
     QUESTIONÁRIO — "Descobrir meu procedimento"
     -------------------------------------------------------------------
     Como funciona:
     • A pessoa começa na pergunta indicada em "inicio".
     • Cada opção pode ter:
         texto     o que aparece no botão
         detalhe   opcional: linha menor embaixo do texto
         marca     palavras-chave que a resposta adiciona ao perfil
                   (os procedimentos usam essas palavras no "perfil")
         seguir    perguntas extras que entram logo em seguida.
                   É assim que as perguntas mudam conforme a resposta.
         sozinha   true = ao marcar, desmarca as outras (ex.: "Nenhuma")
     • Cada pergunta pode ter:
         tipo        "uma" (escolhe uma) ou "varias" (pode marcar várias)
         ajuda       frase pequena abaixo da pergunta
         proxima     pergunta que vem depois, quando acabarem as extras
         preferencia true = as respostas só mudam a ordem do resultado;
                     sozinhas, nunca indicam um procedimento
     • Quando não sobra nenhuma pergunta, aparece o resultado.
     • rotulos: como cada palavra-chave aparece no resultado
       (ex.: "Indicado para rugas de expressão e flacidez no rosto").
     =================================================================== */
  questionario: {
    inicio: "area",
    maxIndicados: 4, // quantos aparecem como "mais indicados"

    perguntas: {
      area: {
        titulo: "O que você quer cuidar?",
        ajuda: "Pode marcar mais de uma opção.",
        tipo: "varias",
        proxima: "resultado",
        opcoes: [
          { texto: "Rosto", detalhe: "Rugas, flacidez, contorno", seguir: ["rosto"] },
          { texto: "Corpo", detalhe: "Bumbum, celulite, flacidez", seguir: ["corpo"] },
          { texto: "Cabelo", detalhe: "Queda, fios finos, couro cabeludo", seguir: ["cabelo"] },
        ],
      },

      rosto: {
        titulo: "O que mais te incomoda no rosto?",
        ajuda: "Pode marcar mais de uma opção.",
        tipo: "varias",
        opcoes: [
          { texto: "Rugas na testa, entre as sobrancelhas ou ao redor dos olhos", seguir: ["rugas"] },
          { texto: "Pele flácida ou sem firmeza", marca: ["flacidez"] },
          { texto: "Perda de contorno do rosto", marca: ["contorno"] },
        ],
      },

      rugas: {
        titulo: "Quando essas linhas aparecem?",
        tipo: "uma",
        opcoes: [
          { texto: "Só quando faço expressões", detalhe: "Ao sorrir, franzir a testa ou apertar os olhos", marca: ["rugas-expressao"] },
          { texto: "Mesmo com o rosto parado", marca: ["rugas-paradas"] },
          { texto: "Ainda não tenho, quero prevenir", marca: ["prevencao"] },
        ],
      },

      corpo: {
        titulo: "O que mais te incomoda no corpo?",
        ajuda: "Pode marcar mais de uma opção.",
        tipo: "varias",
        opcoes: [
          { texto: "Bumbum sem volume ou contorno", marca: ["gluteo-volume"] },
          { texto: "Flacidez no bumbum ou nas coxas", marca: ["flacidez-corpo"] },
          { texto: "Celulite", marca: ["celulite"] },
          { texto: "Flacidez em outras áreas", detalhe: "Braços, abdômen, pescoço", marca: ["flacidez-outras"] },
        ],
      },

      cabelo: {
        titulo: "O que está acontecendo com o seu cabelo?",
        ajuda: "Pode marcar mais de uma opção.",
        tipo: "varias",
        opcoes: [
          { texto: "Está caindo mais do que o normal", marca: ["queda"] },
          { texto: "Fios mais finos ou com falhas", marca: ["afinamento"] },
          { texto: "Couro cabeludo oleoso, com caspa ou coceira", marca: ["couro-cabeludo"] },
          { texto: "Quero cuidar e fortalecer os fios", marca: ["cuidar-cabelo"] },
        ],
      },

      resultado: {
        titulo: "Como você prefere o resultado?",
        tipo: "uma",
        preferencia: true,
        proxima: "situacao",
        opcoes: [
          { texto: "Que apareça logo", marca: ["imediato"] },
          { texto: "Aos poucos, bem natural", marca: ["gradual"] },
          { texto: "Tanto faz" },
        ],
      },

      situacao: {
        titulo: "Você está grávida ou amamentando?",
        ajuda: "Assim deixamos de fora o que não é indicado neste momento.",
        tipo: "uma",
        preferencia: true,
        opcoes: [
          { texto: "Sim", marca: ["gestante"] },
          { texto: "Não" },
        ],
      },
    },

    rotulos: {
      "rugas-expressao": "rugas de expressão",
      "rugas-paradas": "rugas e linhas finas",
      prevencao: "prevenir rugas",
      flacidez: "flacidez no rosto",
      contorno: "contorno do rosto",
      "gluteo-volume": "volume e contorno do bumbum",
      "flacidez-corpo": "flacidez no bumbum e nas coxas",
      "flacidez-outras": "flacidez no corpo",
      celulite: "celulite",
      queda: "queda de cabelo",
      afinamento: "fios finos",
      "couro-cabeludo": "saúde do couro cabeludo",
      "cuidar-cabelo": "fortalecer os fios",
    },
  },
};
