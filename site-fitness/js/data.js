// Conteúdo informativo por faixa de IMC (orientações gerais, sem dietas prescritas)
const FAIXAS = {
  abaixo: {
    nome: "Abaixo do peso", faixa: "< 18,5", objetivo: "Ganhar peso com segurança", cor: "acc",
    acoes: ["Procure um médico para avaliar a causa.", "Divida a alimentação em refeições regulares.", "Inclua treinos de força para ganhar massa."],
    alimentacao: ["Não pule refeições, principalmente o café da manhã.", "Priorize alimentos nutritivos e energéticos: arroz, batata, ovos, castanhas e azeite.", "Inclua proteína e laticínios nas refeições principais."],
    casa: [["Agachamento leve","Pernas, sem carga"],["Flexão na parede","Peito e braços"],["Prancha com apoio","Core"],["Caminhada leve","Condicionamento"],["Alongamento","Mobilidade"]],
    academia: [["Leg press leve","Pernas, com carga baixa"],["Supino com halteres leves","Peito"],["Puxada na polia","Costas"],["Máquina de remada","Costas e postura"],["Esteira leve","Condicionamento"]],
    treinos: ["Musculação ou exercícios com o próprio peso, 2 a 3 vezes por semana.", "Caminhada leve, sem excesso de cardio.", "Descanso entre os treinos para recuperar a musculatura."],
    ganhar: "Ganhar peso de forma gradual, com alimentação nutritiva e treinos de força, é o caminho. Evite ganhar peso às pressas.",
    atencao: "Procure um médico para investigar a causa, principalmente se a perda de peso não for intencional."
  },
  normal: {
    nome: "Peso normal", faixa: "18,5 a 24,9", objetivo: "Manter o peso", cor: "blue",
    acoes: ["Mantenha uma alimentação variada e equilibrada.", "Faça atividade física todos os dias.", "Acompanhe seu peso com calma, sem obsessão."],
    alimentacao: ["Monte o prato com grãos integrais, legumes, verduras e frutas.", "Inclua proteína em todas as refeições, como ovos, feijão, peixes ou carnes magras.", "Use ultraprocessados com moderação e prefira água para se hidratar."],
    casa: [["Agachamento","Pernas e glúteos"],["Flexão de braço","Peito, ombros e braços"],["Prancha","Core e postura"],["Afundo","Pernas e equilíbrio"],["Caminhada rápida","Condicionamento"]],
    academia: [["Leg press","Pernas"],["Supino na máquina","Peito"],["Puxada na polia","Costas"],["Remada","Costas e postura"],["Esteira ou bicicleta","Condicionamento"]],
    treinos: ["Atividade moderada por pelo menos 150 minutos por semana, como caminhada rápida.", "Treinos de força 2 vezes por semana, para os principais grupos musculares.", "Alongamento e descanso adequado entre os treinos."],
    ganhar: "Seu IMC está na faixa de referência. Não é preciso ganhar nem perder peso só pelo número. Foque na disposição, na composição corporal e nos exames de rotina.",
    atencao: "Mantenha check-ups anuais e avaliações de rotina com um médico."
  },
  sobrepeso: {
    nome: "Sobrepeso", faixa: "25 a 29,9", objetivo: "Perder peso gradualmente", cor: "blue2",
    acoes: ["Reduza ultraprocessados, doces e bebidas açucaradas.", "Aumente a atividade física aos poucos.", "Faça exames de rotina e converse com um médico."],
    alimentacao: ["Priorize vegetais, frutas, feijão e grãos integrais.", "Reduza refrigerantes, frituras e ultraprocessados.", "Coma com calma e pare quando estiver satisfeito.", "Um nutricionista ajuda a montar um plano individual."],
    casa: [["Caminhada em ritmo moderado","150 min por semana"],["Agachamento com apoio","Pernas e glúteos"],["Prancha","Core e postura"],["Subir escadas","Condicionamento"],["Afundo apoiado","Pernas e equilíbrio"]],
    academia: [["Bicicleta ergométrica","Condicionamento, sem impacto"],["Leg press","Pernas"],["Puxada na polia","Costas"],["Remada sentada","Costas e postura"],["Esteira em ritmo moderado","Condicionamento"]],
    treinos: ["Caminhada ou bicicleta por 150 minutos por semana, em ritmo moderado.", "Treinos de força 2 vezes por semana para preservar a musculatura.", "Aumente a intensidade aos poucos."],
    ganhar: "Perder peso em ritmo gradual, com reeducação alimentar e atividade física regular, costuma trazer resultados mais duradouros.",
    atencao: "Verifique pressão, glicemia e colesterol com um médico, pois o excesso de peso pode afetar esses valores."
  },
  obesidade: {
    nome: "Obesidade", faixa: "30 ou mais", objetivo: "Reduzir peso com acompanhamento", cor: "dark",
    acoes: ["Procure um médico antes de iniciar mudanças.", "Busque acompanhamento com nutricionista e educador físico.", "Comece com mudanças pequenas e constantes."],
    alimentacao: ["Procure um plano alimentar individual, feito por nutricionista.", "Evite dietas da moda e restrições extremas.", "Foque em hábitos: refeições regulares, menos ultraprocessados e mais água."],
    casa: [["Caminhada leve","Início gradual"],["Elevação de panturrilha","Pernas"],["Prancha com apoio de joelhos","Core"],["Alongamento","Mobilidade"],["Exercícios sentados","Força sem impacto"]],
    academia: [["Bicicleta ergométrica","Baixo impacto"],["Leg press leve","Pernas"],["Puxada na polia leve","Costas"],["Esteira em ritmo leve","Condicionamento"],["Hidroginástica ou natação","Se disponível"]],
    treinos: ["Comece com atividades leves, como caminhada, natação ou bicicleta.", "Progrida aos poucos, com orientação de um educador físico.", "Inclua força 2 vezes por semana quando estiver adaptado."],
    ganhar: "A redução de peso deve ser feita com acompanhamento de médico, nutricionista e educador físico, com um plano individual.",
    atencao: "Existem tratamentos médicos para a obesidade, e eles devem ser avaliados por um profissional."
  }
};

const TOPICOS = [
  ["Alimentação equilibrada", "Como montar refeições variadas e reduzir ultraprocessados.", [
    "Uma alimentação equilibrada combina grupos diferentes de alimentos em cada refeição: grãos integrais, legumes, verduras, frutas, feijão e uma fonte de proteína. Essa variedade ajuda o corpo a receber vitaminas, minerais e energia de forma constante.",
    "Ultraprocessados, como biscoitos recheados, refrigerantes e embutidos, costumam ter muito açúcar, sal e gordura e pouca fibra. Não é preciso eliminá-los, mas reduzir a frequência já faz diferença. Prefira preparar a comida em casa sempre que possível e observe como você se sente depois das refeições."
  ]],
  ["Atividade física", "Como encaixar o movimento na rotina, mesmo com pouco tempo.", [
    "A atividade física não precisa começar com treinos longos. Caminhar até o trabalho, subir escadas, fazer pausas para se mover e dançar em casa já contam como movimento e ajudam a melhorar a disposição.",
    "A recomendação geral para adultos é de cerca de 150 minutos de atividade moderada por semana, distribuídos em vários dias, além de exercícios de força pelo menos duas vezes por semana. Comece com o que cabe na sua rotina e aumente aos poucos."
  ]],
  ["Treinos em casa", "Exercícios com o próprio peso para começar sem equipamentos.", [
    "Treinos com o próprio peso são uma boa forma de começar, porque não exigem equipamentos nem academia. Agachamento, flexão de braço, prancha e afundo trabalham pernas, peito, braços e core.",
    "Para progredir, aumente as repetições ou o tempo de execução, diminua o descanso entre as séries ou escolha variações mais difíceis. Faça o movimento com calma e controle, e pare se sentir dor. Se tiver alguma condição de saúde, converse com um médico antes de começar."
  ]],
  ["Treinos na academia", "Como organizar a rotina e pedir orientação no início.", [
    "Na academia, a principal dúvida costuma ser por onde começar. Uma boa ideia é pedir uma avaliação com um educador físico, que pode indicar máquinas, cargas iniciais e a frequência ideal para o seu objetivo.",
    "Organize a rotina em dias fixos, com treinos para os principais grupos musculares, e anote as cargas usadas. Assim fica fácil ver a evolução e ajustar o treino com segurança ao longo das semanas."
  ]],
  ["Hidratação", "Sinais de sede, dicas para beber água e formas de variar.", [
    "A sede é um sinal de que o corpo precisa de água, mas ela aparece quando a hidratação já está baixa. Urina clara e de cor amarelo-claro costuma indicar boa hidratação. Beber água ao longo do dia é mais eficiente do que beber muito de uma vez.",
    "Se a água não agrada, experimente adicionar rodelas de limão, pepino ou hortelã, ou prefira água com gás. Frutas e verduras também ajudam, porque têm bastante água na composição. Em dias de calor ou de treino, aumente a ingestão."
  ]],
  ["Descanso e sono", "Por que dormir bem influencia energia, humor e recuperação.", [
    "Durante o sono, o corpo recupera músculos, consolida a memória e regula hormônios ligados à fome e ao humor. Dormir mal pode aumentar o cansaço, a irritabilidade e a vontade de comer alimentos calóricos.",
    "Para melhorar o sono, mantenha horários regulares para dormir e acordar, reduza telas antes de deitar e evite cafeína no fim da tarde. Se o problema persistir por semanas, procure um médico."
  ]]
];

const FRASES = [
  "Pequenas escolhas repetidas todos os dias mudam a sua história.",
  "Constância vale mais do que perfeição.",
  "A constância vence a intensidade.",
  "Você não precisa ser perfeito, só precisa começar."
];

/* ===== Conceitos de alimentação (educativo, sem prescrição) ===== */
const CONCEITOS = [
  {
    id: "proteina", nome: "Proteína", tag: "Constrói e repara",
    resumo: "O tijolo do corpo: constrói músculos, pele, cabelos, enzimas e anticorpos.",
    oQueE: "A proteína é um macronutriente formado por aminoácidos — pequenas peças que o corpo usa para construir e reparar tecidos. Diferente do carboidrato, ela não serve principalmente como 'combustível rápido': serve para manter e renovar as estruturas do corpo.",
    servePara: ["Construir e manter músculos e ossos", "Reparar pele, unhas e cabelos", "Formar anticorpos (sistema imunológico) e enzimas", "Ajudar na saciedade depois das refeições"],
    ondeEncontrar: ["Carnes magras, frango e peixes", "Ovos, leite, queijos e iogurtes", "Feijão, lentilha, grão-de-bico e soja (tofu)", "Castanhas e sementes (em menor quantidade)"],
    dica: "Distribua uma fonte de proteína em pelo menos 2 das principais refeições do dia, em vez de concentrar tudo no almoço.",
    exemplo: "Arroz com feijão já é um clássico: juntos, eles fornecem aminoácidos que se complementam.",
    macro: "≈ 4 kcal por grama"
  },
  {
    id: "carboidrato", nome: "Carboidrato", tag: "Energia principal",
    resumo: "A fonte de energia preferida do corpo — é o que vira glicose para cérebro e músculos.",
    oQueE: "Carboidrato é o macronutriente que o corpo transforma em glicose, a forma mais rápida de energia. Ele não é 'vilão': sem ele, o corpo usa proteína como energia (e ela foi feita para construir, não para queimar).",
    servePara: ["Fornecer energia imediata para cérebro e músculos", "Poupar a proteína para sua função de construção", "Alimentar as bactérias boas do intestino (via fibras)"],
    ondeEncontrar: ["Arroz, batata, mandioca e milho", "Pães, massas e aveia (prefira integrais)", "Frutas: banana, maçã, laranja, manga", "Feijões e lentilha"],
    dica: "Prefira carboidratos integrais e naturais no dia a dia: eles têm mais fibra, saciam por mais tempo e evitam picos rápidos de fome.",
    exemplo: "Batata-doce no lugar do pão branco no café da manhã muda completamente a sua energia até o almoço.",
    macro: "≈ 4 kcal por grama"
  },
  {
    id: "gordura", nome: "Gorduras (lipídios)", tag: "Energia concentrada",
    resumo: "Reserva de energia e proteção: hormônios, cérebro e absorção de vitaminas dependem dela.",
    oQueE: "Gordura é o macronutriente mais calórico por grama — por isso pequenas porções já satisfazem. Mas ela é essencial: forma membranas das células, produz hormônios e ajuda a absorver as vitaminas A, D, E e K.",
    servePara: ["Guardar energia para momentos de esforço", "Produzir hormônios e proteger órgãos", "Absorver vitaminas lipossolúveis (A, D, E, K)", "Dar saciedade e sabor às refeições"],
    ondeEncontrar: ["Azeite de oliva e óleos vegetais", "Abacate, castanhas e sementes", "Peixes como salmão, sardinha e atum", "Manteiga, queijos e carnes (com moderação)"],
    dica: "Troque fritura por preparos grelhados/assados e use azeite com parcimônia: 1 fio já muda o sabor sem pesar o prato.",
    exemplo: "Uma colher de azeite na salada ajuda o corpo a aproveitar melhor o beta-caroteno da cenoura.",
    macro: "≈ 9 kcal por grama"
  },
  {
    id: "fibra", nome: "Fibras", tag: "Saciedade e intestino",
    resumo: "Parte dos alimentos que não digerimos — e que mantém intestino e saciedade em dia.",
    oQueE: "As fibras são um tipo de carboidrato que o intestino não digere. Em vez de virar energia, elas alimentam as bactérias boas, formam bolo fecal e retardam a absorção do açúcar — por isso refeições ricas em fibra seguram a fome por mais tempo.",
    servePara: ["Regular o funcionamento do intestino", "Aumentar a saciedade (comer menos sem perceber)", "Reduzir picos de glicose após comer", "Ajudar no controle do colesterol"],
    ondeEncontrar: ["Feijão, lentilha e grão-de-bico", "Aveia, linhaça e chia", "Frutas com casca e bagaço", "Verduras, legumes e milho"],
    dica: "Aumente a fibra aos poucos e beba mais água junto: fibra sem água pode causar desconforto intestinal.",
    exemplo: "Trocar arroz branco por integral e adicionar feijão pode dobrar a fibra do almoço sem mudar o gosto.",
    macro: "Não fornece energia direta"
  },
  {
    id: "micronutrientes", nome: "Vitaminas e minerais", tag: "Micronutrientes",
    resumo: "Pequenas quantidades, grandes funções: imunidade, ossos, sangue e energia celular.",
    oQueE: "Vitaminas e minerais são micronutrientes: precisamos de gramas ou miligramas por dia, mas sem eles o corpo para. Cada um tem um papel — ferro no sangue, cálcio nos ossos, vitamina C na imunidade, potássio na pressão arterial.",
    servePara: ["Manter o sistema imunológico ativo", "Formar sangue, ossos e dentes fortes", "Produzir energia dentro das células", "Proteger as células do envelhecimento precoce"],
    ondeEncontrar: ["Frutas e verduras coloridas (cada cor, nutrientes diferentes)", "Ovos, laticínios e carnes magras", "Castanhas, sementes e folhas verde-escuras", "Peixes de água salgada (ômega-3 e iodo)"],
    dica: "Regra prática: quanto mais cores diferentes no prato, maior a variedade de micronutrientes. Comece pelo arco-íris.",
    exemplo: "Folhas verde-escuras + laranja/limão no tempero: a vitamina C ajuda a absorver o ferro das folhas.",
    macro: "Sem calorias — valor está na função"
  },
  {
    id: "agua", nome: "Água", tag: "Hidratação",
    resumo: "O nutriente mais esquecido: transporta tudo, regula a temperatura e evita a falsa fome.",
    oQueE: "A água é o maior componente do corpo (cerca de 60%). Ela transporta nutrientes e oxigênio, regula a temperatura, lubrifica articulações e elimina toxinas pelo rim. Não tem calorias — e mesmo assim afeta energia, foco e até o apetite.",
    servePara: ["Transportar nutrientes para as células", "Regular a temperatura do corpo", "Manter o intestino funcionando", "Evitar confusão entre sede e fome"],
    ondeEncontrar: ["Água pura (a melhor opção)", "Frutas e verduras (melancia, laranja, pepino)", "Leite, sopas e sucos naturais sem açúcar", "Chás sem açúcar"],
    dica: "Deixe uma garrafa visível e beba ao longo do dia, não tudo de uma vez. Urina amarelo-claro é o sinal de boa hidratação.",
    exemplo: "Sentiu vontade de beliscar às 16h? Beba um copo de água e espere 10 minutos antes de decidir comer.",
    macro: "0 kcal — hidratação não é caloria"
  }
];

/* ===== Pratos prontos (valores aproximados por porção) ===== */
/* sabor: perfil de gosto culinário | restricoes: chaves dos filtros */
const PRATOS = [
  { id:"frango-brasil", foto:"https://images.pexels.com/photos/37354295/pexels-photo-37354295.jpeg?auto=compress&cs=tinysrgb&w=900", ref:"Guia Alimentar/MS + fórmula PF da Panelinha", nome:"Frango grelhado, arroz integral, feijão carioca e legumes", cozinha:"Brasileira", sabor:"Caseiro e temperado", tempo:35, dificuldade:"Fácil", kcal:620, proteina:42, carboidrato:68, gordura:16, tags:["Rico em proteína","Completo"], restricoes:["sem-lactose"], conceitos:["proteina","carboidrato","fibra"], cor:"g-brasil",
    ingredientes:["150 g de peito de frango grelhado","1 xícara de arroz integral cozido","3/4 xícara de feijão carioca","1 xícara de legumes salteados (cenoura, vagem, abobrinha)","Fio de azeite, alho, limão e ervas"],
    preparo:["Tempere o frango com alho, sal, limão e ervas por 10 min; grelhe até dourar.","Cozinhe o arroz integral e o feijão como de costume.","Salteie os legumes rapidamente no azeite, mantendo-os crocantes.","Monte o prato: metade vegetais, um quarto proteína, um quarto arroz/feijão."] },
  { id:"salmao-med", foto:"https://images.pexels.com/photos/3490368/pexels-photo-3490368.jpeg?auto=compress&cs=tinysrgb&w=900", ref:"Bowls de salmão estilo Sweetgreen", nome:"Salmão assado com quinoa, aspargos e limão", cozinha:"Mediterrânea", sabor:"Leve e fresco", tempo:30, dificuldade:"Médio", kcal:540, proteina:38, carboidrato:42, gordura:22, tags:["Ômega-3","Leve"], restricoes:["sem-gluten","sem-lactose"], conceitos:["proteina","gordura","micronutrientes"], cor:"g-med",
    ingredientes:["1 posta de salmão (150 g)","3/4 xícara de quinoa cozida","Aspargos ou brócolis no vapor","Raspas e suco de limão, azeite e endro"],
    preparo:["Asse o salmão por 15 min a 200 °C com limão e azeite.","Cozinhe a quinoa até abrir os grãos.","Sirva o salmão sobre a quinoa, com os vegetais ao lado."] },
  { id:"bowl-tofu", foto:"https://images.pexels.com/photos/4828098/pexels-photo-4828098.jpeg?auto=compress&cs=tinysrgb&w=900", ref:"Poké/bowls estilo Boali e Sweetgreen", nome:"Bowl asiático de tofu, arroz e legumes no vapor", cozinha:"Asiática", sabor:"Umami e leve", tempo:25, dificuldade:"Fácil", kcal:480, proteina:24, carboidrato:62, gordura:14, tags:["Vegetariano","Vegano"], restricoes:["vegetariano","vegano","sem-lactose"], conceitos:["proteina","fibra","micronutrientes"], cor:"g-asia",
    ingredientes:["150 g de tofu em cubos grelhado","1 xícara de arroz cozido","Brócolis, cenoura e edamame no vapor","Shoyu com moderação, gengibre e gergelim"],
    preparo:["Grelhe o tofu em frigideira antiaderente até dourar.","Cozinhe os legumes no vapor, ainda crocantes.","Monte o bowl e finalize com molho de shoyu, gengibre e gergelim."] },
  { id:"tacos-mex", foto:"https://images.pexels.com/photos/38932103/pexels-photo-38932103.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Tacos de frango com guacamole e vinagrete", cozinha:"Mexicana", sabor:"Picante e festivo", tempo:30, dificuldade:"Fácil", kcal:590, proteina:36, carboidrato:58, gordura:22, tags:["Picante","Para compartilhar"], restricoes:["sem-lactose"], conceitos:["proteina","gordura","fibra"], cor:"g-mex",
    ingredientes:["2 tortilhas de milho","Frango desfiado temperado (cominho, páprica, limão)","Guacamole: abacate, tomate, cebola e coentro","Vinagrete de tomate e cebola roxa"],
    preparo:["Tempere e grelhe o frango; desfie.","Amasse o abacate com limão, sal e coentro.","Aqueça as tortilhas, monte com frango, guacamole e vinagrete."] },
  { id:"massa-italia", foto:"https://images.pexels.com/photos/10456297/pexels-photo-10456297.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Massa integral com molho de tomate, manjericão e ricota", cozinha:"Italiana", sabor:"Aconchegante", tempo:25, dificuldade:"Fácil", kcal:560, proteina:26, carboidrato:78, gordura:15, tags:["Vegetariano"], restricoes:["vegetariano"], conceitos:["carboidrato","proteina","micronutrientes"], cor:"g-italia",
    ingredientes:["120 g de massa integral seca","Molho de tomate natural com alho e manjericão","60 g de ricota esfarelada","Fio de azeite e folhas de manjericão fresco"],
    preparo:["Cozinhe a massa al dente; reserve 1/2 xícara da água do cozimento.","Refogue o tomate com alho no azeite por 10 min.","Junte massa e molho, finalizando com ricota e manjericão."] },
  { id:"escondidinho", foto:"https://images.pexels.com/photos/5718120/pexels-photo-5718120.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Escondidinho de abóbora com carne moída magra", cozinha:"Brasileira", sabor:"Caseiro e temperado", tempo:50, dificuldade:"Médio", kcal:640, proteina:40, carboidrato:52, gordura:24, tags:["Rico em proteína","Conforto"], restricoes:["sem-gluten","sem-lactose"], conceitos:["proteina","carboidrato","micronutrientes"], cor:"g-brasil",
    ingredientes:["500 g de abóbora cozida amassada (purê)","300 g de carne moída magra refogada","Cebola, alho, cheiro-verde e páprica","Fio de azeite para o purê"],
    preparo:["Refogue a carne com cebola, alho e páprica.","Amasse a abóbora quente com azeite e sal.","Monte em camadas: carne no fundo, purê por cima; leve ao forno por 15 min."] },
  { id:"caprese-frango", foto:"https://images.pexels.com/photos/5639959/pexels-photo-5639959.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Salada caprese com frango grelhado e pesto", cozinha:"Mediterrânea", sabor:"Leve e fresco", tempo:20, dificuldade:"Fácil", kcal:450, proteina:34, carboidrato:18, gordura:27, tags:["Leve","Baixo carboidrato"], restricoes:["sem-gluten"], conceitos:["proteina","gordura","micronutrientes"], cor:"g-med",
    ingredientes:["120 g de peito de frango grelhado em tiras","Tomate em rodelas e muçarela de búfala","Folhas de manjericão e rúcula","Pesto de manjericão (azeite, castanhas, parmesão)"],
    preparo:["Grelhe e fatie o frango.","Monte camadas de tomate, muçarela e manjericão sobre a rúcula.","Regue com o pesto e sirva."] },
  { id:"omelete", foto:"https://images.pexels.com/photos/25402355/pexels-photo-25402355.jpeg?auto=compress&cs=tinysrgb&w=900", ref:"Exemplo de almoço do Guia Alimentar (arroz, feijão e omelete)", nome:"Omelete de espinafre e queijo com pão integral", cozinha:"Brasileira", sabor:"Rápido e leve", tempo:15, dificuldade:"Fácil", kcal:420, proteina:28, carboidrato:34, gordura:18, tags:["Vegetariano","Rápido"], restricoes:["vegetariano"], conceitos:["proteina","micronutrientes","fibra"], cor:"g-brasil",
    ingredientes:["2 ovos","1 punhado de espinafre","30 g de queijo minas ou muçarela","1 fatia de pão integral tostado"],
    preparo:["Refogue o espinafre rapidamente; reserve.","Bata os ovos com sal e despeje na frigideira.","Junte espinafre e queijo, dobre e sirva com o pão."] },
  { id:"curry-grao", foto:"https://images.pexels.com/photos/9345658/pexels-photo-9345658.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Curry de grão-de-bico com arroz basmati", cozinha:"Indiana", sabor:"Especiado e cremoso", tempo:35, dificuldade:"Médio", kcal:530, proteina:18, carboidrato:74, gordura:16, tags:["Vegano","Especiado"], restricoes:["vegetariano","vegano","sem-gluten","sem-lactose"], conceitos:["fibra","proteina","carboidrato"], cor:"g-asia",
    ingredientes:["1 xícara de grão-de-bico cozido","Leite de coco light (1/2 xícara)","Tomate, cebola, curry, cúrcuma e gengibre","Arroz basmati cozido e coentro"],
    preparo:["Refogue cebola e especiarias; junte tomate e leite de coco.","Adicione o grão-de-bico e cozinhe 12 min até engrossar.","Sirva sobre o arroz, com coentro fresco."] },
  { id:"peixe-assado", foto:"https://images.pexels.com/photos/17628612/pexels-photo-17628612.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Peixe assado com batata-doce e brócolis", cozinha:"Brasileira", sabor:"Leve e fresco", tempo:35, dificuldade:"Fácil", kcal:500, proteina:36, carboidrato:48, gordura:14, tags:["Rico em proteína","Leve"], restricoes:["sem-gluten","sem-lactose"], conceitos:["proteina","carboidrato","micronutrientes"], cor:"g-brasil",
    ingredientes:["150 g de filé de peixe branco (tilápia ou robalo)","1 batata-doce média em rodelas","Brócolis no vapor","Limão, alho, azeite e ervas"],
    preparo:["Asse a batata-doce temperada por 20 min a 200 °C.","Junte o peixe temperado e asse mais 12 min.","Sirva com brócolis no vapor e fio de azeite."] },
  { id:"shawarma", foto:"https://images.pexels.com/photos/29306505/pexels-photo-29306505.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Shawarma de frango no pão sírio integral", cozinha:"Árabe", sabor:"Temperado e suculento", tempo:30, dificuldade:"Médio", kcal:580, proteina:40, carboidrato:55, gordura:20, tags:["Especiado","Rico em proteína"], restricoes:["sem-lactose"], conceitos:["proteina","carboidrato","fibra"], cor:"g-med",
    ingredientes:["150 g de tiras de frango marinadas (alho, cúrcuma, cominho, limão)","1 pão sírio integral","Tomate, cebola roxa e salsinha","Molho de tahine com limão"],
    preparo:["Marine o frango por 15 min e grelhe em tiras.","Aqueça o pão, monte com frango, vegetais e tahine.","Enrole bem e doure rapidamente na frigideira."] },
  { id:"panqueca-doce", foto:"https://images.pexels.com/photos/38370352/pexels-photo-38370352.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Panqueca de aveia com banana e pasta de amendoim", cozinha:"Brasileira", sabor:"Doce equilibrado", tempo:15, dificuldade:"Fácil", kcal:460, proteina:16, carboidrato:60, gordura:17, tags:["Vegetariano","Doce"], restricoes:["vegetariano"], conceitos:["carboidrato","fibra","gordura"], cor:"g-doce",
    ingredientes:["1/2 xícara de aveia","1 ovo e 1/2 banana amassada","1 colher (sopa) de pasta de amendoim","Canela a gosto"],
    preparo:["Misture aveia, ovo, banana e canela.","Faça panquecas pequenas em frigideira antiaderente.","Sirva com a pasta de amendoim por cima."] }
];

/* ===== Montador de prato (valores aproximados por porção escolhida) ===== */
const MONTE_GRUPOS = [
  { id:"base", titulo:"Base energética", ajuda:"Seu carboidrato principal", opcoes:[
    {nome:"Arroz integral", kcal:180, p:4, c:38, g:2},
    {nome:"Batata-doce assada", kcal:150, p:2, c:34, g:1},
    {nome:"Quinoa cozida", kcal:170, p:6, c:29, g:3},
    {nome:"Massa integral", kcal:210, p:7, c:40, g:2},
    {nome:"Pão integral (2 fatias)", kcal:160, p:6, c:28, g:2}
  ]},
  { id:"proteina", titulo:"Proteína", ajuda:"Constrói e sacia", opcoes:[
    {nome:"Frango grelhado", kcal:165, p:31, c:0, g:4},
    {nome:"Peixe branco assado", kcal:135, p:26, c:0, g:3},
    {nome:"Carne moída magra", kcal:190, p:24, c:0, g:10},
    {nome:"Ovos (2 un.)", kcal:140, p:12, c:1, g:10},
    {nome:"Tofu grelhado", kcal:120, p:13, c:3, g:7},
    {nome:"Feijão ou lentilha", kcal:170, p:11, c:29, g:1},
    {nome:"Grão-de-bico", kcal:180, p:9, c:30, g:3}
  ]},
  { id:"vegetais", titulo:"Vegetais", ajuda:"Metade do prato ideal", opcoes:[
    {nome:"Brócolis no vapor", kcal:55, p:4, c:10, g:1},
    {nome:"Salada verde variada", kcal:35, p:2, c:6, g:1},
    {nome:"Legumes grelhados", kcal:70, p:2, c:12, g:2},
    {nome:"Abóbora assada", kcal:65, p:2, c:15, g:1}
  ]},
  { id:"gordura", titulo:"Gordura boa", ajuda:"Sabor e saciedade", opcoes:[
    {nome:"Azeite (1 col. sopa)", kcal:90, p:0, c:0, g:10},
    {nome:"Abacate (1/2 un.)", kcal:120, p:1, c:6, g:11},
    {nome:"Castanhas (1 punhado)", kcal:110, p:3, c:4, g:10},
    {nome:"Sem gordura extra", kcal:0, p:0, c:0, g:0}
  ]},
  { id:"sabor", titulo:"Toque de sabor", ajuda:"Seu tempero, seu gosto", opcoes:[
    {nome:"Molho de iogurte e ervas", kcal:45, p:3, c:4, g:2},
    {nome:"Pesto de manjericão", kcal:80, p:2, c:2, g:8},
    {nome:"Vinagrete de limão", kcal:25, p:0, c:5, g:1},
    {nome:"Molho de tahine e limão", kcal:85, p:3, c:4, g:7}
  ]}
];

/* ===== Pratos inspirados em restaurantes famosos (versão caseira) ===== */
PRATOS.push(
  { id:"harvest-bowl", foto:"https://images.pexels.com/photos/34227769/pexels-photo-34227769.jpeg?auto=compress&cs=tinysrgb&w=900", ref:"Inspirado no Harvest Bowl da Sweetgreen (EUA)", nome:"Harvest bowl caseiro — frango assado, batata-doce, couve e arroz integral", cozinha:"Estilo Sweetgreen", sabor:"Aconchegante e fresco", tempo:35, dificuldade:"Médio", kcal:610, proteina:38, carboidrato:62, gordura:18, tags:["Inspirado Sweetgreen","Completo"], restricoes:["sem-gluten","sem-lactose"], conceitos:["proteina","carboidrato","fibra"], cor:"g-med",
    ingredientes:["150 g de frango assado em cubos","1 batata-doce média assada","3/4 xícara de arroz integral (ou selvagem)","Folhas de couve fatiadas","Maçã em cubos, amêndoas tostadas","Vinagrete balsâmico leve"],
    preparo:["Asse frango e batata-doce temperados por 25 min a 200 °C.","Cozinhe o arroz integral.","Monte o bowl: couve na base, arroz, frango, batata-doce, maçã e amêndoas; regue com o vinagrete."] },
  { id:"classic-dig", foto:"https://images.pexels.com/photos/4929676/pexels-photo-4929676.jpeg?auto=compress&cs=tinysrgb&w=900", ref:"Inspirado no Classic Dig da Dig Inn (EUA)", nome:"Bowl clássico caseiro — frango grelhado, batata-doce, brócolis e arroz integral", cozinha:"Estilo DIG", sabor:"Caseiro e temperado", tempo:30, dificuldade:"Fácil", kcal:590, proteina:40, carboidrato:60, gordura:16, tags:["Inspirado DIG","Rico em proteína"], restricoes:["sem-gluten","sem-lactose"], conceitos:["proteina","carboidrato","fibra"], cor:"g-brasil",
    ingredientes:["150 g de frango grelhado","Batata-doce assada em cubos","Brócolis charrado com limão","Arroz integral cozido","Molho de alho e ervas (iogurte natural)"],
    preparo:["Grelhe o frango e asse a batata-doce.","Sele o brócolis na frigideira quente com limão.","Monte com arroz integral e finalize com o molho de ervas."] }
);

/* ===== Bebidas (fotos reais Pexels; valores aproximados) ===== */
const BEBIDAS = [
  { id:"agua-aromatizada", foto:"https://images.pexels.com/photos/8038385/pexels-photo-8038385.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Água aromatizada de limão, pepino e hortelã", tipo:"Hidratação diária", kcal:"0 kcal", porcao:"1 copo (250 ml)", acucar:"0 g", cafeina:"Não", resumo:"A água pura, com sabor: a melhor troca para quem enjoa de água sem graça — e para quem ia pegar um refrigerante.", beneficios:["Hidrata sem calorias nem açúcar","Ajuda a criar o hábito de beber água ao longo do dia"], atencao:"Nada substitui: sucos e águas saborizadas não substituem a água pura (CFN). Azia? Evite limão em excesso.", dica:"Prepare 1 jarra de manhã e deixe na geladeira. Varie: laranja+hortelã, morango+manjericão, gengibre+limão." },
  { id:"agua-coco", foto:"https://images.pexels.com/photos/11398730/pexels-photo-11398730.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Água de coco natural", tipo:"Pós-treino", kcal:"≈45 kcal", porcao:"200 ml", acucar:"≈9 g (natural da fruta)", cafeina:"Não", resumo:"Refrescante e fonte de potássio: ajuda a repor líquidos e minerais depois do treino ou num dia quente.", beneficios:["Potássio e eletrólitos naturais","Sem açúcar adicionado quando é 100% coco"], atencao:"Tem calorias e açúcar natural: 1 copo basta. Quem tem restrição de potássio/diabetes deve conversar com profissional.", dica:"Bem gelada, direto do coco ou em caixinha 100% natural (olhe o rótulo: nada de açúcar adicionado)." },
  { id:"suco-verde", foto:"https://images.pexels.com/photos/17612823/pexels-photo-17612823.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Suco verde de couve, maçã, limão e gengibre", tipo:"Vitaminas", kcal:"≈80 kcal", porcao:"250 ml sem açúcar", acucar:"≈14 g (da fruta)", cafeina:"Não", resumo:"Verduras + fruta + limão: uma forma gostosa de começar o dia com vitaminas. Sem açúcar adicionado, sempre.", beneficios:["Vitamina C e folato das folhas verdes","O limão ajuda a absorver o ferro da couve"], atencao:"Coar demais remove a fibra: prefira bater e não coar. Não é 'detox' milagroso — é comida de verdade.", dica:"Couve + maçã + limão + gengibre + água gelada. Beba na hora, antes de oxidar." },
  { id:"suco-laranja", foto:"https://images.pexels.com/photos/30900665/pexels-photo-30900665.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Suco de laranja natural, sem açúcar", tipo:"Vitamina C", kcal:"≈90 kcal", porcao:"250 ml", acucar:"≈20 g (da fruta)", cafeina:"Não", resumo:"Clássico brasileiro: vitamina C e sabor — mas concentrado: um copo leva 3–4 laranjas.", beneficios:["Vitamina C em cada copo","Energia rápida com hidratação"], atencao:"Comer a fruta sacia mais (tem fibra e bagaço). Prefira 1 copo pequeno e sem açúcar, junto da refeição.", dica:"Laranja espremida na hora, sem coar tudo. Para matar a sede do dia a dia, água continua sendo a campeã." },
  { id:"cha-hibisco", foto:"https://images.pexels.com/photos/34567207/pexels-photo-34567207.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Chá gelado de hibisco com lima e hortelã (água de jamaica)", tipo:"Refrescante 0 kcal", kcal:"≈0–5 kcal", porcao:"250 ml sem açúcar", acucar:"0 g", cafeina:"Não", resumo:"Gelado, azedinho e sem calorias: refresca como refrigerante, sem açúcar. Queridinho do verão.", beneficios:["Antioxidantes naturais","Zero açúcar e zero cafeína quando puro"], atencao:"Uso contínuo em grandes quantidades pode interagir com pressão/medicamentos: gestantes e quem usa remédios devem perguntar ao médico.", dica:"Infunda 1 colher de flores secas em 500 ml de água quente por 5 min, coe, gele e finalize com hortelã." },
  { id:"smoothie-banana", foto:"https://images.pexels.com/photos/4051779/pexels-photo-4051779.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Smoothie de banana, aveia e iogurte", tipo:"Pós-treino / café da manhã", kcal:"≈210 kcal", porcao:"300 ml", acucar:"≈18 g (fruta + leite)", cafeina:"Não", resumo:"É uma refeição no copo: carboidrato + proteína + fibra. Segura a fome e repõe energia depois do treino.", beneficios:["Proteína do iogurte/leite","Aveia dá fibra e saciedade"], atencao:"Calórico se exagerar nos extras (mel, pasta, leite condensado). A versão da receita já é equilibrada.", dica:"Banana congelada + aveia + iogurte natural + canela. Bata até cremoso." },
  { id:"cafe", foto:"https://images.pexels.com/photos/6747870/pexels-photo-6747870.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Café (sem açúcar) e cappuccino", tipo:"Energia / cafeína", kcal:"0–5 kcal puro · ≈120 o cappuccino", porcao:"100–200 ml", acucar:"0 g puro", cafeina:"Sim (≈60–100 mg/xícara)", resumo:"O café puro tem praticamente zero caloria e ajuda no foco. O problema mora no açúcar e nos extras.", beneficios:["Foco e disposição (cafeína)","Quase zero caloria sem açúcar"], atencao:"Evite depois das 16h se você dorme mal — cafeína atrapalha o sono. Açúcar repetido vira caloria escondida.", dica:"Coado, sem açúcar. No cappuccino, peça 'sem açúcar' e aproveite o leite como sua proteína do lanche." },
  { id:"cha-verde", foto:"https://images.pexels.com/photos/31088578/pexels-photo-31088578.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Chá verde", tipo:"Antioxidantes / cafeína suave", kcal:"≈0 kcal", porcao:"250 ml sem açúcar", acucar:"0 g", cafeina:"Suave (≈30 mg)", resumo:"Leve, elegante e com antioxidantes (catequinas). Uma troca inteligente para quem quer menos cafeína que o café.", beneficios:["Antioxidantes naturais","Cafeína suave, sem calorias"], atencao:"Não exagere em jejum (pode irritar o estômago). Chá em cápsulas/termos concentrados: moderação.", dica:"Água a 80 °C (não fervendo), 2–3 min de infusão. Gelado com limão também funciona." },
  { id:"refrigerante", foto:"https://images.pexels.com/photos/33469209/pexels-photo-33469209.jpeg?auto=compress&cs=tinysrgb&w=900", nome:"Refrigerante de cola — para entender o custo", tipo:"Comparação (consumo ocasional)", kcal:"≈140 kcal", porcao:"lata 350 ml", acucar:"≈37 g (≈9 col. chá)", cafeina:"Sim", resumo:"Este aqui entra para comparar: uma lata tem o açúcar de umas 9 colheres de chá e nenhum nutriente. Ocasião ≠ hábito.", beneficios:["— (valor está em aprender a comparar rótulos)"], atencao:"Consumo frequente se associa a ganho de peso e cáries. Troque no dia a dia por água aromatizada ou chá gelado.", dica:"Quer o gás? Água com gás + limão + hortelã entrega a refrescância sem o açúcar." }
];

/* ===== Frutas (valores por 100 g — aproximados, TBCA/USDA; IG = índice glicêmico) =====
   porcaoG/porcaoRotulo = porção usual usada como ponto de partida na calculadora.
   vitC/potassio/folato/calcio/ferro por 100 g (mg; folato em mcg). */
const FRUTA_CATEGORIAS = [
  { id:"citrica",       nome:"Cítricas" },
  { id:"energetica",    nome:"Energéticas" },
  { id:"antioxidante",  nome:"Antioxidantes" },
  { id:"hidratante",    nome:"Hidratantes" },
  { id:"gordura-boa",   nome:"Gordura boa" }
];
const FRUTAS = [
  { id:"banana", nome:"Banana", foto:"https://images.pexels.com/photos/2238316/pexels-photo-2238316.jpeg?auto=compress&cs=tinysrgb&w=900", cor:"#F5C542,#FBE7A1", categorias:["energetica"], frase:"Energia rápida e prática — a companheira clássica do café da manhã e do pós-treino.",
    porcaoG:118, porcaoRotulo:"1 banana média", kcal:89, p:1.1, c:22.8, g:0.3, fibra:2.6, acucar:12.2, agua:75, vitC:8.7, potassio:358, folato:20, calcio:5, ferro:0.3, ig:51, igRotulo:"Médio",
    safra:"O ano todo", beneficios:["Fonte prática de carboidrato e potássio","Ajuda na reposição de energia após o treino","Versátil: in natura, em smoothie ou panqueca"],
    dica:"Prefira banana prata ou nanica firme, sem manchas grandes. Com casca, dura dias fora da geladeira; amadureceu demais? Congele em rodelas para smoothies.",
    atencao:"É uma das frutas mais calóricas por porção — quem controla peso/glicemia deve contar a unidade, não 'comer à vontade'." },
  { id:"maca", nome:"Maçã", foto:"https://images.pexels.com/photos/209439/pexels-photo-209439.jpeg?auto=compress&cs=tinysrgb&w=900", cor:"#E4572E,#F6B8A0", categorias:["energetica","antioxidante"], frase:"Crocante, portátil e com fibra — principalmente na casca.",
    porcaoG:182, porcaoRotulo:"1 maçã média (com casca)", kcal:52, p:0.3, c:13.8, g:0.2, fibra:2.4, acucar:10.4, agua:86, vitC:4.6, potassio:107, folato:3, calcio:6, ferro:0.1, ig:36, igRotulo:"Baixo",
    safra:"Março a julho (colheita Sul)", beneficios:["Fibra (pectina) na casca, aliada da saciedade","Baixo índice glicêmico para uma fruta","Fácil de levar na bolsa e comer sem preparar"],
    dica:"Coma com a casca bem lavada — é onde está boa parte da fibra. Variedades como gala e fugi duram bem na geladeira por até 2 semanas.",
    atencao:"Suco de maçã sem a fruta perde a fibra: prefira comer a maçã inteira." },
  { id:"laranja", nome:"Laranja", foto:"https://images.pexels.com/photos/14672611/pexels-photo-14672611.jpeg?auto=compress&cs=tinysrgb&w=900", cor:"#F08A1D,#FBD9A8", categorias:["citrica","hidratante"], frase:"Vitamina C e hidratação no clássico brasileiro — melhor comida do que espremida.",
    porcaoG:131, porcaoRotulo:"1 laranja média", kcal:47, p:0.9, c:11.8, g:0.1, fibra:2.4, acucar:9.4, agua:87, vitC:53, potassio:181, folato:30, calcio:40, ferro:0.1, ig:43, igRotulo:"Baixo",
    safra:"Maio a dezembro", beneficios:["Excelente fonte de vitamina C","Água + fibra: sacia mais que o suco","Folato e potássio em cada unidade"],
    dica:"Escolha frutas pesadas para o tamanho (mais suco) e firmes. Comer a laranja inteira entrega fibra que o suco coado perde.",
    atencao:"Um copo de suco concentra 3–4 laranjas: forçam-se calorias sem saciedade. Para o dia a dia, coma a fruta e beba água." },
  { id:"mamao", nome:"Mamão", foto:"https://images.pexels.com/photos/7656847/pexels-photo-7656847.jpeg?auto=compress&cs=tinysrgb&w=900", cor:"#F28C28,#FCD9A8", categorias:["energetica","antioxidante"], frase:"Doce, cremoso e rico em vitamina C — aliado do intestino quando regular.",
    porcaoG:200, porcaoRotulo:"1 fatia grande (formosa)", kcal:43, p:0.5, c:10.8, g:0.2, fibra:1.7, acucar:8.0, agua:88, vitC:61, potassio:182, folato:37, calcio:20, ferro:0.3, ig:56, igRotulo:"Médio",
    safra:"O ano todo, pico no verão", beneficios:["Vitamina C e vitamina A (betacaroteno)","Contém papaína, enzima que ajuda a digestão","Porção generosa com poucas calorias"],
    dica:"Maduro tem a casca amarelando e cede levemente ao toque. Coma no café da manhã com aveia ou iogurte para um lanche completo.",
    atencao:"Quem tem diabetes deve observar a porção: mamão maduro tem açúcar natural e IG médio — combine com proteína/fibra." },
  { id:"abacaxi", nome:"Abacaxi", foto:"https://images.pexels.com/photos/915017/pexels-photo-915017.jpeg?auto=compress&cs=tinysrgb&w=900", cor:"#E9B949,#F7E3A1", categorias:["citrica","hidratante"], frase:"Refrescante e azedinho, com bromelina — estrela de sucos, saladas e espetinhos.",
    porcaoG:165, porcaoRotulo:"1 xícara em cubos", kcal:50, p:0.5, c:13.1, g:0.1, fibra:1.4, acucar:9.9, agua:86, vitC:48, potassio:109, folato:18, calcio:13, ferro:0.3, ig:66, igRotulo:"Médio-alto",
    safra:"Novembro a fevereiro", beneficios:["Vitamina C e manganês","Bromelina, enzima associada à digestão de proteínas","Muita água: refresca com poucas calorias"],
    dica:"O abacaxi maduro perfuma na base e cede ao toque. Depois de aberto, guarde em pote fechado na geladeira e consuma em 2–3 dias.",
    atencao:"Acidez pode incomodar quem tem gastrite/refluxo. O IG é mais alto: combine com proteína (iogurte, queijo) no lanche." },
  { id:"morango", nome:"Morango", foto:"https://images.pexels.com/photos/934055/pexels-photo-934055.jpeg?auto=compress&cs=tinysrgb&w=900", cor:"#E63946,#F6B3BC", categorias:["antioxidante"], frase:"Pequeno, vermelho e cheio de vitamina C — com o menor 'custo' calórico da lista.",
    porcaoG:150, porcaoRotulo:"1 xícara (cerca de 10 un.)", kcal:32, p:0.7, c:7.7, g:0.3, fibra:2.0, acucar:4.9, agua:91, vitC:59, potassio:153, folato:24, calcio:16, ferro:0.4, ig:40, igRotulo:"Baixo",
    safra:"Junho a setembro (Sul/Sudeste)", beneficios:["Vitamina C alta para poucas calorias","Antocianinas antioxidantes (cor vermelha)","Docura natural sem precisar de açúcar"],
    dica:"Lave só na hora de comer (a água acelera o estrago) e seque bem. Fica ótimo com iogurte natural, aveia ou em saladas com folhas verdes.",
    atencao:"Morango mofado estraga a bandeja toda — descarte os vizinhos. Algumas pessoas têm alergia: teste poucas unidades na primeira vez." },
  { id:"uva", nome:"Uva", foto:"https://images.pexels.com/photos/8789775/pexels-photo-8789775.jpeg?auto=compress&cs=tinysrgb&w=900", cor:"#7B2D8B,#C9A0D8", categorias:["energetica","antioxidante"], frase:"Doce na medida certa: resveratrol na casca e energia em porções fáceis de contar.",
    porcaoG:100, porcaoRotulo:"1 cacho pequeno (100 g)", kcal:69, p:0.7, c:18.1, g:0.2, fibra:0.9, acucar:15.5, agua:81, vitC:3.2, potassio:191, folato:2, calcio:10, ferro:0.4, ig:53, igRotulo:"Médio",
    safra:"Dezembro a abril", beneficios:["Resveratrol e antioxidantes na casca escura","Energia rápida em pequenas porções","Congelada vira um 'sorbet' natural"],
    dica:"Prefira uvas tintas firmes e com aspecto fosco (sinal de frescor). Lave bem e congele sem o cabinho para um lanche gelado.",
    atencao:"É concentrada em açúcar: meia xícara já satisfaz. Quem controla glicemia deve contar as unidades, não comer o cacho inteiro distraído." },
  { id:"manga", nome:"Manga", foto:"https://live.staticflickr.com/2661/3780443807_155599ea01.jpg", cor:"#F2994A,#FBD9A8", categorias:["energetica","antioxidante"], frase:"O verão brasileiro em uma fruta: doce, suculenta e rica em vitamina A.",
    porcaoG:165, porcaoRotulo:"1 xícara em cubos", kcal:60, p:0.8, c:15.0, g:0.4, fibra:1.6, acucar:13.7, agua:83, vitC:36, potassio:173, folato:43, calcio:11, ferro:0.2, ig:51, igRotulo:"Médio",
    safra:"Outubro a janeiro", beneficios:["Vitamina A (betacaroteno) e vitamina C","Folato em boa quantidade","Saciedade com uma porção moderada"],
    dica:"Manga Tommy ou Palmer firma e madura: aperte levemente — cede sem amassar. Cubos congelados são curingas para sucos e smoothies.",
    atencao:"Uma manga grande sozinha pode passar de 200 kcal: fatie a porção (1 xícara) em vez de comer a fruta toda no lanche." },
  { id:"abacate", nome:"Abacate", foto:"https://images.pexels.com/photos/11077234/pexels-photo-11077234.jpeg?auto=compress&cs=tinysrgb&w=900", cor:"#3E7C4F,#A8D5B5", categorias:["gordura-boa"], frase:"A exceção: fruta cremosa e calórica — mas de gordura boa, fibra e muita saciedade.",
    porcaoG:75, porcaoRotulo:"½ abacate médio", kcal:160, p:2.0, c:8.5, g:14.7, fibra:6.7, acucar:0.7, agua:73, vitC:10, potassio:485, folato:81, calcio:12, ferro:0.6, ig:15, igRotulo:"Baixo",
    safra:"Janeiro a julho", beneficios:["Rico em gorduras monoinsaturadas (saúde do coração)","Grande quantidade de fibra e folato","Retarda a fome: pouca quantidade já sacia"],
    dica:"Está no ponto quando cede suave à palma da mão (não aperte com os dedos). Guacamole, torrada com ovo ou na salada: combinações campeãs.",
    atencao:"Caloria alta por grama: 100 g têm ≈160 kcal. Fracione (metade da fruta por vez) e guarde o resto com o caroço na geladeira." },
  { id:"limao", nome:"Limão", foto:"https://cdn.stocksnap.io/img-thumbs/960w/W28QPZPAK6.jpg", cor:"#E4C91F,#F7EDAA", categorias:["citrica","hidratante"], frase:"Poucas calorias, muito sabor: o tempero natural que salva a água e as saladas.",
    porcaoG:58, porcaoRotulo:"1 limão (suco + polpa)", kcal:29, p:1.1, c:9.3, g:0.3, fibra:2.8, acucar:2.5, agua:88, vitC:53, potassio:138, folato:11, calcio:26, ferro:0.6, ig:20, igRotulo:"Baixo",
    safra:"O ano todo", beneficios:["Vitamina C concentrada por caloria","Realça o sabor sem calorias (substitui molhos industrializados)","Ajuda a absorver o ferro de feijão e folhas verdes"],
    dica:"Limão pesado rende mais suco. Role-o sobre a bancada antes de espremer e use raspas (sem a parte branca) para perfumar pratos e chás.",
    atencao:"Acidez frequente pode desgastar o esmalte dos dentes: evite bochechar o suco puro e enxágue com água após o consumo." },
  { id:"maracuja", nome:"Maracujá", foto:"https://upload.wikimedia.org/wikipedia/commons/0/02/Passiflora_Edulis_-_fruit.JPG", cor:"#8E44AD,#D2A8E8", categorias:["citrica","antioxidante"], frase:"Polpa aromática, fibra de sobra e um azedinho que equilibra qualquer prato.",
    porcaoG:35, porcaoRotulo:"Polpa de 1 maracujá", kcal:97, p:2.2, c:23.4, g:0.7, fibra:10.4, acucar:11.2, agua:73, vitC:30, potassio:348, folato:14, calcio:13, ferro:1.6, ig:30, igRotulo:"Baixo",
    safra:"Novembro a abril", beneficios:["Fibra altíssima (mesmo em pouca polpa)","Potássio e ferro em destaque","Versátil: suco, molhos, iogurte e saladas"],
    dica:"Casca enrugada = mais maduro e doce por dentro. Congele a polpa em forminhas de gelo: suco pronto em segundos, sem açúcar.",
    atencao:"Porção pequena já basta pelo sabor: a tabela é por 100 g, mas o usual é a polpa de 1 fruta (≈35 g). Extratos concentrados, só com orientação profissional." },
  { id:"melancia", nome:"Melancia", foto:"https://live.staticflickr.com/4087/4844919573_44f262ab1f_b.jpg", cor:"#E63946,#F2A7B8", categorias:["hidratante"], frase:"92% água: a fruta mais leve e refrescante — perfeita para dias quentes.",
    porcaoG:280, porcaoRotulo:"2 xícaras em cubos", kcal:30, p:0.6, c:8.1, g:0.2, fibra:0.4, acucar:6.2, agua:92, vitC:8.1, potassio:112, folato:3, calcio:7, ferro:0.2, ig:76, igRotulo:"Alto",
    safra:"Dezembro a março", beneficios:["Altíssima hidratação natural","Licopeno (antioxidante) na polpa vermelha","Citrulina, aminoácido estudado para circulação"],
    dica:"Melancia madura soa 'oca' ao bater levemente e tem mancha amarelada no fundo. Sirva gelada com hortelã e uma pitada de sal (opcional).",
    atencao:"IG alto, mas carga glicêmica baixa pela muita água — ainda assim, quem tem diabetes deve moderar a porção por refeição." },
  { id:"pera", nome:"Pera", foto:"https://live.staticflickr.com/4096/4791921361_9f28aefe6b.jpg", cor:"#A8C686,#DDEDc2", categorias:["energetica"], frase:"Doce, suculenta e com boa fibra — uma troca elegante para a maçã.",
    porcaoG:178, porcaoRotulo:"1 pera média (com casca)", kcal:57, p:0.4, c:15.2, g:0.1, fibra:3.1, acucar:9.8, agua:84, vitC:4.3, potassio:116, folato:7, calcio:9, ferro:0.2, ig:38, igRotulo:"Baixo",
    safra:"Janeiro a abril", beneficios:["Boa fibra, principalmente com casca","Baixo IG: energia estável","Textura macia, boa para todas as idades"],
    dica:"Está madura quando o pescoço cede ao toque. Fatiada na salada com queijo minas ou assada com canela, vira sobremesa simples e leve.",
    atencao:"Como a maçã, o suco perde a fibra: coma a pera inteira, com casca bem lavada." },
  { id:"kiwi", nome:"Kiwi", foto:"https://live.staticflickr.com/6012/5941766050_c251e9473b_b.jpg", cor:"#6AA84F,#C1DDB0", categorias:["citrica","antioxidante"], frase:"Pequeno no tamanho, gigante em vitamina C — quase o dobro da laranja por 100 g.",
    porcaoG:69, porcaoRotulo:"1 kiwi", kcal:61, p:1.1, c:14.7, g:0.5, fibra:3.0, acucar:9.0, agua:83, vitC:93, potassio:312, folato:25, calcio:34, ferro:0.3, ig:58, igRotulo:"Médio",
    safra:"Importado, o ano todo", beneficios:["Vitamina C altíssima por unidade","Actinidina, enzima que ajuda a digestão","Fibra e potássio em poucas calorias"],
    dica:"Kiwi firme amadurece em 2–3 dias no fruteiro (mais rápido com uma banana junto). Descasque e coma no café da manhã ou com iogurte.",
    atencao:"Pode causar leve formigamento em pessoas sensíveis; alergia é rara, mas comece com meio kiwi na primeira vez." },
  { id:"goiaba", nome:"Goiaba", foto:"https://live.staticflickr.com/2494/3969765624_0eb87f1efd_b.jpg", cor:"#7FB069,#CFE8C3", categorias:["antioxidante","citrica"], frase:"Campeã brasileira de vitamina C — mais que a laranja — e com fibra de sobra.",
    porcaoG:90, porcaoRotulo:"1 goiaba pequena", kcal:68, p:2.6, c:14.3, g:1.0, fibra:5.4, acucar:8.9, agua:81, vitC:228, potassio:417, folato:49, calcio:18, ferro:0.3, ig:42, igRotulo:"Baixo",
    safra:"Janeiro a maio", beneficios:["Vitamina C entre as maiores das frutas","Muita fibra: sacia e ajuda o intestino","Licopeno (goiaba vermelha) antioxidante"],
    dica:"Goiaba madura perfuma o ambiente e cede ao toque. Coma com casca; sementes são comestíveis e ricas em fibra.",
    atencao:"Goiabada é outra história (açúcar adicionado): aqui falamos da fruta in natura. Diabéticos: a porção de 1 unidade é o 'freio' natural." },
  { id:"acerola", nome:"Acerola", foto:"https://live.staticflickr.com/2184/2170062670_238a6fd0f2_b.jpg", cor:"#D7263D,#F2A0AD", categorias:["citrica","antioxidante"], frase:"A recordista de vitamina C entre as frutas comuns — uma xícara muda o dia.",
    porcaoG:100, porcaoRotulo:"1 xícara (100 g)", kcal:32, p:0.4, c:7.7, g:0.3, fibra:1.1, acucar:7.0, agua:90, vitC:1677, potassio:146, folato:14, calcio:12, ferro:0.2, ig:35, igRotulo:"Baixo",
    safra:"Quase o ano todo (picos no calor)", beneficios:["Vitamina C em quantidade extraordinária","Baixíssimas calorias","Antioxidantes naturais"],
    dica:"Estraga rápido: compre firme e congele ao chegar. Bata com laranja ou água de coco — sem açúcar, o sabor ácido já é o tempero.",
    atencao:"Excesso de vitamina C concentrada (suplementos) pode incomodar estômago/rins; na fruta, a porção usual é segura para adultos saudáveis." },
  { id:"melao", nome:"Melão", foto:"https://live.staticflickr.com/42/74795064_8a83512fbc_b.jpg", cor:"#F2B705,#F9E3A1", categorias:["hidratante"], frase:"Doce e aquoso na medida: betacaroteno (vitamina A) com pouquíssimas calorias.",
    porcaoG:177, porcaoRotulo:"1 xícara em cubos", kcal:34, p:0.8, c:8.2, g:0.2, fibra:0.9, acucar:7.8, agua:90, vitC:37, potassio:267, folato:19, calcio:9, ferro:0.2, ig:65, igRotulo:"Médio-alto",
    safra:"Dezembro a abril", beneficios:["Hidratação com sabor doce","Vitamina A e C em boa dose","Leveza calórica para porções grandes"],
    dica:"Melão no ponto tem cheiro adocicado na ponta oposta ao cabinho. Sirva com presunto/parma (versão salgada) ou hortelã e limão.",
    atencao:"IG médio-alto: combine com proteína/fibra no lanche, principalmente quem controla glicemia." },
  { id:"tangerina", nome:"Tangerina", foto:"https://live.staticflickr.com/3695/12202801845_e26e797d0d.jpg", cor:"#EE7B21,#FAC79A", categorias:["citrica","energetica"], frase:"A 'irmã menor' da laranja: prática de descascar, segmentada e sem desperdício.",
    porcaoG:88, porcaoRotulo:"1 tangerina (mexerica)", kcal:53, p:0.8, c:13.3, g:0.3, fibra:1.8, acucar:10.6, agua:85, vitC:27, potassio:166, folato:16, calcio:37, ferro:0.2, ig:49, igRotulo:"Médio",
    safra:"Maio a setembro", beneficios:["Vitamina C e folato em porção portátil","Fácil de descascar: lanche sem utensílios","Casca aromática para chás e bolos"],
    dica:"Tangerina pesada e com casca fina e brilhante é a mais suculenta. Descasque e separe os gomos: controla a porção naturalmente.",
    atencao:"É fácil comer 3–4 mexericas sem perceber (a porção conta). Conte as unidades se o objetivo é perder peso." }
];

/* ===== Referências (inspiração e fontes) ===== */
const REFERENCIAS = [
  { nome:"Guia Alimentar para a População Brasileira", org:"Ministério da Saúde (2014)", texto:"O documento oficial brasileiro: comida de verdade, caseira e variada. Os exemplos de almoço do Guia — arroz, feijão, omelete, frango assado, hortaliças — inspiram nosso frango-brasil e a omelete.", link:"https://www.gov.br/agricultura/pt-br/assuntos/inspecao/produtos-vegetal/legislacao-programas-nacionais-e-seguranca-dos-alimentos-1/legislacao/legislacao-vinhos-e-bebidas/guia-alimentar-para-a-populacao-brasileira_2014.pdf", rotulo:"Fonte oficial" },
  { nome:"Fórmula do PF — arroz, feijão e Panelinha", org:"Rita Lobo · Panelinha", texto:"A cozinheira Rita Lobo defende o PF como fórmula: arroz e feijão formam metade do cardápio; complete com 2 hortaliças e 1 proteína — e congele feijão porcionado para a semana.", link:"https://panelinha.com.br/blog/ritalobo/post/arroz-feijao-metade-cardapio", rotulo:"Brasil" },
  { nome:"Prato Saudável — Harvard", org:"Harvard T.H. Chan · Nutrition Source", texto:"Metade do prato com vegetais e frutas, um quarto com grãos integrais e um quarto com proteínas saudáveis (peixe, frango, feijão, nozes), com óleos vegetais saudáveis.", link:"https://nutritionsource.hsph.harvard.edu/healthy-eating-plate/translations/portuguese/", rotulo:"Referência mundial" },
  { nome:"Bowls montáveis — Sweetgreen", org:"Sweetgreen · Estados Unidos", texto:"Rede famosa de saladas e bowls. O Harvest Bowl (frango assado, batata-doce, arroz selvagem, couve, maçã e amêndoas) inspirou nosso harvest-bowl caseiro e o montador de pratos.", link:"https://www.sweetgreen.com/", rotulo:"Restaurante famoso" },
  { nome:"Clássicos de bowl — DIG", org:"Dig Inn · Estados Unidos", texto:"O Classic Dig (frango grelhado, batata-doce assada, brócolis charrado e arroz integral) inspirou nosso bowl clássico caseiro, com molho de ervas no lugar do aioli.", link:"https://www.diginn.com/menu/", rotulo:"Restaurante famoso" },
  { nome:"Bowls, pokes e sucos — Boali", org:"Boali · Brasil", texto:"Maior rede de alimentação saudável do Brasil: bowls, pokes, wraps, sanduíches naturais e sucos. Inspira nossos bowls de tofu/salmão e a seção de bebidas.", link:"https://www.boali.com.br/", rotulo:"Brasil" },
  { nome:"Água vem primeiro — CFN", org:"Conselho Federal de Nutricionistas", texto:"Sucos, água de coco ou bebidas gaseificadas não substituem a água pura na hidratação. É a base da nossa seção de bebidas.", link:"https://cfn.org.br/sucos-agua-de-coco-ou-bebidas-gaseificadas-nao-substituem-a-agua-pura/", rotulo:"Fonte oficial" }
];
