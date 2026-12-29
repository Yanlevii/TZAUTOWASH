/*
  TZ Auto Wash: fonte única de serviços, preços e textos do site.
  Cards, ofertas de Natal, comparativos, formulário de orçamento e mensagens de WhatsApp leem daqui.
  Para mudar um preço ou um texto, altere somente este arquivo.

  Preço:          99  → R$ 99
         { min: 300 } → a partir de R$ 300
      'Sob orçamento' → texto
  Linha de preço: [rótulo, preço, preçoNatal, condiçãoNatal]
  oculto: true  → não vira card nem serviço principal; só aparece como adicional (ex.: corrente da moto).
  foraNoNatal: true → o combo sai do site enquanto a campanha de Natal estiver no ar (a oferta de Natal tem o mesmo conteúdo por menos)
                e volta sozinho quando ela acaba. No gerador de orçamentos ele continua disponível.
  opcional: 'id' → caixinha discreta no card para incluir esse adicional no pedido pelo WhatsApp.
  Brindes de Natal (natal.inclui) entram no desconto: o "De" mostra o preço do serviço + o valor dos brindes.
  Ex.: Polimento Técnico R$ 499 + Fusso Coat R$ 100 = de R$ 599 por R$ 380. Preço "a partir de" conta pelo mínimo.
  Rótulo vazio ('') mostra só o valor.
*/

const EMPRESA = {
  nome: 'TZ Auto Wash',
  whatsapp: '5585996558272', // somente números: 55 + DDD + número
  telefone: '(85) 9 9655-8272',
  instagram: 'tzautowash',
  cidade: 'Fortaleza - CE',
  endereco: 'Rua Hill Moraes, 362', // espaço próprio, somente com agendamento
};

/*
  Campanha de Natal
  natalAtivo: false desliga ofertas, brindes e preços promocionais em todo o site.
  natalAte: último dia das ofertas no formato 'AAAA-MM-DD' (ex.: '2026-12-31').
            Vazio: nenhuma data é exibida. Depois do último dia, as ofertas saem do ar sozinhas.
            Data em outro formato ou inexistente (ex.: '31/12/2026', '2026-02-30'): as ofertas
            ficam fora do ar até a data ser corrigida.
*/
const CAMPANHA = { natalAtivo: true, natalAte: '2026-12-31' };

/* Oferta do mês: entra e sai sozinha pelas datas (AAAA-MM-DD, horário do aparelho de quem visita) e fica em destaque no topo.
   Preço, preço cheio e itens vêm do combo indicado (e dos ajustes dele no painel). Não aparece enquanto o Natal estiver no ar. */
const OFERTA_MES = { de: '2027-01-01', ate: '2027-01-31', combo: 'combo-brilho-plus', nome: 'Combo Verão', mes: 'janeiro', lema: 'Seu carro perdeu o brilho e está cheio de marcas?' };

/* Taxa de deslocamento, como o gerador de orçamentos calcula: grátis até o limite de ida; acima dele, cobra toda a ida (a volta já está na tarifa). */
const DESLOCAMENTO = { porKm: 2.5, gratisIdaKm: 5 };
const OBS_DESLOCAMENTO = `Atendimento a domicílio: até ${DESLOCAMENTO.gratisIdaKm} km de ida não tem taxa. Acima disso, R$ ${DESLOCAMENTO.porKm.toFixed(2).replace('.', ',')} por km de ida, com a volta já inclusa, contando a partir da Rua Hill Moraes, 362.`;

/* Mapa das taxas: ponto de partida (posição aproximada da rua), anéis em km de ida e bairros só de referência. [latitude, longitude] */
const MAPA = {
  origem: [-3.77525, -38.47683],
  aneis: [5, 10, 15],
  tabela: [5, 6, 10, 15],
  bairros: [['Aldeota', -3.73274, -38.49937], ['Praia do Futuro', -3.72228, -38.46528], ['Centro', -3.73471, -38.53097],
    ['Barra do Ceará', -3.70355, -38.58422], ['Parangaba', -3.77665, -38.56578], ['Messejana', -3.81948, -38.49288]],
};

/* Condições que dependem do dono. Com confirmado: false, o texto NÃO aparece no site (só na prévia de aprovação). */
const CONDICOES = {
  remarcacao: { titulo: 'Remarcação', texto: 'Precisa remarcar? Sem cobrança: avise com 24h de antecedência pelo WhatsApp.', confirmado: false, duvida: 'Proposta minha (as 24h). Confirma?' },
  garantia: { titulo: 'Garantia', texto: '', confirmado: false, duvida: 'Depende do serviço: quais têm garantia e de quanto tempo?' },
};

/* Perfil no Google: aparece no topo e nos depoimentos. O que estiver salvo no painel (tela Site) vale mais do que isto aqui.
   perfil: página da TZ no Google Maps. avaliar: link que já abre a caixa de escrever a avaliação (termina em /review). */
const GOOGLE = { perfil: 'https://maps.app.goo.gl/QRhtW2Kx672pR6yo8', avaliar: 'https://g.page/r/CeQ6n00FW2XCEBM/review', nota: 5, qtd: 11 };

// Rótulos de veículo (o formulário usa estes rótulos para escolher o preço certo).
const HS = 'Hatch e sedan';
const SC = 'SUV e caminhonete';
const SUV = 'SUV';
const CAM = 'Caminhonete';

const OBS_CONDICOES = 'Os valores consideram as condições habituais de uso do veículo. Casos de acúmulo excessivo de pelos de animais, areia, lama, manchas severas ou sujeiras impregnadas serão avaliados individualmente, podendo haver ajuste no orçamento mediante aprovação prévia do cliente.';
const OBS_DURABILIDADE = 'A durabilidade das proteções depende do uso e da manutenção.';
const OBS_MOTO_POLIMENTO = ['Respeitamos as condições da pintura e dos componentes da motocicleta.', 'Motocicletas de grande porte sob avaliação.'];

/*
  Ancoragem de preço: em cada categoria, a ordem dos cards no site, do serviço mais completo ao mais básico.
  Quem vê primeiro o mais completo percebe melhor o valor dos outros. Não muda nenhum preço.
  Serviço fora da lista aparece depois dos listados, na ordem do catálogo abaixo.
*/
/* Taxa de sujeira: aparece em destaque nos cards das lavagens (campo aviso). */
const TAXA_SUJEIRA = {
  titulo: 'Taxa de sujeira',
  linhas: [
    ['+ R$ 30', 'Sujeira pesada: lama grossa, barro seco, areia de praia, muito pelo, comida ou bebida derramada.'],
    ['+ R$ 60', 'Sujeira extrema: pelo de pet, lama no interior.'],
  ],
  nota: 'Avaliamos pela foto e avisamos antes do serviço. Poeira normal não tem taxa.',
};

const ANCORA = {
  combos: ['combo-full-protection', 'combo-comfort-protect', 'combo-ceramic', 'combo-novo-de-novo', 'combo-brilho-plus', 'combo-ppf-plus'],
  lavagens: ['tz-detail-premium', 'tz-detail', 'tz-manutencao'],
  polimentos: ['polimento-tecnico', 'polimento-comercial', 'polimento-localizado', 'farol-completa', 'farol-express', 'lixamento'],
  vitrificacao: ['tz-protection', 'vitrificacoes-especificas', 'manutencao-vitrificacao'],
  higienizacao: ['hig-tecido-com', 'hig-tecido-sem', 'hig-couro', 'impermeabilizacao', 'hig-teto', 'hig-banco', 'pelos'],
  ppf: ['ppf-full', 'ppf-frontal', 'ppf-kit-basico', 'ppf-localizado'],
  motos: ['combo-moto-shield', 'moto-polimento-tecnico', 'moto-polimento-comercial', 'moto-vitrificacao', 'moto-ppf-tanque', 'moto-premium', 'moto-detail', 'moto-manutencao'],
};

const CATEGORIAS = [
  /* Combos TZ: pacotes com preço fechado. cheio = soma dos serviços separados, na mesma ordem de p (null quando não há valor separado confirmado).
     jaInclui: serviços do catálogo que o combo já cobre (não são cobrados de novo). aPartir: valor inicial, sujeito a avaliação.
     Preços, serviços e se o combo aparece podem ser trocados no painel (tela Site). */
  {
    id: 'combos', menu: 'Combos TZ', titulo: 'Combos TZ', veiculo: 'carro', combos: true,
    intro: 'Pacotes completos por um valor menor do que os serviços separados.',
    notas: ['Valores sujeitos a avaliação prévia do veículo.', 'Os combos não se somam às ofertas de Natal: vale o desconto do combo ou o da oferta.', OBS_DURABILIDADE],
    servicos: [
      {
        id: 'combo-brilho-plus', prazo: 'Fusso Coat: proteção de até 12 meses', combo: true, foraNoNatal: true, nome: 'TZ Brilho Plus', lema: 'Brilho renovado, pintura protegida.', foto: 't/f101',
        etapas: ['Pré-lavagem', 'Lavagem técnica', 'Descontaminação da pintura', 'Medição da espessura do verniz', 'Proteção com fita das borrachas, plásticos e frisos', 'Corte, pra tirar riscos e marcas', 'Refino, pra tirar hologramas e deixar a pintura lisa', 'Lustro, pro brilho final', 'Aplicação da Fusso Coat'],
        p: [[HS, 449], [SUV, 499], [CAM, 599]], cheio: [599, 699, 799],
        inclui: ['Lavagem técnica preparatória', 'Descontaminação da pintura', 'Polimento técnico', 'Proteção com Fusso Coat'],
        jaInclui: ['polimento-tecnico', 'polimento-comercial', 'descont-leve', 'fusso'],
      },
      {
        id: 'combo-ceramic', prazo: 'Vitrificação: proteção de até 3 anos', combo: true, foraNoNatal: true, destaque: 'Destaque', nome: 'TZ Ceramic', lema: 'Brilho intenso e proteção cerâmica duradoura.', foto: 't/f117',
        etapas: ['Pré-lavagem', 'Lavagem técnica', 'Descontaminação da pintura', 'Medição da espessura do verniz', 'Proteção com fita das borrachas, plásticos e frisos', 'Corte, pra tirar riscos e marcas', 'Refino, pra tirar hologramas e deixar a pintura lisa', 'Lustro, pro brilho final', 'Limpeza dos resíduos do polimento e preparação da superfície', 'Aplicação do vitrificador na pintura', 'Vitrificação dos plásticos externos', 'Vitrificação do par de faróis', 'Tempo de cura e orientação dos cuidados'],
        p: [[HS, 999], [SC, 1199]], cheio: [1249, 1449],
        inclui: ['Lavagem técnica preparatória', 'Descontaminação da pintura', 'Polimento técnico', 'Vitrificação da pintura', 'Vitrificação dos plásticos externos', 'Vitrificação do par de faróis'],
        jaInclui: ['polimento-tecnico', 'polimento-comercial', 'descont-leve', 'tz-protection', 'vit-plasticos-ext', 'vit-farois'],
      },
      {
        id: 'combo-ppf-plus', combo: true, destaque: 'Destaque', nome: 'TZ PPF Plus', lema: 'Proteção nas áreas mais vulneráveis do veículo.', foto: 't/f133',
        etapas: ['Limpeza e preparação das superfícies', 'Corte da película transparente na medida de cada peça', 'Aplicação nas soleiras das portas', 'Aplicação nas conchas das maçanetas', 'Aplicação nas quinas das portas', 'Aplicação na tela da multimídia', 'Acabamento das bordas e conferência final'],
        p: [['', 580]], cheio: [800],
        inclui: ['PPF nas soleiras', 'PPF nas conchas das maçanetas', 'PPF nas quinas das portas', 'PPF na tela da multimídia'],
        jaInclui: ['ppf-kit-basico', 'tz-protecao-portas', 'ppf-multimidia'],
        obs: ['Mesmo valor para todos os portes.'],
      },
      {
        id: 'combo-full-protection', prazo: 'Vitrificação: proteção de até 3 anos', combo: true, destaque: 'Mais completo', nome: 'TZ Full Protection', lema: 'Proteção avançada para quem exige mais.', foto: 't/f122',
        etapas: ['Pré-lavagem', 'Lavagem técnica', 'Descontaminação da pintura', 'Medição da espessura do verniz', 'Proteção com fita das borrachas, plásticos e frisos', 'Corte, pra tirar riscos e marcas', 'Refino, pra tirar hologramas e deixar a pintura lisa', 'Lustro, pro brilho final', 'Limpeza dos resíduos do polimento e preparação da superfície', 'Aplicação do vitrificador na pintura', 'Vitrificação dos plásticos externos', 'Vitrificação do par de faróis', 'Aplicação do PPF nas soleiras, nas conchas das maçanetas e nas quinas das portas', 'Aplicação do PPF na tela da multimídia', 'Tempo de cura e orientação dos cuidados'],
        p: [[HS, 1399], [SC, 1599]], cheio: [2049, 2249],
        inclui: ['Lavagem técnica preparatória', 'Descontaminação da pintura', 'Polimento técnico', 'Vitrificação da pintura', 'Vitrificação dos plásticos externos', 'Vitrificação do par de faróis', 'PPF nas soleiras', 'PPF nas conchas das maçanetas', 'PPF nas quinas das portas', 'PPF na tela da multimídia'],
        jaInclui: ['polimento-tecnico', 'polimento-comercial', 'descont-leve', 'tz-protection', 'vit-plasticos-ext', 'vit-farois', 'ppf-kit-basico', 'ppf-multimidia'],
        obs: ['Não inclui PPF na carroceria inteira, só nas áreas listadas.'],
      },
      {
        id: 'combo-novo-de-novo', prazo: 'Fusso Coat: proteção de até 12 meses', combo: true, foraNoNatal: true, nome: 'TZ Novo de Novo', lema: 'Renovação por dentro e por fora.', foto: 't/h05',
        etapas: ['Aspiração completa do interior', 'Higienização dos bancos: produto pra soltar a sujeira, escovação com escova na parafusadeira e extração', 'Higienização do teto', 'Higienização dos carpetes e do porta-malas', 'Limpeza dos acabamentos internos e sanitização', 'Pré-lavagem', 'Lavagem técnica', 'Descontaminação da pintura', 'Medição da espessura do verniz', 'Proteção com fita das borrachas, plásticos e frisos', 'Corte, pra tirar riscos e marcas', 'Refino, pra tirar hologramas e deixar a pintura lisa', 'Lustro, pro brilho final', 'Aplicação da Fusso Coat'],
        /* cheio: higienização completa (a partir de 300) + teto (a partir de 100) + polimento técnico (499/599/699) + Fusso Coat (100). */
        p: [[HS, 749], [SUV, 899], [CAM, 999]], cheio: [999, 1099, 1199],
        inclui: ['Higienização dos bancos', 'Higienização do teto', 'Higienização dos carpetes', 'Higienização do porta-malas', 'Limpeza dos acabamentos internos', 'Lavagem técnica preparatória', 'Descontaminação da pintura', 'Polimento técnico', 'Proteção com Fusso Coat'],
        jaInclui: ['polimento-tecnico', 'polimento-comercial', 'descont-leve', 'fusso', 'hig-tecido-sem', 'hig-couro', 'hig-banco', 'hig-teto'],
      },
      {
        id: 'combo-comfort-protect', prazo: 'Vitrificação: proteção de até 3 anos', combo: true, aPartir: true, nome: 'TZ Comfort Protect', lema: 'Conforto por dentro, proteção por fora.', foto: 't/f118',
        etapas: ['Pré-lavagem', 'Lavagem técnica', 'Descontaminação da pintura', 'Medição da espessura do verniz', 'Proteção com fita das borrachas, plásticos e frisos', 'Corte, pra tirar riscos e marcas', 'Refino, pra tirar hologramas e deixar a pintura lisa', 'Lustro, pro brilho final', 'Limpeza dos resíduos do polimento e preparação da superfície', 'Aplicação do vitrificador na pintura', 'Vitrificação dos plásticos externos', 'Vitrificação do par de faróis', 'Aplicação da película de proteção térmica nos vidros', 'Tempo de cura e orientação dos cuidados'],
        p: [[HS, { min: 1499 }], [SC, { min: 1699 }]],
        cheio: [1899, 2199], /* TZ Protection 899/1099 + plásticos externos 250 + faróis 100 + película no carro todo (650 hatch/sedan, 750 SUV grande e caminhonete) */
        inclui: ['Aplicação de película de proteção térmica', 'Lavagem técnica preparatória', 'Descontaminação da pintura', 'Polimento técnico', 'Vitrificação da pintura', 'Vitrificação dos plásticos externos', 'Vitrificação do par de faróis'],
        jaInclui: ['polimento-tecnico', 'polimento-comercial', 'descont-leve', 'tz-protection', 'vit-plasticos-ext', 'vit-farois', 'pelicula-completo', 'pelicula-completo-grande'],
      },
    ],
  },

  {
    id: 'lavagens', menu: 'Lavagens', titulo: 'Lavagens automotivas', veiculo: 'carro',
    intro: 'Da manutenção periódica ao detalhamento mais criterioso, com proteção prolongada da pintura.',
    notas: [OBS_CONDICOES, OBS_DURABILIDADE],
    servicos: [
      {
        id: 'tz-manutencao', aviso: TAXA_SUJEIRA, nome: 'TZ Manutenção', nivel: 'Essencial',
        etapas: ['Pré-lavagem', 'Lavagem externa com técnica segura', 'Limpeza superficial das rodas e caixas de rodas', 'Secagem', 'Aspiração interna', 'Limpeza de manutenção do painel, portas e console', 'Proteção de pintura de até 30 dias', 'Pretinho nos pneus'],
        p: [['Valor de referência', 99]],
        desc: 'Indicada para veículos que recebem cuidados regularmente e precisam de uma manutenção periódica.',
        destaques: ['Lavagem externa com técnica segura', 'Proteção de pintura de até 30 dias'],
        inclui: ['Pré-lavagem', 'Lavagem externa com técnica segura', 'Limpeza superficial de rodas e caixas de rodas', 'Aspiração interna', 'Limpeza de manutenção do painel, portas e console', 'Proteção de pintura de até 30 dias', 'Aplicação de pretinho nos pneus'],
        obs: ['A limpeza das rodas e caixas de rodas é superficial, utilizando produtos apropriados e enxágue, sem detalhamento profundo.', 'Não inclui descontaminação, higienização profunda ou remoção de sujeiras severas.'],
      },
      {
        id: 'tz-detail', prazo: 'Proteção de pintura de até 30 dias', aviso: TAXA_SUJEIRA, nome: 'TZ Detail', nivel: 'Completo',
        etapas: ['Pré-lavagem', 'Lavagem externa detalhada', 'Limpeza das rodas e caixas de rodas', 'Secagem', 'Aspiração interna', 'Limpeza do painel, portas e console', 'Condicionamento dos plásticos internos e externos', 'Condicionamento dos bancos de couro, quando tiver', 'Sanitização interna', 'Proteção de pintura de até 30 dias', 'Pretinho nos pneus'],
        p: [['Valor de referência', 169]],
        desc: 'Indicada para clientes que desejam uma limpeza mais completa, com renovação do acabamento interno e externo.',
        destaques: ['Condicionamento dos plásticos internos e externos', 'Sanitização interna'],
        inclui: ['Pré-lavagem', 'Lavagem externa detalhada', 'Limpeza de rodas e caixas de rodas', 'Aspiração interna', 'Limpeza de painel, portas e console', 'Condicionamento dos plásticos internos e externos', 'Condicionamento dos bancos de couro, quando aplicável', 'Sanitização interna', 'Proteção de pintura de até 30 dias', 'Aplicação de pretinho nos pneus'],
        tempo: '3 a 4 horas',
        jaInclui: ['sanitizacao', 'cond-plasticos', 'cond-couro'],
      },
      {
        id: 'tz-detail-premium', aviso: TAXA_SUJEIRA, nome: 'TZ Detail Premium', nivel: 'Premium',
        etapas: ['Pré-lavagem técnica', 'Lavagem externa detalhada', 'Limpeza detalhada das rodas e caixas de rodas', 'Descontaminação leve da pintura', 'Secagem', 'Proteção de pintura de até 4 meses', 'Condicionamento das caixas de rodas', 'Aspiração interna', 'Detalhamento do painel, portas, console e cantos de portas', 'Condicionamento dos plásticos internos e externos', 'Condicionamento do couro, quando tiver', 'Sanitização interna', 'Selante sintético nos pneus'],
        p: [[HS, 299], [SC, 349]],
        desc: 'Indicada para clientes que desejam um detalhamento mais criterioso, associado à proteção prolongada da pintura.',
        destaques: ['Descontaminação leve da pintura', 'Proteção de pintura de até 4 meses'],
        inclui: ['Pré-lavagem técnica', 'Lavagem externa detalhada', 'Descontaminação leve da pintura', 'Proteção de pintura de até 4 meses', 'Limpeza detalhada das rodas', 'Limpeza detalhada das caixas de rodas', 'Condicionamento das caixas de rodas', 'Aspiração interna', 'Detalhamento do painel, portas e console', 'Limpeza dos cantos de portas', 'Condicionamento de plásticos internos e externos', 'Condicionamento do couro, quando aplicável', 'Sanitização interna', 'Selante sintético nos pneus'],
        obs: ['Não inclui polimento, desmontagem, higienização profunda, tratamento de motor ou descontaminação avançada.'],
        jaInclui: ['sanitizacao', 'descont-leve', 'cond-plasticos', 'cond-couro', 'cond-caixas'],
      },
    ],
    comparativo: {
      titulo: 'Compare as lavagens',
      colunas: ['tz-manutencao', 'tz-detail', 'tz-detail-premium'],
      linhas: [
        ['Pré-lavagem', 'Sim', 'Sim', 'Técnica'],
        ['Lavagem externa', 'Com técnica segura', 'Detalhada', 'Detalhada'],
        ['Descontaminação leve da pintura', '', '', 'Sim'],
        ['Proteção de pintura', 'Até 30 dias', 'Até 30 dias', 'Até 4 meses'],
        ['Rodas e caixas de rodas', 'Limpeza superficial', 'Limpeza', 'Limpeza detalhada e condicionamento das caixas'],
        ['Aspiração interna', 'Sim', 'Sim', 'Sim'],
        ['Painel, portas e console', 'Limpeza de manutenção', 'Limpeza', 'Detalhamento e limpeza dos cantos de portas'],
        ['Condicionamento de plásticos internos e externos', '', 'Sim', 'Sim'],
        ['Condicionamento do couro, quando aplicável', '', 'Sim', 'Sim'],
        ['Sanitização interna', '', 'Sim', 'Sim'],
        ['Pneus', 'Pretinho', 'Pretinho', 'Selante sintético'],
      ],
    },
  },

  {
    id: 'polimentos', menu: 'Polimentos', titulo: 'Polimentos e restauração', veiculo: 'carro',
    intro: 'Do brilho renovado à correção avançada da pintura, respeitando os limites técnicos de cada procedimento.',
    notas: [OBS_DURABILIDADE],
    servicos: [
      {
        id: 'polimento-comercial', fotoOferta: 't/f025',
        etapas: ['Lavagem preparatória', 'Descontaminação leve da pintura', 'Inspeção da pintura', 'Medição da espessura da pintura nas partes compatíveis', 'Polimento em etapa única, pra devolver o brilho (não é um serviço pra tirar riscos)', 'Aplicação do selante sintético Maker, com proteção de até 4 meses'],
        oferta: 'Devolve o brilho e deixa a pintura mais bonita, em uma etapa só. Não é para tirar riscos: para riscos, o indicado é o Polimento Técnico.', nome: 'Polimento Comercial', nivel: 'Essencial',
        p: [[HS, 249, 199], [SC, 349, 299]],
        desc: 'Também conhecido como polimento cristalizado, tem como objetivo recuperar o brilho e melhorar o acabamento visual da pintura.',
        destaques: ['Selante sintético Maker', 'Proteção de até 4 meses'],
        inclui: ['Lavagem preparatória', 'Descontaminação leve da pintura', 'Inspeção técnica da pintura', 'Medição da espessura da pintura em superfícies compatíveis', 'Polimento em etapa única', 'Aplicação do selante sintético Maker', 'Proteção de até 4 meses'],
        obs: ['O polimento comercial tem foco na recuperação do brilho e na melhoria estética da pintura, podendo reduzir pequenas imperfeições superficiais.', 'O selante utilizado também possui propriedades que ajudam a disfarçar temporariamente pequenas imperfeições. Esse efeito não representa a remoção definitiva dos riscos.', 'Não é indicado para clientes que desejam uma correção avançada da pintura.'],
        jaInclui: ['descont-leve'],
      },
      {
        id: 'polimento-tecnico', fotoOferta: 't/f065',
        etapas: ['Pré-lavagem', 'Lavagem técnica', 'Descontaminação da pintura', 'Medição da espessura do verniz', 'Proteção com fita das borrachas, plásticos e frisos', 'Corte, pra tirar riscos e marcas', 'Refino, pra tirar hologramas e deixar a pintura lisa', 'Lustro, pro brilho final', 'Acabamento e proteção final'],
        oferta: 'Corrige a pintura em etapas de corte, refino e lustro, tirando riscos, hologramas e outras marcas da pintura que têm correção.', nome: 'Polimento Técnico', nivel: 'Premium',
        p: [[HS, 499, 380], [SUV, 599, 420], [CAM, 699, 520]],
        desc: 'Procedimento de correção avançada da pintura, buscando o melhor resultado possível sem comprometer sua integridade.',
        destaques: ['Etapas de corte, refino e lustro, conforme necessidade', 'Avaliação das condições do verniz'],
        inclui: ['Lavagem técnica', 'Descontaminação da pintura', 'Inspeção técnica', 'Medição da espessura da pintura em superfícies compatíveis', 'Avaliação das condições do verniz', 'Etapas de corte, refino e lustro, conforme necessidade', 'Correção de riscos, hologramas e outras imperfeições corrigíveis', 'Acabamento e proteção final'],
        obs: ['O procedimento pode alcançar até 95% de correção dos defeitos corrigíveis, dependendo das condições da pintura.', 'A porcentagem de correção não é garantida. A prioridade será sempre preservar a integridade do verniz e da pintura original.', 'Riscos profundos, danos que ultrapassam o verniz e defeitos que exigem repintura não estão inclusos.'],
        jaInclui: ['descont-leve'],
        natal: {
          titulo: 'Polimento Técnico com Fusso Coat',
          etapas: ['Pré-lavagem e lavagem técnica', 'Descontaminação da pintura', 'Inspeção e medição da espessura do verniz', 'Proteção com fita das borrachas, plásticos e frisos', 'Corte, pra tirar riscos e marcas', 'Refino, pra tirar hologramas e deixar a pintura lisa', 'Lustro, pro brilho final', 'Aplicação da Fusso Coat'],
          brinde: 'Aplicação de Fusso Coat como proteção adicional, com durabilidade de até 12 meses, conforme uso e manutenção.',
          curto: 'aplicação de Fusso Coat como proteção adicional',
          inclui: ['fusso'],
          nota: 'O Fusso Coat dura até 12 meses, conforme uso e manutenção.',
        },
      },
      {
        id: 'polimento-localizado', nome: 'Polimento localizado', novo: true,
        etapas: ['Lavagem e descontaminação da peça', 'Medição da espessura do verniz', 'Proteção com fita das bordas e frisos', 'Corte, refino e lustro na peça, conforme a necessidade'],
        p: [['Por peça', { min: 100 }]],
        desc: 'Indicado para correção de riscos e marcas em regiões específicas da pintura, mediante avaliação técnica.',
      },
      {
        id: 'farol-express', nome: 'Restauração de faróis Express', novo: true,
        etapas: ['Proteção com fita ao redor do farol', 'Polimento do farol, indicado pra oxidação leve', 'Aplicação de proteção UV compatível'],
        p: [['O par', 149]],
        desc: 'Indicada para faróis com oxidação leve. Inclui polimento e aplicação de proteção UV compatível.',
      },
      {
        id: 'farol-completa', nome: 'Restauração completa de faróis', novo: true,
        etapas: ['Proteção com fita ao redor do farol', 'Lixamento técnico pra tirar a camada amarelada', 'Polimento até o farol ficar transparente', 'Aplicação de proteção UV apropriada ao estado do farol'],
        p: [['O par', { min: 250 }]],
        desc: 'Inclui lixamento técnico, polimento e aplicação de proteção UV apropriada, conforme o estado dos faróis.',
        obs: ['Danos internos, trincas e infiltrações não estão inclusos.'],
      },
      {
        id: 'lixamento', nome: 'Lixamento e polimento de peça', zap: 'lixamento',
        etapas: ['Medição da espessura da pintura', 'Proteção com fita das bordas e frisos', 'Lixamento da peça', 'Polimento pra tirar as marcas da lixa e devolver o brilho'],
        desc: 'Para defeitos que o polimento sozinho não remove: riscos mais profundos, casca de laranja, escorrimentos e sujeira na pintura. Sempre com medição da espessura da pintura antes, para trabalhar com segurança.',
        lista: [
          { id: 'lixamento-polimento-peca', curto: 'Lixamento + polimento, por peça', nome: 'Lixamento e polimento de peça (unidade)', preco: 'Sob consulta' },
          { id: 'lixamento-peca', curto: 'Lixamento, por peça', nome: 'Lixamento de peça (unidade)', preco: 'Sob consulta' },
          { id: 'lixamento-carro', curto: 'Lixamento do carro todo', nome: 'Lixamento do carro todo', preco: 'Sob consulta' },
        ],
      },
    ],
  },

  {
    id: 'vitrificacao', menu: 'Vitrificação', titulo: 'Vitrificação', veiculo: 'carro', destaque: true,
    intro: 'Proteção para a pintura e para superfícies específicas do veículo, com produtos compatíveis com cada superfície.',
    notas: [OBS_DURABILIDADE],
    servicos: [
      {
        id: 'tz-protection', fotoOferta: 't/f117',
        etapas: ['Pré-lavagem e lavagem técnica', 'Descontaminação da pintura', 'Medição da espessura da pintura nas partes compatíveis', 'Proteção com fita das borrachas, plásticos e frisos', 'Polimento técnico: corte, refino e lustro', 'Limpeza dos resíduos do polimento e preparação da superfície', 'Aplicação do vitrificador VX45, com proteção de até 3 anos, conforme uso e manutenção', 'Tempo de cura e orientação dos cuidados'],
        oferta: 'Polimento técnico e, em seguida, a vitrificação VX45, que protege a pintura por até 3 anos, conforme uso e manutenção.', nome: 'TZ Protection', kicker: 'Vitrificação de pintura', nivel: 'Premium',
        p: [[HS, 899], [SC, 1099]],
        desc: 'Vitrificação de pintura com polimento técnico e aplicação do vitrificador VX45.',
        destaques: ['Inclui polimento técnico', 'Proteção de até 3 anos, conforme uso e manutenção'],
        inclui: ['Lavagem técnica', 'Descontaminação leve da pintura', 'Inspeção técnica', 'Medição da espessura da pintura em superfícies compatíveis', 'Polimento técnico', 'Preparação da superfície', 'Aplicação do vitrificador VX45', 'Proteção de até 3 anos, conforme uso e manutenção'],
        beneficios: ['Brilho intenso', 'Facilidade de limpeza', 'Repelência à água', 'Proteção contra agentes contaminantes e ação dos raios UV', 'Preservação do acabamento da pintura'],
        tempo: '1 dia de serviço, respeitando as condições e o período de cura do produto',
        jaInclui: ['descont-leve'],
        natal: {
          titulo: 'Combo de Natal TZ Protection',
          brinde: 'Valores normais da vitrificação, com vitrificação do par de faróis e dos plásticos externos de brinde.',
          curto: 'vitrificação do par de faróis e dos plásticos externos',
          inclui: ['vit-farois', 'vit-plasticos-ext'],
          nota: 'Você paga o valor normal da vitrificação e leva os dois de brinde.',
          obs: ['A vitrificação dos faróis não inclui restauração, lixamento ou correção de danos existentes.', 'Utilizamos produtos específicos e compatíveis com cada superfície.'],
        },
      },
      {
        id: 'manutencao-vitrificacao', nome: 'Manutenção de vitrificação', novo: true,
        etapas: ['Lavagem técnica', 'Inspeção das condições da proteção', 'Limpeza da superfície', 'Aplicação de produto de manutenção compatível com o vitrificador'],
        p: [['', { min: 149 }]],
        inclui: ['Lavagem técnica', 'Inspeção das condições da proteção', 'Limpeza da superfície', 'Aplicação de produto de manutenção compatível com o vitrificador'],
        obs: ['Não inclui reaplicação completa do vitrificador ou polimento técnico.'],
      },
      {
        id: 'vitrificacoes-especificas', nome: 'Vitrificações específicas', zap: 'vitrificações específicas',
        etapas: ['Limpeza da peça', 'Preparação da superfície', 'Aplicação do vitrificador compatível', 'Tempo de cura'],
        desc: 'Todos os serviços incluem limpeza, preparação da superfície e aplicação de vitrificador compatível.',
        lista: [
          { id: 'vit-plasticos-ext', curto: 'Plásticos externos', nome: 'Vitrificação de plásticos externos', preco: { min: 250 } },
          { id: 'vit-plasticos-int', curto: 'Plásticos internos', nome: 'Vitrificação de plásticos internos', preco: 250 },
          { id: 'vit-couro', curto: 'Bancos de couro', nome: 'Vitrificação dos bancos de couro', preco: 250 },
          { id: 'vit-vidros', curto: 'Todos os vidros', nome: 'Vitrificação de todos os vidros', preco: 200 },
          { id: 'vit-rodas', curto: 'Quatro rodas', nome: 'Vitrificação das quatro rodas', preco: 200 },
          { id: 'vit-black-piano', curto: 'Black piano interno', nome: 'Vitrificação de black piano interno', preco: { min: 150 } },
          { id: 'vit-farois', curto: 'Par de faróis', nome: 'Vitrificação do par de faróis', preco: 100 },
          { id: 'vit-aro', curto: 'Aro avulso, unidade', nome: 'Vitrificação de aro avulso (unidade)', preco: 'Sob consulta' },
        ],
        obs: ['A vitrificação das rodas não inclui desmontagem.', 'A vitrificação de plásticos externos pode sofrer alteração de valor conforme a quantidade e o estado de conservação das peças.', 'A vitrificação dos faróis não inclui restauração.', 'A durabilidade segue as especificações do produto utilizado.'],
      },
    ],
  },

  {
    id: 'higienizacao', menu: 'Higienização', titulo: 'Higienização interna', veiculo: 'carro',
    intro: 'Limpeza profunda de bancos, carpetes e revestimentos, com sanitização interna.',
    notas: [OBS_CONDICOES],
    servicos: [
      {
        id: 'hig-tecido-sem', nome: 'Higienização completa de bancos de tecido sem remoção', kicker: 'Higienização completa', titulo: 'Bancos de tecido sem remoção',
        etapas: ['Inspeção dos bancos e do tecido', 'Aspiração completa', 'Aplicação de produto pra soltar a sujeira', 'Escovação com escova na parafusadeira', 'Extração da sujeira com aspirador', 'Limpeza dos carpetes e tapetes', 'Limpeza do painel, portas e console', 'Aplicação de sanitizante', 'Condicionamento dos plásticos', 'Secagem e acabamento (impermeabilização opcional, cobrada à parte)'],
        p: [['', { min: 300 }]],
        inclui: ['Aspiração completa', 'Limpeza profunda dos bancos', 'Limpeza dos carpetes e tapetes', 'Limpeza do painel, portas e console', 'Extração de sujeiras e resíduos', 'Sanitização interna', 'Condicionamento dos plásticos', 'Secagem e acabamento'],
        jaInclui: ['sanitizacao', 'cond-plasticos'],
      },
      {
        id: 'hig-tecido-com', nome: 'Higienização completa de bancos de tecido com remoção', kicker: 'Higienização completa', titulo: 'Bancos de tecido com remoção',
        etapas: ['Remoção dos bancos', 'Inspeção dos bancos e do tecido', 'Aspiração completa', 'Aplicação de produto pra soltar a sujeira', 'Escovação com escova na parafusadeira', 'Extração da sujeira com aspirador', 'Limpeza detalhada dos carpetes e das áreas que ficam embaixo dos bancos', 'Limpeza dos tapetes, painel, portas e console', 'Aplicação de sanitizante', 'Condicionamento dos plásticos', 'Secagem e reinstalação dos bancos (impermeabilização opcional, cobrada à parte)'],
        p: [['', { min: 400 }]],
        inclui: ['Remoção e reinstalação dos bancos', 'Aspiração completa', 'Limpeza profunda dos bancos', 'Limpeza detalhada dos carpetes e áreas acessíveis após a remoção', 'Limpeza dos tapetes, painel, portas e console', 'Extração de sujeiras e resíduos', 'Sanitização interna', 'Condicionamento dos plásticos', 'Secagem e acabamento'],
        obs: ['A remoção dos bancos será realizada somente quando houver condições técnicas e de segurança adequadas no local do atendimento, respeitando os procedimentos do fabricante.'],
        jaInclui: ['sanitizacao', 'cond-plasticos'],
      },
      {
        id: 'hig-couro', nome: 'Higienização completa de veículos com bancos de couro', kicker: 'Higienização completa', titulo: 'Veículos com bancos de couro',
        etapas: ['Inspeção dos bancos e do couro', 'Aspiração completa', 'Limpeza técnica dos bancos de couro, sem remover os bancos', 'Limpeza dos carpetes e tapetes', 'Limpeza do painel, portas e console', 'Condicionamento do couro', 'Condicionamento dos plásticos', 'Sanitização interna e acabamento final'],
        p: [['', { min: 250 }]],
        inclui: ['Aspiração completa', 'Limpeza técnica dos bancos de couro', 'Limpeza dos carpetes e tapetes', 'Limpeza do painel, portas e console', 'Condicionamento dos plásticos', 'Condicionamento do couro', 'Sanitização interna', 'Acabamento final'],
        jaInclui: ['sanitizacao', 'cond-plasticos', 'cond-couro'],
      },
      {
        id: 'hig-banco', nome: 'Higienização de banco avulso', novo: true,
        etapas: ['Inspeção do banco', 'Aplicação de produto pra soltar a sujeira', 'Escovação com escova na parafusadeira', 'Extração da sujeira com aspirador', 'Aplicação de sanitizante'],
        p: [['Por banco', 'Sob consulta']],
        desc: 'Para quem precisa limpar só um banco do veículo.',
        inclui: ['Aplicação de produto para soltar a sujeira', 'Escovação', 'Extração com aspirador', 'Aplicação de sanitizante'],
      },
      {
        id: 'hig-teto', nome: 'Higienização de teto', novo: true,
        etapas: ['Inspeção do forro', 'Aplicação de produto pra soltar a sujeira', 'Limpeza cuidadosa do forro', 'Secagem'],
        p: [['', { min: 100 }]],
        desc: 'Limpeza técnica do revestimento do teto, utilizando métodos de baixa umidade e respeitando as condições do tecido e da sua fixação.',
      },
      {
        id: 'impermeabilizacao', nome: 'Impermeabilização de bancos de tecido', novo: true,
        etapas: ['Bancos limpos e secos', 'Aplicação do impermeabilizante no tecido', 'Tempo de secagem'],
        p: [['', { min: 200 }]],
        desc: 'Aplicação de produto específico para reduzir a absorção de líquidos e facilitar a manutenção dos bancos.',
        obs: ['A impermeabilização não torna o tecido completamente imune a manchas ou líquidos.'],
      },
      {
        id: 'pelos', nome: 'Remoção excessiva de pelos de animais', novo: true,
        etapas: ['Aspiração inicial', 'Remoção dos pelos presos no tecido e nos carpetes', 'Aspiração final'],
        p: [['', 'Sob avaliação']],
        desc: 'Quantidades habituais de pelos e sujeiras fazem parte do serviço contratado, respeitando o nível de limpeza de cada pacote. Casos de acúmulo excessivo são avaliados individualmente, podendo haver ajuste no orçamento mediante aprovação prévia do cliente.',
      },
    ],
  },

  {
    id: 'ppf', menu: 'PPF', titulo: 'PPF: película de proteção de pintura', veiculo: 'carro', destaque: true,
    intro: 'Película de proteção transparente contra riscos leves e o desgaste do uso diário.',
    notas: ['A aplicação não inclui restauração ou correção de danos preexistentes.', OBS_DURABILIDADE],
    servicos: [
      {
        id: 'ppf-kit-basico', tempo: 'varia conforme o carro', fotoOferta: 't/f132',
        etapas: ['Limpeza e preparação das superfícies', 'Corte da película transparente na medida de cada peça', 'Aplicação nas soleiras das portas', 'Aplicação nas conchas das maçanetas', 'Aplicação nas quinas das portas', 'Acabamento das bordas e conferência final'],
        oferta: 'Película transparente nos pontos que mais riscam no dia a dia: soleiras, conchas das maçanetas e quinas das portas.', nome: 'PPF Kit Básico',
        p: [['', 550, 349, 'no Pix ou cartão à vista']],
        comTaxa: true, // parcelado no cartão com a taxa da maquininha (PAGAMENTO.taxasMaquininha)
        destaques: ['Soleiras das portas', 'Conchas das maçanetas', 'Quinas das portas'],
        inclui: ['Aplicação nas soleiras das portas', 'Aplicação nas conchas das maçanetas', 'Aplicação nas quinas das portas', 'Limpeza e preparação das superfícies', 'Instalação da película transparente'],
        beneficios: ['Proteção contra riscos leves', 'Redução do desgaste provocado pelo uso diário', 'Preservação da pintura nas áreas protegidas'],
        jaInclui: ['tz-protecao-portas'],
        obs: ['Já inclui as quinas e as conchas: não precisa somar a TZ Proteção de Portas.'],
      },
      {
        id: 'tz-protecao-portas', tempo: 'varia conforme o carro', fotoOferta: 't/p03',
        etapas: ['Limpeza e preparação das quinas e das conchas das maçanetas', 'Corte da película transparente na medida de cada peça', 'Aplicação nas quinas das 4 portas', 'Aplicação nas conchas das maçanetas das 4 portas', 'Acabamento das bordas e conferência final (não inclui as soleiras)'],
        oferta: 'Película transparente nas quinas e nas conchas das maçanetas das 4 portas, os pontos que mais lascam e riscam no dia a dia.', nome: 'TZ Proteção de Portas',
        p: [['As 4 portas', 300, 150]],
        destaques: ['Quinas das 4 portas', 'Conchas das 4 maçanetas'],
        inclui: ['Aplicação nas quinas das 4 portas', 'Aplicação nas conchas das maçanetas das 4 portas', 'Limpeza e preparação das superfícies', 'Instalação da película transparente'],
        beneficios: ['Proteção contra lascas na quina quando a porta encosta', 'Menos marcas de unha e anel na concha da maçaneta', 'Preservação da pintura nas áreas protegidas'],
        obs: ['Não inclui as soleiras.', 'Já está dentro do PPF Kit Básico.'],
      },
      {
        id: 'ppf-frontal', tempo: 'no mínimo 2 dias', prazo: 'Durabilidade de até 6 anos', nome: 'PPF Frontal', nivel: 'Premium',
        etapas: ['Avaliação do veículo e da pintura', 'Lavagem e descontaminação das peças', 'Corte da película transparente na medida das peças da frente', 'Aplicação nas peças combinadas na avaliação', 'Acabamento das bordas e conferência final'],
        p: [['', 'Sob consulta']],
        desc: 'Proteção da frente do veículo, a parte mais atingida por pedras, areia e insetos. Indicado para quem pega estrada.',
        destaques: ['Ideal para quem pega estrada', 'Valor conforme o modelo do veículo'],
        inclui: ['Avaliação do veículo e da pintura', 'Limpeza e preparação das superfícies', 'Aplicação da película transparente nas peças da frente, conforme o modelo e o combinado na avaliação', 'Acabamento nas bordas'],
        beneficios: ['Proteção contra pedras, areia e riscos leves', 'Película transparente, sem mudar a cor do carro', 'Durabilidade de até 6 anos, conforme uso e manutenção'],
        obs: ['O valor depende do modelo do veículo e das peças protegidas. Envie o modelo e o ano para receber o orçamento.', 'A aplicação não inclui restauração ou correção de danos preexistentes.'],
        fotos: [['t/f053', 'Carro branco com o PPF frontal aplicado'], ['t/f010', 'Película posicionada sobre o capô antes do corte'], ['t/f011', 'Película sobre o capô durante a aplicação']],
      },
      {
        id: 'ppf-full', tempo: '4 a 5 dias', prazo: 'Durabilidade de até 6 anos', nome: 'PPF Full', nivel: 'Premium',
        etapas: ['Avaliação do veículo e da pintura', 'Lavagem e descontaminação da pintura', 'Corte da película transparente na medida de cada peça', 'Aplicação em toda a pintura', 'Acabamento das bordas e conferência final'],
        p: [['', 'Sob consulta']],
        desc: 'Película em toda a pintura do veículo: a proteção mais completa contra riscos leves, pedras e o desgaste do dia a dia.',
        destaques: ['Toda a pintura protegida', 'Valor conforme o modelo do veículo'],
        inclui: ['Avaliação do veículo e da pintura', 'Limpeza e preparação das superfícies', 'Aplicação da película transparente em toda a pintura', 'Acabamento nas bordas'],
        beneficios: ['A proteção mais completa para a pintura', 'Película transparente, sem mudar a cor do carro', 'Durabilidade de até 6 anos, conforme uso e manutenção'],
        obs: ['O valor depende do modelo do veículo. Envie o modelo e o ano para receber o orçamento.', 'A aplicação não inclui restauração ou correção de danos preexistentes.'],
      },
      {
        id: 'ppf-localizado', tempo: 'varia conforme a peça', nome: 'PPF localizado', zap: 'PPF localizado',
        etapas: ['Limpeza e preparação da peça', 'Corte da película transparente na medida da peça', 'Aplicação da película', 'Acabamento das bordas'],
        lista: [
          { id: 'ppf-multimidia', curto: 'Multimídia', nome: 'PPF multimídia', preco: 250 },
          { id: 'ppf-farol-un', curto: 'Farol transparente, unidade', nome: 'PPF farol transparente, unidade', preco: 280 },
          { id: 'ppf-farol-par', curto: 'Faróis transparentes, par', nome: 'PPF faróis transparentes, par', preco: 500 },
          { id: 'ppf-black-piano', curto: 'Black piano interno', nome: 'PPF black piano interno', preco: { min: 200 } },
          { id: 'ppf-farol-fume', curto: 'Farol fumê, unidade', nome: 'PPF farol fumê, unidade', preco: 300 },
          { id: 'ppf-capo', curto: 'Capô', nome: 'PPF no capô', preco: 'Sob consulta' },
          { id: 'ppf-teto', curto: 'Teto', nome: 'PPF no teto', preco: 'Sob consulta' },
          { id: 'ppf-parachoque-d', curto: 'Para-choque dianteiro', nome: 'PPF no para-choque dianteiro', preco: 'Sob consulta' },
          { id: 'ppf-parachoque-t', curto: 'Para-choque traseiro', nome: 'PPF no para-choque traseiro', preco: 'Sob consulta' },
          { id: 'ppf-porta', curto: 'Porta, unidade', nome: 'PPF em porta, unidade', preco: 'Sob consulta' },
          { id: 'ppf-paralama', curto: 'Para-lama, unidade', nome: 'PPF em para-lama, unidade', preco: 'Sob consulta' },
          { id: 'ppf-retrovisor', curto: 'Retrovisor, unidade', nome: 'PPF em retrovisor, unidade', preco: 'Sob consulta' },
          { id: 'ppf-outras', curto: 'Outras peças', nome: 'PPF em outras peças', preco: 'Sob orçamento' },
        ],
      },
    ],
  },

  {
    id: 'pelicula', menu: 'Película térmica', titulo: 'Película térmica', veiculo: 'carro',
    intro: 'Menos calor dentro do carro, proteção contra raios UV e mais privacidade, respeitando os limites de transparência da legislação.',
    notas: ['O valor depende do modelo do veículo e da película escolhida.'],
    servicos: [
      {
        id: 'pelicula-termica', nome: 'Película térmica', zap: 'película térmica', novo: true,
        etapas: ['Limpeza dos vidros', 'Corte da película na medida de cada vidro', 'Instalação da película', 'Acabamento e conferência'],
        desc: 'Instalação com limpeza dos vidros e acabamento conferido.',
        lista: [
          { id: 'pelicula-completo', curto: 'Carro completo: hatch, sedan e SUV pequeno', nome: 'Película térmica no carro completo (hatch, sedan e SUV pequeno)', preco: 650 },
          { id: 'pelicula-completo-grande', curto: 'Carro completo: SUV grande e caminhonete', nome: 'Película térmica no carro completo (SUV grande e caminhonete)', preco: 750 },
          { id: 'pelicula-parabrisa', curto: 'Para-brisa', nome: 'Película térmica no para-brisa', preco: 'Sob consulta' },
          { id: 'pelicula-vidro', curto: 'Vidro avulso, unidade', nome: 'Película térmica em vidro avulso (unidade)', preco: 'Sob consulta' },
        ],
      },
    ],
  },

  {
    id: 'estofados', menu: 'Sofá e estofados', titulo: 'Sofá e estofados', veiculo: 'carro', avulso: true,
    intro: 'Higienização no seu endereço: sofás, poltronas, cadeiras e colchões. O resultado nas manchas depende do tecido e do tempo delas.',
    notas: [
      'Os valores são "a partir de" e podem variar conforme as dimensões, o tecido e o nível de sujeira. O valor final é confirmado na avaliação.',
      'Atendimento mínimo de R$ 150 por orçamento, somando todos os itens.',
    ],
    servicos: [
      {
        id: 'sofa', nome: 'Higienização de sofá', novo: true, zap: 'higienização de sofá',
        etapas: ['Inspeção do tecido', 'Aplicação de produto pra soltar a sujeira', 'Escovação com escova na parafusadeira', 'Extração da sujeira com aspirador', 'Aplicação de sanitizante', 'Impermeabilização opcional, cobrada à parte'],
        desc: 'Cobrada por lugar, no seu endereço. Escolha o tipo do sofá.',
        lista: [
          { id: 'sofa-convencional', curto: 'Sofá convencional, por lugar', nome: 'Higienização de sofá convencional (por lugar)', preco: { min: 80 }, un: true },
          { id: 'sofa-retratil', curto: 'Retrátil ou reclinável, por lugar', nome: 'Higienização de sofá retrátil ou reclinável (por lugar)', preco: { min: 100 }, un: true },
          { id: 'sofa-l', curto: 'Sofá em L, por lugar', nome: 'Higienização de sofá em L (por lugar)', preco: { min: 100 }, un: true },
        ],
        fotos: [['t/e88', 'Sofá cinza pronto depois da higienização'], ['t/e87', 'Sofá higienizado no endereço do cliente']],
        destaques: ['Limpeza contra manchas, ácaros e odores', 'Impermeabilização opcional'],
        inclui: ['Inspeção do tecido', 'Aplicação de produtos profissionais', 'Escovação técnica', 'Extração das impurezas', 'Sanitização', 'Finalização aromática'],
      },
      {
        id: 'estofados-lista', nome: 'Outros estofados', zap: 'higienização de estofados',
        etapas: ['Inspeção do tecido', 'Aplicação de produto pra soltar a sujeira', 'Escovação com escova na parafusadeira', 'Extração da sujeira com aspirador', 'Aplicação de sanitizante', 'Impermeabilização opcional, cobrada à parte'],
        desc: 'Mesmo processo do sofá: inspeção do tecido, produtos profissionais, escovação técnica, extração das impurezas, sanitização e finalização aromática.',
        lista: [
          { id: 'poltrona', curto: 'Poltrona, unidade', nome: 'Higienização de poltrona', preco: { min: 100 }, un: true },
          { id: 'cadeira', curto: 'Cadeira estofada, unidade', nome: 'Higienização de cadeira estofada', preco: { min: 40 }, un: true },
          { id: 'almofada', curto: 'Almofada decorativa, unidade', nome: 'Higienização de almofada decorativa', preco: { min: 15 }, un: true },
          { id: 'puff', curto: 'Puff, unidade', nome: 'Higienização de puff', preco: { min: 50 }, un: true },
          { id: 'colchao-solteiro', curto: 'Colchão solteiro', nome: 'Higienização de colchão solteiro', preco: { min: 130 } },
          { id: 'colchao-casal', curto: 'Colchão casal', nome: 'Higienização de colchão casal', preco: { min: 180 } },
          { id: 'colchao-queen', curto: 'Colchão Queen', nome: 'Higienização de colchão Queen', preco: { min: 200 } },
          { id: 'colchao-king', curto: 'Colchão King', nome: 'Higienização de colchão King', preco: { min: 250 } },
          { id: 'cabeceira', curto: 'Cabeceira estofada', nome: 'Higienização de cabeceira estofada', preco: { min: 100 } },
          { id: 'impermeabilizacao-estofado', curto: 'Impermeabilização, por lugar', nome: 'Impermeabilização de estofado (por lugar)', preco: 'Sob consulta', desc: 'Aplicação de produto específico para reduzir a absorção de líquidos e facilitar a manutenção do estofado.' },
        ],
      },
    ],
  },

  {
    id: 'adicionais', menu: 'Adicionais', titulo: 'Produtos e serviços adicionais', veiculo: 'carro', avulso: true,
    intro: 'Complementos para o seu serviço, com valores para contratação junto com outro serviço.',
    notas: ['Os valores de adicionais consideram a contratação junto com outro serviço.', OBS_DESLOCAMENTO],
    servicos: [
      {
        id: 'adicionais-lista', nome: 'Tabela de adicionais', zap: 'serviços adicionais',
        lista: [
          { id: 'fusso', etapas: ['Pintura limpa e seca', 'Aplicação da Fusso Coat', 'Retirada do excesso e acabamento'], nome: 'Aplicação de Fusso Coat', preco: 100 },
          { id: 'enceramento', etapas: ['Pintura limpa e seca', 'Aplicação da cera', 'Retirada do excesso e lustro final'], nome: 'Enceramento técnico', preco: 100 },
          { id: 'sanitizacao', etapas: ['Aspiração do interior', 'Aplicação do sanitizante nos bancos, carpetes e acabamentos'], nome: 'Sanitização interna', preco: 50 },
          { id: 'descont-leve', etapas: ['Aplicação de produto descontaminante na pintura', 'Remoção dos resíduos grudados', 'Enxágue e secagem'], nome: 'Descontaminação leve da pintura', preco: 100 },
          { id: 'descont-avancada', etapas: ['Avaliação da pintura', 'Descontaminação química e mecânica, conforme a necessidade', 'Enxágue e secagem'], nome: 'Descontaminação avançada', preco: 'Sob orçamento' },
          { id: 'descont-vidros', etapas: ['Limpeza dos vidros', 'Remoção dos resíduos grudados', 'Limpeza final'], nome: 'Descontaminação de vidros', preco: 60 },
          { id: 'cond-plasticos', etapas: ['Limpeza dos plásticos internos', 'Aplicação do condicionador'], nome: 'Condicionamento de plásticos internos', preco: 40 },
          { id: 'cond-couro', etapas: ['Limpeza do couro', 'Aplicação do condicionador de couro'], nome: 'Condicionamento de couro', preco: 40 },
          { id: 'rodas-tecnica', etapas: ['Aplicação de produto nas rodas e caixas de rodas', 'Escovação', 'Enxágue'], nome: 'Limpeza técnica de rodas e caixas de rodas', preco: 60 },
          { id: 'motor', etapas: ['Proteção das partes elétricas', 'Aplicação de produto e pincelamento', 'Enxágue controlado e secagem', 'Condicionamento das partes plásticas e borrachas'], nome: 'Limpeza e condicionamento do motor', preco: 150 },
          { id: 'cond-caixas', etapas: ['Caixas de rodas limpas e secas', 'Aplicação do condicionador'], nome: 'Condicionamento das caixas de rodas', preco: 20 },
        ],
      },
    ],
    info: {
      titulo: 'Entenda as diferenças',
      itens: [
        ['Fusso Coat', 'Aplicação de proteção sintética premium, com foco em durabilidade, repelência à água e resistência às condições de uso. Proteção de até 12 meses, conforme manutenção.'],
        ['Enceramento técnico', 'Preparação e aplicação criteriosa de cera automotiva, com foco no brilho, acabamento e proteção da pintura. A durabilidade dependerá da cera utilizada.'],
        ['Descontaminação avançada', 'Contaminações severas, respingos de tinta, resíduos industriais e outros contaminantes de difícil remoção serão avaliados individualmente. Caso você contrate também um polimento, poderá ser oferecida uma condição especial no orçamento, conforme o trabalho necessário.'],
      ],
    },
  },

  {
    id: 'motos', menu: 'Motos', titulo: 'Motocicletas', veiculo: 'moto',
    intro: 'Lavagens, polimentos, vitrificação e PPF para motocicletas, sem desmontagem de componentes.',
    notas: ['Nenhuma modalidade inclui desmontagem de carenagens, rodas, banco ou componentes mecânicos.', 'Não aplicamos pretinho comum nos pneus da moto. Usamos o Tyrant, revitalizador antiderrapante feito para pneus de moto, que renova a cor sem tirar a aderência.', 'Não aplicamos produtos de condicionamento em discos de freio, superfícies de frenagem, pedaleiras ou outras áreas que possam comprometer a aderência e a segurança.', 'Motocicletas de grande porte ou com sujeira excessiva estão sujeitas à avaliação.', OBS_CONDICOES, OBS_DURABILIDADE],
    servicos: [
      {
        id: 'moto-manutencao', tipo: 'Lavagens', nome: 'TZ Moto Manutenção', nivel: 'Essencial',
        etapas: ['Pré-lavagem', 'Lavagem externa com técnica segura', 'Limpeza superficial das rodas e caixas de rodas', 'Pincelamento leve do motor e das áreas acessíveis do tanque', 'Secagem técnica', 'Proteção de pintura de até 30 dias', 'Revitalizador de pneus Tyrant, antiderrapante e próprio pra moto'],
        p: [['', 39]],
        destaques: ['Pneus com Tyrant antiderrapante', 'Proteção de pintura de até 30 dias'],
        inclui: ['Pré-lavagem', 'Lavagem externa com técnica segura', 'Limpeza superficial das rodas', 'Limpeza superficial das caixas de rodas e áreas de acúmulo de sujeira', 'Pincelamento leve do motor', 'Pincelamento das áreas acessíveis do tanque', 'Remoção de sujeiras leves', 'Secagem técnica', 'Proteção de pintura de até 30 dias', 'Revitalizador de pneus Tyrant, antiderrapante e próprio para moto'],
        obs: ['Não inclui desengraxe pesado, detalhamento profundo do motor ou limpeza técnica da corrente.'],
        opcional: 'corrente',
      },
      {
        id: 'moto-detail', tipo: 'Lavagens', nome: 'TZ Moto Detail', nivel: 'Completo',
        etapas: ['Pré-lavagem', 'Lavagem externa detalhada', 'Limpeza detalhada do motor nas áreas acessíveis', 'Limpeza detalhada das rodas e caixas de rodas', 'Limpeza técnica e lubrificação da corrente, quando tiver', 'Secagem', 'Condicionamento dos plásticos', 'Proteção de pintura de até 4 meses', 'Revitalizador de pneus Tyrant, antiderrapante e próprio pra moto'],
        p: [['', 79]],
        destaques: ['Limpeza técnica e lubrificação da corrente, quando aplicável', 'Proteção de pintura de até 4 meses'],
        inclui: ['Pré-lavagem', 'Lavagem externa detalhada', 'Limpeza detalhada do motor nas áreas acessíveis', 'Limpeza detalhada das rodas e caixas de rodas', 'Condicionamento dos plásticos', 'Limpeza técnica e lubrificação da corrente, quando aplicável', 'Proteção de pintura de até 4 meses', 'Secagem e acabamento', 'Revitalizador de pneus Tyrant, antiderrapante e próprio para moto'],
        jaInclui: ['corrente'],
      },
      {
        id: 'moto-premium', tipo: 'Lavagens', nome: 'TZ Moto Premium', nivel: 'Premium',
        etapas: ['Lavagem externa técnica e detalhada', 'Detalhamento do motor', 'Limpeza detalhada das rodas e caixas de rodas', 'Limpeza técnica e lubrificação da corrente, quando tiver', 'Secagem', 'Condicionamento do motor e das áreas compatíveis', 'Condicionamento dos plásticos', 'Proteção de pintura de até 12 meses', 'Revitalizador de pneus Tyrant, antiderrapante e próprio pra moto'],
        p: [['', 129]],
        destaques: ['Detalhamento do motor', 'Proteção de pintura de até 12 meses'],
        inclui: ['Lavagem externa técnica e detalhada', 'Detalhamento do motor', 'Condicionamento das superfícies compatíveis do motor', 'Limpeza detalhada das rodas e caixas de rodas', 'Condicionamento das áreas compatíveis', 'Condicionamento dos plásticos', 'Limpeza técnica e lubrificação da corrente, quando aplicável', 'Proteção de pintura de até 12 meses', 'Acabamento premium', 'Revitalizador de pneus Tyrant, antiderrapante e próprio para moto'],
        jaInclui: ['corrente'],
      },
      {
        id: 'moto-polimento-comercial', prazo: 'Proteção de até 4 meses', tipo: 'Polimentos', nome: 'Polimento Comercial de moto', kicker: 'Polimento de moto', titulo: 'Polimento Comercial', nivel: 'Essencial',
        etapas: ['Lavagem preparatória', 'Inspeção da pintura', 'Polimento pra devolver o brilho (não é um serviço pra tirar riscos)', 'Aplicação de proteção de até 4 meses'],
        p: [['', { min: 179 }]],
        inclui: ['Lavagem preparatória', 'Inspeção da pintura', 'Melhoria do brilho', 'Redução de pequenas imperfeições superficiais', 'Proteção de até 4 meses'],
        obs: OBS_MOTO_POLIMENTO,
      },
      {
        id: 'moto-polimento-tecnico', prazo: 'Proteção de até 12 meses', tipo: 'Polimentos', nome: 'Polimento Técnico de moto', kicker: 'Polimento de moto', titulo: 'Polimento Técnico', nivel: 'Premium',
        etapas: ['Lavagem preparatória', 'Inspeção da pintura', 'Proteção com fita das áreas sensíveis', 'Corte, refino e lustro, conforme a necessidade, pra corrigir os defeitos que têm correção', 'Aplicação de proteção de até 12 meses'],
        p: [['', { min: 299 }]],
        inclui: ['Lavagem preparatória', 'Inspeção da pintura', 'Correção avançada de defeitos corrigíveis', 'Polimento em múltiplas etapas, conforme necessidade', 'Proteção de até 12 meses'],
        obs: OBS_MOTO_POLIMENTO,
      },
      {
        id: 'moto-vitrificacao', tipo: 'Vitrificação', nome: 'Vitrificação de moto', zap: 'vitrificação de moto', novo: true,
        etapas: ['Limpeza da peça', 'Preparação da superfície', 'Aplicação do vitrificador compatível', 'Tempo de cura'],
        desc: 'Proteção cerâmica com brilho intenso, repelência à água e limpeza mais fácil.',
        lista: [
          { id: 'moto-vit-pintura', curto: 'Pintura', nome: 'Vitrificação de pintura de moto', preco: 150 },
          { id: 'moto-vit-plasticos', curto: 'Plásticos', nome: 'Vitrificação de plásticos de moto', preco: 100 },
          { id: 'moto-vit-motor', curto: 'Proteção cerâmica do motor', nome: 'Proteção cerâmica do motor de moto', preco: 100 },
        ],
      },
      {
        id: 'moto-ppf-tanque', tempo: 'varia conforme a moto', tipo: 'PPF', nome: 'PPF no tanque da moto', novo: true,
        etapas: ['Limpeza e preparação do tanque', 'Corte da película na medida do tanque', 'Aplicação da película transparente', 'Acabamento nas bordas'],
        p: [['', 'Sob consulta']],
        desc: 'Película transparente no tanque, contra riscos de zíper, roupas e joelhos e o desgaste do uso diário.',
        inclui: ['Limpeza e preparação do tanque', 'Aplicação da película transparente', 'Acabamento nas bordas'],
      },
      {
        id: 'combo-moto-shield', tipo: 'Combos TZ', combo: true, aPartir: true, nome: 'TZ Moto Shield', lema: 'Sua moto protegida em cada detalhe.', foto: 't/f125',
        etapas: ['Lavagem técnica preparatória', 'Descontaminação da pintura', 'Polimento técnico: corte, refino e lustro', 'Vitrificação da pintura', 'Vitrificação dos plásticos, dos aros e do farol', 'Proteção cerâmica do motor', 'PPF no velocímetro', 'Tempo de cura e orientação dos cuidados'],
        p: [['', { min: 699 }]],
        inclui: ['Lavagem técnica preparatória', 'Descontaminação da pintura', 'Polimento técnico', 'Vitrificação da pintura', 'Vitrificação dos plásticos', 'Vitrificação dos aros', 'Proteção cerâmica do motor', 'Vitrificação do farol', 'PPF no velocímetro'],
        jaInclui: ['moto-polimento-tecnico', 'moto-polimento-comercial', 'moto-vit-pintura', 'moto-vit-plasticos', 'moto-vit-motor'],
        obs: ['Valores sujeitos a avaliação prévia da moto.'],
      },
      {
        id: 'corrente', oculto: true, nome: 'Limpeza e lubrificação da corrente', avulso: true,
        etapas: ['Limpeza técnica da corrente', 'Aplicação de lubrificante compatível'],
        p: [['Adicional de lavagem', 30]],
        desc: 'Limpeza técnica e aplicação de lubrificante compatível com a corrente.',
      },
    ],
    comparativo: {
      titulo: 'Compare as lavagens de moto',
      colunas: ['moto-manutencao', 'moto-detail', 'moto-premium'],
      linhas: [
        ['Lavagem externa', 'Com técnica segura', 'Detalhada', 'Técnica e detalhada'],
        ['Motor', 'Pincelamento leve', 'Limpeza detalhada nas áreas acessíveis', 'Detalhamento e condicionamento das superfícies compatíveis'],
        ['Rodas e caixas de rodas', 'Limpeza superficial', 'Limpeza detalhada', 'Limpeza detalhada'],
        ['Condicionamento dos plásticos', '', 'Sim', 'Sim'],
        ['Limpeza técnica e lubrificação da corrente', '', 'Quando aplicável', 'Quando aplicável'],
        ['Proteção de pintura', 'Até 30 dias', 'Até 4 meses', 'Até 12 meses'],
        ['Secagem e acabamento', 'Secagem técnica', 'Secagem e acabamento', 'Acabamento premium'],
        ['Pneus', 'Tyrant antiderrapante', 'Tyrant antiderrapante', 'Tyrant antiderrapante'],
      ],
    },
  },
];

/* Natal: soma o valor dos brindes ao "De" de cada linha (linha.de). Sem preço de Natal, o cliente paga o preço normal
   e o desconto é o valor dos brindes. Calculado aqui para valer no site, no orçamento e no PDF. */
(() => {
  const preco = {};
  for (const c of CATEGORIAS) for (const s of c.servicos) for (const i of s.lista || [])
    preco[i.id] = typeof i.preco === 'number' ? i.preco : i.preco && i.preco.min != null ? i.preco.min : 0;
  for (const c of CATEGORIAS) for (const s of c.servicos) {
    const ids = s.natal && s.natal.inclui;
    if (!ids || !s.p) continue;
    const extra = ids.reduce((t, id) => t + (preco[id] || 0), 0);
    if (!extra) continue;
    s.natal.valorBrinde = extra;
    for (const l of s.p) if (typeof l[1] === 'number') { l.de = l[1] + extra; if (l[2] == null) l[2] = l[1]; }
  }
})();

// Adicionais oferecidos no formulário de orçamento, por tipo de veículo (ids acima).
const ADICIONAIS = {
  carro: ['fusso', 'enceramento', 'sanitizacao', 'descont-leve', 'descont-avancada', 'descont-vidros', 'cond-plasticos', 'cond-couro', 'rodas-tecnica', 'motor', 'cond-caixas'],
  moto: ['corrente'],
};

/*
  Pagamento: aparece no simulador de orçamento e na mensagem do WhatsApp.
  parcelasSemJuros: maior número de parcelas oferecido (1 = só à vista).
  taxasMaquininha: taxa da maquininha (InfinitePay), em %, por número de parcelas no crédito. Vale só para os serviços
            com comTaxa: true (ex.: Kit básico de PPF): o preço deles é o mesmo no Pix, débito e crédito à vista, e o parcelado
            sai pelo valor que deixa o preço do Pix limpo depois da taxa: preço / (1 - taxa). Os outros serviços seguem sem juros.
            Taxas do plano "em 1 dia útil" (Visa/Master, faturamento até R$20 mil), em infinitepay.io/taxas, lidas em 14/12/2026.
*/
const PAGAMENTO = { formas: 'Pix, cartão ou dinheiro', parcelasSemJuros: 3, taxasMaquininha: { 2: 5.39, 3: 6.12 } };

/*
  Fotos que podem ilustrar ofertas de Natal e pacotes promocionais (pasta assets/fotos).
  O painel só deixa escolher entre estas. A primeira é a foto padrão de um pacote.
  fotoOferta em um serviço escolhe a foto do card dele nas ofertas de Natal.
  oferta é a frase que explica o serviço no card da oferta; natal.nota explica o brinde.
*/
const FOTOS_PROMO = ['t/f025', 't/f132', 't/p03', 't/f065', 't/f117', 't/f029', 't/f061', 't/f014', 't/f122', 't/f101', 't/f053', 't/f007', 't/f043', 't/f121', 't/f123', 't/f056', 't/f088', 't/f045', 't/f004', 't/f002', 't/f005', 't/e88', 't/e87'];

/* Últimos serviços (página inicial): do mais recente para o mais antigo. Só carro, serviço e mês: nunca nome, telefone ou endereço de cliente.
   O painel (Site do cliente > Últimos serviços) pode trocar esta lista; enquanto não trocar, o site mostra esta.
   mes no formato 'AAAA-MM'; foto da lista FOTOS_ULTIMOS (sem placa e sem marca de outra estética). */
const ULTIMOS = [
  { carro: 'Jeep Compass branco', servico: 'Combo Natal: polimento técnico e Fusso Coat', mes: '2026-12', foto: 't/f144' },
  { carro: 'Ford Focus branco', servico: 'Combo Natal: polimento técnico e Fusso Coat', mes: '2026-12', foto: 't/f148' },
  { carro: 'Toyota Corolla preto', servico: 'Polimento técnico, Fusso Coat e PPF nas quinas e conchas', mes: '2026-12', foto: 't/f146' },
  { carro: 'Fiat Uno prata', servico: 'Vitrificação', mes: '2026-12', foto: 't/f147' }
];
const FOTOS_ULTIMOS = ['t/f148', 't/f144', 't/f145', 't/f146', 't/f147', 't/f137', 't/f140', 't/f141', 't/f142', 't/f092', 't/f077', 't/f045'].concat(FOTOS_PROMO.filter(f => !['t/f148', 't/f144', 't/f145', 't/f146', 't/f147', 't/f137', 't/f140', 't/f141', 't/f142', 't/f092', 't/f077', 't/f045'].includes(f)));

/*
  Simulador de orçamento: serviços que combinam com cada serviço escolhido.
  Só aparecem os que têm preço para o veículo e que ainda não estão no pedido (nem inclusos nele).
*/
const COMBINA = {
  'tz-manutencao': ['enceramento', 'descont-vidros', 'cond-plasticos'],
  'tz-detail': ['enceramento', 'descont-vidros', 'farol-express'],
  'tz-detail-premium': ['fusso', 'farol-express', 'motor'],
  'polimento-comercial': ['fusso', 'farol-express', 'descont-vidros'],
  'polimento-tecnico': ['fusso', 'farol-express', 'descont-vidros'],
  'polimento-localizado': ['enceramento', 'tz-detail'],
  'farol-express': ['vit-farois', 'tz-detail'],
  'farol-completa': ['vit-farois', 'tz-detail'],
  'tz-protection': ['vit-vidros', 'vit-rodas', 'farol-express'],
  'manutencao-vitrificacao': ['descont-vidros', 'rodas-tecnica'],
  'hig-tecido-sem': ['impermeabilizacao', 'sanitizacao', 'hig-teto'],
  'hig-tecido-com': ['impermeabilizacao', 'sanitizacao', 'hig-teto'],
  'hig-couro': ['cond-couro', 'sanitizacao', 'hig-teto'],
  'ppf-kit-basico': ['fusso', 'tz-detail'],
  'moto-manutencao': ['corrente', 'moto-vit-plasticos'],
  'moto-detail': ['corrente', 'moto-vit-pintura'],
  'moto-premium': ['corrente', 'moto-vit-pintura'],
  'moto-polimento-comercial': ['moto-vit-pintura', 'moto-vit-plasticos', 'corrente'],
  'moto-polimento-tecnico': ['moto-vit-pintura', 'moto-vit-plasticos', 'corrente'],
};

const PASSOS = [
  ['Monte o pedido', 'Escolha o serviço aqui no site e envie pelo WhatsApp.'],
  ['Avaliação prévia', 'Avaliamos as condições do veículo e confirmamos o necessário para executar o serviço no local.'],
  ['Agendamos o local', 'No seu endereço (com água e energia) ou no nosso espaço. A gente combina o dia e o horário.'],
  ['Você aprova', 'Qualquer serviço adicional só é realizado com a sua autorização.'],
];

// Perguntas marcadas com 'natal' só aparecem enquanto a campanha estiver no ar.
const PERGUNTAS = [
  ['Onde o serviço é realizado?', 'Você escolhe: no endereço que indicar, desde que o local tenha ponto de água e energia elétrica, ou no nosso espaço, na Rua Hill Moraes, 362, somente com agendamento. Serviços que exigem ambiente protegido são realizados somente em condições adequadas.'],
  ['Por que o preço é mais acessível?', 'Porque a TZ atende somente com agendamento, sem a estrutura de uma loja aberta o dia todo. A qualidade é a mesma de uma estética: técnica, produtos profissionais e acabamento.'],
  ['O valor pode mudar?', OBS_CONDICOES + ' ' + OBS_DESLOCAMENTO],
  ['O polimento remove todos os riscos?', 'Não. O Polimento Comercial recupera o brilho e pode reduzir pequenas imperfeições superficiais. O Polimento Técnico pode alcançar até 95% de correção dos defeitos corrigíveis, dependendo das condições da pintura, mas a porcentagem não é garantida. Riscos profundos, danos que ultrapassam o verniz e defeitos que exigem repintura não estão inclusos.'],
  ['Quanto tempo dura a proteção?', 'Depende do serviço: até 30 dias na TZ Manutenção e na TZ Detail, até 4 meses na TZ Detail Premium e no Polimento Comercial, até 12 meses com o Fusso Coat e até 3 anos na vitrificação TZ Protection. Nas motos, até 30 dias, 4 meses ou 12 meses, conforme o pacote. ' + OBS_DURABILIDADE],
  ['As promoções de Natal acumulam com outros descontos?', 'Não. As promoções valem somente para os serviços indicados e não são cumulativas.', 'natal'],
  ['Preciso autorizar serviços adicionais?', 'Sim. Serviços adicionais são realizados somente mediante a sua autorização.'],
];

const REGRAS = [
  'Atendimento a domicílio ou no espaço TZ (Rua Hill Moraes, 362), sempre com agendamento.',
  'No seu endereço, o local precisa ter ponto de água e energia elétrica.',
  'Avaliação prévia das condições do veículo.',
  'Confirmação das condições necessárias para execução do serviço no local.',
  'Serviços adicionais somente mediante autorização do cliente.',
  'Valores de adicionais consideram a contratação junto com outro serviço.',
  OBS_DESLOCAMENTO,
  'Serviços que exigem ambiente protegido são realizados somente em condições adequadas.',
  'Respeitamos os limites técnicos de cada procedimento.',
  'Não prometemos remoção total de riscos, manchas ou defeitos.',
  OBS_DURABILIDADE,
  'Promoções não cumulativas, válidas somente para os serviços indicados.',
];

// Polimento técnico em 8 etapas (seção "Processo" do site). [título, descrição]
const ETAPAS_POLIMENTO = [
  ['Pré-lavagem', 'Amolece e retira a sujeira mais pesada antes de qualquer contato com a pintura.'],
  ['Lavagem', 'Lavagem técnica para deixar a superfície limpa e segura para o polimento.'],
  ['Descontaminação', 'Remove contaminantes presos à pintura que a lavagem não tira.'],
  ['Medição de espessura', 'Medimos a pintura em superfícies compatíveis para saber até onde é seguro trabalhar.'],
  ['Fita', 'Isolamos borrachas, frisos e plásticos para protegê-los durante o processo.'],
  ['Corte', 'Trabalha os defeitos corrigíveis, conforme a necessidade de cada pintura.'],
  ['Refino', 'Tira as marcas deixadas pelo corte e prepara o acabamento.'],
  ['Lustro', 'Devolve profundidade e brilho antes da proteção final.'],
];

// Seção "Nem todo risco sai no polimento". [botão, título, explicação, profundidade do risco no desenho em px, alerta]
const RISCOS = [
  ['Risco superficial', 'O polimento pode resolver', 'Marcas leves e hologramas ficam na superfície do verniz. O Polimento Comercial pode reduzir pequenas imperfeições, e o Polimento Técnico trabalha os defeitos corrigíveis.', 22, false],
  ['Risco no verniz', 'A avaliação define o limite', 'O Polimento Técnico pode corrigir, conforme a espessura do verniz medida antes. A prioridade é preservar a pintura original, por isso a correção não é garantida.', 58, false],
  ['Passou do verniz', 'O polimento não resolve', 'Quando o risco chega à base, ao primer ou à chapa, o defeito exige repintura e não está incluso nos polimentos.', 150, true],
];
