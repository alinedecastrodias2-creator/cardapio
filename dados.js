/* =====================================================================
   DADOS DO CARDÁPIO — edite só este arquivo.
   ---------------------------------------------------------------------
   • clinica: nome e frase que aparecem no topo.
   • categorias: as abas, na ordem em que aparecem. O "id" liga cada
     procedimento à sua aba.
   • procedimentos: um bloco por procedimento.

   Campos de cada procedimento:
     id          texto único, sem espaços (ex.: "limpeza-de-pele")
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
     foto        caminho da imagem (ex.: "fotos/minha-foto.jpg") ou null.
                 Sem foto, o card ganha um visual próprio automaticamente.
     destaque    opcional: true mostra a etiqueta "Mais procurado"
     perfil      liga o procedimento ao questionário: cada palavra-chave
                 recebe um peso. Ex.: { manchas: 3, "sem-recuperacao": -2 }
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
    destaques: [],
    // Primeiro slide. Para não mostrar promoção, deixe titulo: "".
    promocao: {
      titulo: "Promoção do mês",
      texto: "Limpeza de pele + hidratação intensiva por R$ 350",
      procedimento: "limpeza-de-pele", // opcional: usa a foto deste procedimento
    },
  },

  // Área da equipe: segure o nome da clínica, no topo, por 3 segundos e
  // digite o PIN. Lá ficam os números de uso e o botão do modo quiosque.
  // Troque o PIN antes de colocar o tablet na recepção.
  equipe: { pin: "1507" },

  // Modo quiosque: tela cheia, botão voltar bloqueado, sem zoom e sem o
  // menu do toque longo. Dá para pausar pela área da equipe.
  // Vale só para tablets e computadores; em celulares fica sempre desligado.
  quiosque: { ativo: true },

  categorias: [
    { id: "facial", nome: "Facial" },
    { id: "injetaveis", nome: "Injetáveis" },
    { id: "corporal", nome: "Corporal" },
    { id: "tecnologias", nome: "Tecnologias" },
  ],

  procedimentos: [
    // ---------------- FACIAL ----------------
    {
      id: "limpeza-de-pele",
      categoria: "facial",
      nome: "Limpeza de pele profunda",
      resumo: "Extração, esfoliação e máscara calmante.",
      descricao:
        "Remove cravos, impurezas e células mortas, desobstrui os poros e devolve o viço da pele. Finaliza com máscara calmante e protetor solar.",
      preco: 220,
      duracao: "75 min",
      sessoes: "1 sessão por mês",
      beneficios: ["Poros mais limpos", "Pele mais uniforme", "Melhor absorção de cosméticos"],
      cuidados: ["Evite maquiagem por 12 horas", "Use protetor solar diariamente"],
      perfil: { acne: 3, poros: 3, cuidar: 2, hidratacao: 1, "sem-recuperacao": 1 },
      foto: "fotos/limpeza-de-pele.png",
      destaque: true,
    },
    {
      id: "peeling-quimico",
      categoria: "facial",
      nome: "Peeling químico",
      resumo: "Renovação da pele com ácidos de uso profissional.",
      descricao:
        "Aplicação controlada de ácidos que estimulam a renovação celular, suavizando manchas, linhas finas e marcas de acne.",
      preco: 380,
      aPartirDe: true,
      duracao: "40 min",
      sessoes: "3 a 6 sessões",
      beneficios: ["Clareia manchas", "Suaviza linhas finas", "Textura mais lisa"],
      cuidados: ["Não se exponha ao sol por 7 dias", "Hidrate a pele várias vezes ao dia"],
      perfil: { manchas: 2, "manchas-sol": 3, melasma: 2, cicatrizes: 2, acne: 1, "rugas-paradas": 1, gradual: 1, "sem-recuperacao": -3 },
      evitarSe: ["gestante", "bronzeado"],
      foto: null,
    },
    {
      id: "microagulhamento",
      categoria: "facial",
      nome: "Microagulhamento",
      resumo: "Estímulo de colágeno com microagulhas.",
      descricao:
        "Microperfurações controladas ativam a produção natural de colágeno e elastina, melhorando cicatrizes, poros dilatados e firmeza.",
      preco: 450,
      duracao: "60 min",
      sessoes: "3 sessões, a cada 30 dias",
      beneficios: ["Melhora cicatrizes de acne", "Reduz poros", "Pele mais firme"],
      cuidados: ["Pele avermelhada por até 48 horas", "Evite ácidos por 5 dias"],
      perfil: { cicatrizes: 4, poros: 2, flacidez: 1, "rugas-paradas": 1, gradual: 1, "sem-recuperacao": -3 },
      evitarSe: ["gestante"],
      foto: null,
    },
    {
      id: "hidratacao-facial",
      categoria: "facial",
      nome: "Hidratação intensiva",
      resumo: "Máscaras e ativos para pele desidratada.",
      descricao:
        "Protocolo com ácido hialurônico tópico, vitaminas e massagem facial para recuperar a hidratação e o brilho da pele.",
      preco: 180,
      duracao: "50 min",
      sessoes: "Sessão avulsa",
      beneficios: ["Pele hidratada e luminosa", "Alívio da sensação de repuxar"],
      perfil: { hidratacao: 3, cuidar: 3, "labios-hidratar": 1, imediato: 1, "sem-recuperacao": 1 },
      foto: "fotos/hidratacao-facial.png",
    },

    // ---------------- INJETÁVEIS ----------------
    {
      id: "toxina-botulinica",
      categoria: "injetaveis",
      nome: "Toxina botulínica",
      resumo: "Suaviza rugas de expressão da testa e olhos.",
      descricao:
        "Relaxa temporariamente os músculos responsáveis pelas rugas dinâmicas da testa, entre as sobrancelhas e ao redor dos olhos, com resultado natural.",
      preco: 1200,
      aPartirDe: true,
      duracao: "30 min",
      sessoes: "Efeito de 4 a 6 meses",
      beneficios: ["Rugas suavizadas", "Aspecto descansado", "Prevenção de novas linhas"],
      cuidados: ["Não deite por 4 horas", "Evite atividade física no mesmo dia"],
      perfil: { "rugas-expressao": 4, prevencao: 3, "rugas-paradas": 1 },
      evitarSe: ["gestante"],
      foto: null,
      destaque: true,
    },
    {
      id: "preenchimento-labial",
      categoria: "injetaveis",
      nome: "Preenchimento labial",
      resumo: "Volume e contorno com ácido hialurônico.",
      descricao:
        "Ácido hialurônico aplicado para definir o contorno, hidratar e dar volume aos lábios respeitando as proporções do rosto.",
      preco: 1500,
      duracao: "45 min",
      sessoes: "Efeito de 8 a 12 meses",
      beneficios: ["Contorno definido", "Lábios hidratados", "Resultado imediato"],
      cuidados: ["Inchaço leve nos primeiros dias", "Evite calor intenso por 48 horas"],
      perfil: { "labios-volume": 4, "labios-contorno": 4, "labios-hidratar": 1, imediato: 2 },
      evitarSe: ["gestante"],
      foto: "fotos/preenchimento-labial.png",
    },
    {
      id: "bioestimulador",
      categoria: "injetaveis",
      nome: "Bioestimulador de colágeno",
      resumo: "Firmeza gradual para rosto e corpo.",
      descricao:
        "Substância que estimula o próprio organismo a produzir colágeno, melhorando a flacidez de forma progressiva e duradoura.",
      preco: 2400,
      aPartirDe: true,
      duracao: "60 min",
      sessoes: "2 sessões, a cada 60 dias",
      beneficios: ["Melhora a flacidez", "Resultado natural e progressivo", "Duração de até 2 anos"],
      perfil: { flacidez: 3, "flacidez-corpo": 2, "rugas-paradas": 2, gradual: 2 },
      evitarSe: ["gestante"],
      foto: null,
    },
    {
      id: "skinbooster",
      categoria: "injetaveis",
      nome: "Skinbooster",
      resumo: "Hidratação profunda injetável.",
      descricao:
        "Microinjeções de ácido hialurônico não reticulado que hidratam a pele de dentro para fora e melhoram a qualidade da pele.",
      preco: 1100,
      duracao: "40 min",
      sessoes: "3 sessões, a cada 30 dias",
      beneficios: ["Pele viçosa", "Melhora linhas finas", "Textura uniforme"],
      perfil: { hidratacao: 3, "labios-hidratar": 2, "rugas-paradas": 1, gradual: 1 },
      evitarSe: ["gestante"],
      foto: null,
    },
    {
      id: "harmonizacao",
      categoria: "injetaveis",
      nome: "Harmonização facial",
      resumo: "Plano completo e personalizado.",
      descricao:
        "Combinação de procedimentos definida em avaliação para equilibrar as proporções do rosto. O valor depende do plano indicado.",
      preco: null,
      precoTexto: "Sob avaliação",
      duracao: "Avaliação de 40 min",
      sessoes: "Conforme o plano",
      beneficios: ["Plano feito para o seu rosto", "Etapas e valores explicados na consulta"],
      perfil: { flacidez: 1, "rugas-paradas": 1, "rugas-expressao": 1, "labios-contorno": 1, contorno: 3 },
      evitarSe: ["gestante"],
      foto: null,
    },

    // ---------------- CORPORAL ----------------
    {
      id: "drenagem",
      categoria: "corporal",
      nome: "Drenagem linfática",
      resumo: "Massagem que reduz inchaço e retenção.",
      descricao:
        "Movimentos suaves e ritmados que estimulam o sistema linfático, reduzindo o inchaço e a sensação de pernas pesadas.",
      preco: 160,
      duracao: "60 min",
      sessoes: "Pacote de 10 com desconto",
      beneficios: ["Menos inchaço", "Sensação de leveza", "Auxilia no pós-operatório"],
      perfil: { inchaco: 4, cuidar: 2, celulite: 1, "sem-recuperacao": 1 },
      foto: "fotos/drenagem.png",
      destaque: true,
    },
    {
      id: "massagem-modeladora",
      categoria: "corporal",
      nome: "Massagem modeladora",
      resumo: "Manobras firmes para contorno corporal.",
      descricao:
        "Massagem vigorosa que ativa a circulação e ajuda a melhorar o contorno do abdômen, culotes e coxas.",
      preco: 170,
      duracao: "50 min",
      sessoes: "10 sessões",
      beneficios: ["Contorno mais definido", "Melhora a circulação"],
      perfil: { gordura: 2, celulite: 2, inchaco: 1, "sem-recuperacao": 1 },
      foto: null,
    },
    {
      id: "enzimas",
      categoria: "corporal",
      nome: "Enzimas para gordura localizada",
      resumo: "Aplicação de ativos lipolíticos.",
      descricao:
        "Microaplicações de enzimas que ajudam a reduzir gordura localizada em áreas como abdômen, flancos e papada.",
      preco: 350,
      aPartirDe: true,
      duracao: "30 min",
      sessoes: "4 a 6 sessões",
      beneficios: ["Reduz medidas", "Procedimento rápido"],
      perfil: { gordura: 4, celulite: 1 },
      evitarSe: ["gestante"],
      foto: null,
    },
    {
      id: "esfoliacao-corporal",
      categoria: "corporal",
      nome: "Esfoliação e hidratação corporal",
      resumo: "Pele macia da cabeça aos pés.",
      descricao:
        "Esfoliação com sais e óleos seguida de hidratação profunda com manteigas vegetais. Ótima antes de eventos.",
      preco: 200,
      duracao: "70 min",
      sessoes: "Sessão avulsa",
      beneficios: ["Pele macia", "Remove células mortas", "Momento de relaxamento"],
      perfil: { "pele-corpo": 4, cuidar: 2, imediato: 1, "sem-recuperacao": 1 },
      foto: null,
    },

    // ---------------- TECNOLOGIAS ----------------
    {
      id: "depilacao-laser",
      categoria: "tecnologias",
      nome: "Depilação a laser",
      resumo: "Redução definitiva dos pelos.",
      descricao:
        "Laser de diodo que atinge o folículo e reduz os pelos de forma progressiva. Valor por área; axilas como referência.",
      preco: 120,
      aPartirDe: true,
      duracao: "15 a 60 min",
      sessoes: "8 a 10 sessões",
      beneficios: ["Fim da irritação da lâmina", "Pele lisa por mais tempo"],
      cuidados: ["Raspe a área 1 dia antes", "Não tome sol 15 dias antes e depois"],
      perfil: { pelos: 5, "sem-recuperacao": 1 },
      evitarSe: ["gestante", "bronzeado"],
      foto: null,
    },
    {
      id: "radiofrequencia",
      categoria: "tecnologias",
      nome: "Radiofrequência",
      resumo: "Calor controlado contra a flacidez.",
      descricao:
        "Aquece as camadas profundas da pele para contrair as fibras de colágeno e estimular novas, tratando a flacidez de rosto e corpo.",
      preco: 250,
      duracao: "40 min",
      sessoes: "6 a 10 sessões",
      beneficios: ["Pele mais firme", "Sem tempo de recuperação"],
      perfil: { flacidez: 2, "flacidez-corpo": 3, celulite: 2, gradual: 1, "sem-recuperacao": 2 },
      foto: null,
    },
    {
      id: "laser-manchas",
      categoria: "tecnologias",
      nome: "Laser para manchas",
      resumo: "Clareia melasma e manchas de sol.",
      descricao:
        "Tecnologia que fragmenta o pigmento das manchas e uniformiza o tom da pele. Indicado após avaliação do tipo de mancha.",
      preco: 600,
      aPartirDe: true,
      duracao: "30 min",
      sessoes: "4 a 6 sessões",
      beneficios: ["Tom de pele uniforme", "Clareia manchas solares"],
      cuidados: ["Protetor solar a cada 3 horas", "Evite sol por 15 dias"],
      perfil: { "manchas-sol": 4, melasma: 3, manchas: 3, "sem-recuperacao": -1 },
      evitarSe: ["gestante", "bronzeado"],
      foto: null,
    },
    {
      id: "ultrassom-microfocado",
      categoria: "tecnologias",
      nome: "Ultrassom microfocado",
      resumo: "Efeito lifting sem cortes.",
      descricao:
        "Energia focada nas camadas profundas que sustentam a pele, promovendo um efeito lifting gradual no rosto e pescoço.",
      preco: 2800,
      aPartirDe: true,
      duracao: "60 a 90 min",
      sessoes: "Sessão única por ano",
      beneficios: ["Contorno facial redefinido", "Resultado progressivo em 90 dias"],
      perfil: { flacidez: 4, contorno: 2, "rugas-paradas": 1, gradual: 2 },
      evitarSe: ["gestante"],
      foto: null,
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
       (ex.: "Indicado para: manchas de sol e melasma").
     =================================================================== */
  questionario: {
    inicio: "area",
    maxIndicados: 4, // quantos aparecem como "mais indicados"

    perguntas: {
      area: {
        titulo: "O que você quer cuidar?",
        ajuda: "Pode marcar mais de uma opção.",
        tipo: "varias",
        proxima: "recuperacao",
        opcoes: [
          { texto: "Rosto", detalhe: "Rugas, manchas, acne, lábios, firmeza", seguir: ["rosto"] },
          { texto: "Corpo", detalhe: "Gordura localizada, inchaço, celulite", seguir: ["corpo"] },
          { texto: "Pelos", detalhe: "Quero me livrar da lâmina e da cera", marca: ["pelos"] },
          { texto: "Um momento para mim", detalhe: "Relaxar e cuidar da pele", marca: ["cuidar"] },
        ],
      },

      rosto: {
        titulo: "O que mais te incomoda no rosto?",
        ajuda: "Pode marcar mais de uma opção.",
        tipo: "varias",
        opcoes: [
          { texto: "Rugas e linhas", seguir: ["rugas"] },
          { texto: "Manchas", seguir: ["manchas"] },
          { texto: "Pele flácida ou caída", marca: ["flacidez"] },
          { texto: "Cravos, espinhas ou poros abertos", marca: ["acne", "poros"] },
          { texto: "Marcas de acne", marca: ["cicatrizes"] },
          { texto: "Pele opaca ou ressecada", marca: ["hidratacao"] },
          { texto: "Lábios", seguir: ["labios"] },
          { texto: "Contorno e proporções do rosto", marca: ["contorno"] },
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

      manchas: {
        titulo: "Como são essas manchas?",
        tipo: "uma",
        opcoes: [
          { texto: "Manchas de sol ou sardas", marca: ["manchas-sol"] },
          { texto: "Manchas escuras na testa, buço ou bochechas", detalhe: "Costumam piorar com sol e calor", marca: ["melasma"] },
          { texto: "Não sei dizer", marca: ["manchas"] },
        ],
      },

      labios: {
        titulo: "O que você gostaria nos lábios?",
        tipo: "uma",
        opcoes: [
          { texto: "Mais volume", marca: ["labios-volume"] },
          { texto: "Contorno mais definido", marca: ["labios-contorno"] },
          { texto: "Só deixar mais hidratados", marca: ["labios-hidratar"] },
        ],
      },

      corpo: {
        titulo: "O que mais te incomoda no corpo?",
        ajuda: "Pode marcar mais de uma opção.",
        tipo: "varias",
        opcoes: [
          { texto: "Gordura localizada", marca: ["gordura"] },
          { texto: "Inchaço ou pernas pesadas", marca: ["inchaco"] },
          { texto: "Celulite", marca: ["celulite"] },
          { texto: "Pele flácida", marca: ["flacidez-corpo"] },
          { texto: "Pele áspera ou ressecada", marca: ["pele-corpo"] },
        ],
      },

      recuperacao: {
        titulo: "Depois do procedimento, tudo bem a pele ficar vermelha por alguns dias?",
        tipo: "uma",
        preferencia: true,
        proxima: "resultado",
        opcoes: [
          { texto: "Sim, sem problema" },
          { texto: "Prefiro voltar à rotina no mesmo dia", marca: ["sem-recuperacao"] },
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
        titulo: "Alguma destas situações vale para você agora?",
        ajuda: "Assim deixamos de fora o que não é indicado neste momento.",
        tipo: "varias",
        preferencia: true,
        opcoes: [
          { texto: "Estou grávida ou amamentando", marca: ["gestante"] },
          { texto: "Tomei sol forte nos últimos dias", marca: ["bronzeado"] },
          { texto: "Nenhuma", sozinha: true },
        ],
      },
    },

    rotulos: {
      acne: "cravos e espinhas",
      poros: "poros abertos",
      cicatrizes: "marcas de acne",
      hidratacao: "pele ressecada",
      flacidez: "flacidez no rosto",
      contorno: "contorno do rosto",
      "rugas-expressao": "rugas de expressão",
      "rugas-paradas": "rugas e linhas finas",
      prevencao: "prevenir rugas",
      manchas: "manchas",
      "manchas-sol": "manchas de sol",
      melasma: "melasma",
      "labios-volume": "volume nos lábios",
      "labios-contorno": "contorno dos lábios",
      "labios-hidratar": "lábios ressecados",
      gordura: "gordura localizada",
      inchaco: "inchaço",
      celulite: "celulite",
      "flacidez-corpo": "flacidez no corpo",
      "pele-corpo": "pele do corpo",
      pelos: "remover pelos",
      cuidar: "um momento para você",
    },
  },
};
