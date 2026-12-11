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
     fotoInteira opcional: true mostra a foto do card inteira, sem cortar
                 (bom para montagens de antes e depois com texto).
     fotoCard    opcional: foto de antes e depois mostrada no card, com as
                 etiquetas "Antes" e "Depois". Ex.:
                 { src: "fotos/x.jpg", formato: "empilhada", antes: "cima" }
                 formato "empilhada" = uma foto em cima da outra
                 (antes: "cima" ou "baixo"); "grade" = 4 fotos (2 x 2),
                 usa a fileira de cima (antes: "esquerda" ou "direita").
     antesDepois opcional: lista de fotos de antes e depois, mostradas
                 inteiras na tela de detalhes.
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
    destaques: ["harmonizacao-glutea", "toxina-botulinica", "emsculpt", "peeling-limpeza", "velaryan", "spa-capilar"],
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
    { id: "intima", nome: "Íntima" },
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
      id: "preenchimento",
      categoria: "facial",
      nome: "Preenchimento com ácido hialurônico",
      resumo: "Volume e contorno para lábios, olheiras e rosto.",
      descricao:
        "O ácido hialurônico repõe o volume perdido e desenha contornos de forma natural nos lábios, nas olheiras, no queixo ou na mandíbula. O resultado aparece logo após a aplicação e costuma durar de 8 a 12 meses.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 45 min",
      sessoes: "Sessão única, efeito de 8 a 12 meses",
      beneficios: ["Lábios e contornos mais definidos", "Olheiras e sulcos suavizados", "Resultado imediato e natural"],
      cuidados: [
        "Um inchaço leve nos primeiros dias é esperado",
        "Evite calor intenso e exercícios por 48 horas",
        "Não massageie a região sem orientação",
      ],
      foto: null,
      perfil: { "volume-facial": 5, contorno: 4, "rugas-paradas": 2, imediato: 2 },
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
    {
      id: "peeling-limpeza",
      categoria: "facial",
      nome: "Peeling e limpeza de pele",
      resumo: "Pele limpa, renovada e com mais viço.",
      descricao:
        "A limpeza profunda remove cravos e impurezas, e o peeling renova as camadas superficiais da pele. Juntos, deixam os poros menos aparentes, a textura mais lisa e o tom mais uniforme.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 1 hora",
      sessoes: "1 sessão por mês, ou conforme a avaliação",
      beneficios: ["Poros mais limpos e menos aparentes", "Textura mais lisa e tom uniforme", "Melhor absorção dos cosméticos"],
      cuidados: [
        "Use protetor solar todos os dias",
        "Evite sol direto na semana seguinte",
        "Não use ácidos em casa por alguns dias",
      ],
      foto: null,
      fotoCard: { src: "fotos/peeling-1.jpg", formato: "empilhada", antes: "cima" },
      antesDepois: ["fotos/peeling-1.jpg", "fotos/peeling-2.jpg", "fotos/peeling-3.jpg"],
      perfil: { acne: 5, "pele-textura": 4, gradual: 1 },
    },
    {
      id: "laser-co2",
      categoria: "facial",
      nome: "Laser CO2",
      resumo: "Renova a pele do rosto e também trata a região íntima.",
      descricao:
        "O laser CO2 fracionado estimula a produção de colágeno e renova a pele. No rosto, suaviza linhas finas, manchas e cicatrizes. Na região íntima, ajuda no ressecamento e na flacidez, comuns depois da menopausa ou do parto.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 30 min",
      sessoes: "Geralmente 3 sessões, a cada 30 dias",
      beneficios: ["Pele mais firme e uniforme", "Melhora do ressecamento íntimo", "Estímulo natural de colágeno"],
      cuidados: [
        "No rosto: protetor solar e nada de sol nos primeiros dias",
        "Na região íntima: evite relações nos dias indicados pela profissional",
      ],
      foto: "fotos/laser-co2.jpg",
      fotoInteira: true,
      antesDepois: ["fotos/laser-co2.jpg"],
      perfil: { "pele-textura": 4, "rugas-paradas": 3, ressecamento: 4, "flacidez-intima": 3, incontinencia: 1 },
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
    {
      id: "emsculpt",
      categoria: "corporal",
      nome: "Emsculpt",
      resumo: "Mais músculo e menos gordura no bumbum e no abdômen.",
      descricao:
        "A tecnologia provoca contrações musculares muito mais intensas do que as de um treino comum e pode ajudar a reduzir a gordura da região. O bumbum fica mais firme e o abdômen mais definido, num tratamento não invasivo.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 30 min",
      sessoes: "Geralmente 4 sessões, com intervalo de alguns dias",
      beneficios: ["Bumbum mais firme e levantado", "Abdômen mais definido", "Sem tempo de recuperação"],
      cuidados: [
        "Beba bastante água no dia da sessão",
        "Manter atividade física ajuda a prolongar o resultado",
      ],
      foto: "fotos/emsculpt.png",
      fotoInteira: true,
      antesDepois: ["fotos/emsculpt.png"],
      perfil: { musculo: 5, "gluteo-volume": 3, gordura: 3, gradual: 1 },
      evitarSe: ["gestante"],
    },
    {
      id: "velaryan",
      categoria: "corporal",
      nome: "Velaryan",
      resumo: "Protocolo injetável para gordura localizada e flacidez.",
      descricao:
        "O Velaryan é usado em protocolos para tratar gordura localizada e flacidez em áreas como abdômen e costas. A profissional avalia a região e monta o plano de sessões para o seu caso.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 40 min",
      sessoes: "Conforme a avaliação",
      beneficios: ["Contorno corporal mais definido", "Pele mais firme", "Plano feito para a sua necessidade"],
      cuidados: ["Siga as orientações recebidas após a aplicação"],
      foto: "fotos/velaryan-2.jpg",
      antesDepois: ["fotos/velaryan-2.jpg", "fotos/velaryan-1.jpg"],
      perfil: { gordura: 4, "flacidez-corpo": 3, "flacidez-outras": 4, gradual: 2 },
      evitarSe: ["gestante"],
    },
    {
      id: "intradermo-peim",
      categoria: "corporal",
      nome: "Intradermoterapia e PEIM",
      resumo: "Trata gordura localizada e vasinhos nas pernas.",
      descricao:
        "Na intradermoterapia, ativos aplicados com agulhas finas ajudam a reduzir a gordura localizada. No PEIM, uma solução de glicose aplicada nos vasinhos faz com que eles fiquem menos visíveis. A melhora é gradual, ao longo das sessões.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 30 min",
      sessoes: "Varia conforme a área tratada",
      beneficios: ["Pernas com menos vasinhos aparentes", "Redução de medidas na gordura localizada", "Procedimento rápido"],
      cuidados: [
        "Evite sol nas áreas tratadas",
        "Use meia de compressão se for orientada",
        "Evite exercícios intensos no dia",
      ],
      foto: "fotos/peim.jpg",
      fotoInteira: true,
      antesDepois: ["fotos/peim.jpg"],
      perfil: { vasinhos: 5, gordura: 4, gradual: 1 },
      evitarSe: ["gestante"],
    },

    // ---------------- ÍNTIMA ----------------
    {
      id: "emsella",
      categoria: "intima",
      nome: "Emsella",
      resumo: "Fortalece o assoalho pélvico e ajuda nos escapes de urina.",
      descricao:
        "Você se senta na cadeira, vestida, e um campo eletromagnético faz milhares de contrações nos músculos do assoalho pélvico. O tratamento ajuda nos escapes de urina e melhora o tônus da musculatura íntima.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Cerca de 30 min",
      sessoes: "Geralmente 6 sessões, 2 por semana",
      beneficios: ["Menos escapes de urina", "Assoalho pélvico mais forte", "Sem agulhas e sem tirar a roupa"],
      cuidados: ["Você pode voltar às atividades normais logo depois da sessão"],
      foto: null,
      perfil: { incontinencia: 5, "flacidez-intima": 3 },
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
      foto: "fotos/spa-capilar.jpg",
      fotoInteira: true,
      antesDepois: ["fotos/spa-capilar.jpg"],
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
          { texto: "Rosto", detalhe: "Rugas, volume, flacidez, pele", seguir: ["rosto"] },
          { texto: "Corpo", detalhe: "Bumbum, gordura, celulite, vasinhos", seguir: ["corpo"] },
          { texto: "Região íntima", detalhe: "Escapes de urina, ressecamento, flacidez", seguir: ["intimo"] },
          { texto: "Cabelo", detalhe: "Queda, fios finos, couro cabeludo", seguir: ["cabelo"] },
        ],
      },

      rosto: {
        titulo: "O que mais te incomoda no rosto?",
        ajuda: "Pode marcar mais de uma opção.",
        tipo: "varias",
        opcoes: [
          { texto: "Rugas na testa, entre as sobrancelhas ou ao redor dos olhos", seguir: ["rugas"] },
          { texto: "Lábios finos, olheiras ou sulcos", marca: ["volume-facial"] },
          { texto: "Pele flácida ou sem firmeza", marca: ["flacidez"] },
          { texto: "Perda de contorno do rosto", marca: ["contorno"] },
          { texto: "Cravos, oleosidade ou poros abertos", marca: ["acne"] },
          { texto: "Manchas, cicatrizes ou textura irregular", marca: ["pele-textura"] },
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
          { texto: "Quero mais firmeza e definição muscular", detalhe: "Bumbum e abdômen", marca: ["musculo"] },
          { texto: "Gordura localizada", detalhe: "Abdômen, flancos, costas", marca: ["gordura"] },
          { texto: "Flacidez no bumbum ou nas coxas", marca: ["flacidez-corpo"] },
          { texto: "Flacidez em outras áreas", detalhe: "Braços, abdômen, pescoço", marca: ["flacidez-outras"] },
          { texto: "Celulite", marca: ["celulite"] },
          { texto: "Vasinhos nas pernas", marca: ["vasinhos"] },
        ],
      },

      intimo: {
        titulo: "O que você sente na região íntima?",
        ajuda: "Pode marcar mais de uma opção. As respostas não ficam salvas com o seu nome.",
        tipo: "varias",
        opcoes: [
          { texto: "Escapes de urina ao tossir, rir ou fazer exercício", marca: ["incontinencia"] },
          { texto: "Ressecamento ou desconforto", marca: ["ressecamento"] },
          { texto: "Sensação de flacidez", marca: ["flacidez-intima"] },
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
      "volume-facial": "volume nos lábios, olheiras e sulcos",
      flacidez: "flacidez no rosto",
      contorno: "contorno do rosto",
      acne: "cravos e oleosidade",
      "pele-textura": "manchas e textura da pele",
      "gluteo-volume": "volume e contorno do bumbum",
      musculo: "firmeza e definição muscular",
      gordura: "gordura localizada",
      "flacidez-corpo": "flacidez no bumbum e nas coxas",
      "flacidez-outras": "flacidez no corpo",
      celulite: "celulite",
      vasinhos: "vasinhos nas pernas",
      incontinencia: "escapes de urina",
      ressecamento: "ressecamento íntimo",
      "flacidez-intima": "flacidez íntima",
      queda: "queda de cabelo",
      afinamento: "fios finos",
      "couro-cabeludo": "saúde do couro cabeludo",
      "cuidar-cabelo": "fortalecer os fios",
    },
  },
};
