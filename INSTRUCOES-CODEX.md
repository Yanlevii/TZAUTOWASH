# TZ Auto Wash: implementar o site

Esta pasta traz o site pronto e estático: sem build e sem dependências externas (fontes e gerador de PDF ficam em `assets/`). Para testar, basta abrir o `index.html` por um servidor local qualquer. Para publicar, siga o `PUBLICAR.md`.

- `index.html`: estrutura da página e lógica (catálogo, Natal, formulário, animações).
- `estilo.css`: visual do site (cores e fontes nas variáveis do `:root`). Também usado pela `gerenciar.html` e pela `404.html`.
- `dados.js`: fonte única de serviços, preços, descrições, regras, contatos, campanha, etapas do polimento e textos da seção de riscos.
- `gerenciar.html`: área da equipe com o gerador de orçamento em PDF (seção abaixo).
- `assets/`: imagens, fontes (`fonts/`, licença OFL) e o jsPDF (`js/`, licença MIT).
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `.nojekyll`: arquivos de publicação.
- `polimento/`, `vitrificacao/`, `ppf/`, `higienizacao/`: páginas próprias de cada serviço, geradas a partir do `index.html` por `tools/paginas.js`. Não edite essas cópias: depois de mudar o `index.html`, rode `node tools/paginas.js` (também atualiza o `sitemap.xml`).

## Tarefa

1. Publicar o site mantendo textos e preços exatamente como estão.
2. Manter `dados.js` como fonte única. Não repetir preços no HTML.
3. Manter tudo o que já funciona:
   - ofertas de Natal geradas a partir dos preços promocionais do catálogo: um card por serviço em oferta, com "de ~~R$ X~~ por R$ Y" em cada tamanho de veículo, a economia e um botão para o WhatsApp;
   - destaques de Natal (Polimento Técnico com Fusso Coat e Combo de Natal TZ Protection) no mesmo formato, com os preços, o brinde e as observações;
   - catálogo por veículo e categoria (seção abaixo);
   - descrições expansíveis e tabelas comparativas;
   - formulário que monta a mensagem e abre o WhatsApp (55 85 99655-8272);
   - adicionais que já fazem parte do serviço escolhido aparecem como "Já incluso" ou "Incluso na oferta de Natal" (campos `jaInclui` e `natal.inclui`);
   - layout para celular, tablet e computador.

## Regras

- Não inventar preços, condições de pagamento, parcelamento ou descontos.
- Não acumular descontos. O Pix vale apenas para o PPF Kit Básico (R$ 349).
- Não publicar valor fixo para remoção de pelos de animais.
- Não prometer remoção total de riscos, manchas ou defeitos.
- Fotos: nenhuma placa legível e nenhuma marca que não seja a da TZ Auto Wash. Isso inclui emblemas de montadoras, logos de outros estúdios e rótulos de produtos. Toda foto nova precisa passar por essa checagem antes de entrar no site.

## Campanha de Natal (`dados.js`, objeto `CAMPANHA`)

- `natalAtivo: true` liga as ofertas; `false` remove ofertas, brindes, preços promocionais, o link "Natal" do menu e o aviso no topo.
- `natalAte: 'AAAA-MM-DD'` é o último dia das ofertas. O dono definiu `'2026-12-31'`: as ofertas valem até 31/12/2026 inclusive (até 23:59 no horário do aparelho de quem visita), e a seção mostra "Válidas até 31/12/2026".
  - Vazio: as ofertas ficam no ar, sem data exibida.
  - Data passada: as ofertas saem do ar sozinhas.
  - Formato errado ou data inexistente (ex.: `'31/12/2026'`, `'2026-02-30'`): as ofertas saem do ar e um aviso aparece no console. Preferimos esconder a oferta a deixá-la no ar sem prazo.

## Imagens (`assets/`)

Para trocar uma foto, substitua o arquivo mantendo o mesmo nome e proporção.

| Arquivo | Uso | Tamanho |
|---|---|---|
| `porsche-1`, `porsche-2`, `porsche-3` (`.webp` e `.jpg`) | Fotos de fundo do topo, em sequência | 960 × 1280 (a 2 tem 960 × 1130) |
| `galeria-1.jpg` a `galeria-7.jpg` | Faixa "Trabalhos da TZ". A 1 e a 2 também são o fundo dos cards de destaque de Vitrificação e PPF (`CAT_FOTO` no `index.html`) | 480 × 640 |
| `logo-tz.svg` | Monograma TZ sozinho, para usar fora do site (redes, impressos). É o mesmo desenho do menu e do rodapé | vetor, 120 × 100 |
| `favicon.svg` | Ícone da aba do navegador: TZ branco e prata sobre quadrado preto | vetor |
| `tz-icone.png` | Ícone da tela inicial do celular (`apple-touch-icon`) e reserva do favicon | 180 × 180 |

- A 1ª foto do topo carrega com a página (`fetchpriority="high"`). As outras são criadas pelo script depois do carregamento, a partir de `data-foto` (nome do arquivo sem extensão).
- O enquadramento de cada foto do topo fica no `style` de cada `.hero-slide`:
  - `--pos`: enquadramento no computador;
  - `--pos-m`: enquadramento no celular e no tablet;
  - `--origem`: ponto para onde o zoom lento caminha.

## Catálogo de serviços (Carro, Moto e categorias)

- Em vez de mostrar todas as categorias uma embaixo da outra, a área "Serviços e preços" pede primeiro o veículo (Carro ou Moto) e depois a categoria. Só a categoria escolhida aparece embaixo; as outras ficam no HTML com `hidden`.
- Categorias com `destaque: true` em `dados.js` (hoje Vitrificação e PPF) aparecem primeiro, em cards grandes com foto e o selo "Destaque". As outras aparecem em cards pequenos com ícone. Os veículos vêm do campo `veiculo` de cada categoria; um veículo com uma categoria só (Moto) mostra direto os serviços.
- Ao abrir o site, aparece a primeira categoria em destaque (Vitrificação).
- Qualquer link para uma categoria ou para um serviço (menu, cards de Natal, `#svc-...`) mostra a categoria certa antes de rolar até ela. Um endereço aberto com `#ppf` ou `#svc-ppf-kit-basico` também funciona, assim como o botão voltar do navegador.
- No fim de cada categoria, o botão "Ver outras categorias" volta para a escolha.
- Na impressão, todas as categorias aparecem.

## Visual (versão de dez/2026)

- Fontes: Barlow Condensed (títulos, caixa alta), Inter (texto) e Poppins 600 (só no "AUTO WASH" da logo). Hospedadas em `assets/fonts`.
- Preto, prata e dourado. O dourado é um degradê (`--grad-ouro`) usado em botões principais, destaques de título e detalhes.
- Seções, em ordem: topo com fotos e números, faixa de garantias, fitas diagonais com os serviços, Natal, catálogo, "O brilho que a luz revela" (comparação 50/50 desenhada em canvas, marcada como simulação), "Nem todo risco sai no polimento" (camadas da pintura, textos em `RISCOS`), polimento técnico em 8 etapas (`ETAPAS_POLIMENTO`), trabalhos, como funciona, orçamento, dúvidas, chamada final e rodapé com a marca grande vazada.
- Os números do topo: a quantidade de serviços é contada do `dados.js`; "até 3 anos" vem da vitrificação TZ Protection.

## Área da equipe (`gerenciar.html`)

- Gerador de orçamento em PDF (jsPDF local). Os serviços e preços vêm do `dados.js`, por tipo de veículo, com opção de usar os preços de Natal. "A partir de" entra com o valor mínimo e um aviso; "sob orçamento" entra zerado para preencher.
- Histórico com busca, abrir, duplicar (número novo), gerar PDF de novo, excluir e backup/restauração em JSON. Tudo em `localStorage` (chaves `tzg-*`).
- Ajustes: nome e contato da empresa no PDF, validade padrão, próximo número, pagamento e observações padrão.
- PIN local (SHA-256 com sal): só evita curiosos no aparelho; não é autenticação. A página tem `noindex` e está bloqueada no `robots.txt`.
- O PDF não promete desconto no Pix nem garantia: o texto padrão de pagamento é "Pix, cartão ou dinheiro".

## Logo

- A logo é o monograma TZ (a barra de cima do T continua no Z) em branco e prata, sobre o preto (a marca é preto e branco; o dourado fica só nos botões e destaques do site), seguido de "AUTO WASH" em texto (Poppins 600, letras espaçadas). No rodapé, a linha "Estética automotiva" vai embaixo.
- O desenho está uma vez no começo do `<body>`, em `<symbol id="tz">`, e é usado no menu e no rodapé com `<use href="#tz">`. Para mudar a cor ou o desenho, mude só ali (e em `assets/logo-tz.svg`, que é a cópia para uso fora do site).
- A logo aparece uma vez no topo, na barra do menu; o texto do topo não repete a logo.

## Cabeçalho (barra do menu)

- No topo da página, a barra não tem fundo nem borda: só a logo e os botões sobre a foto. Ao rolar ou com o painel aberto, aparece uma camada escura translúcida com desfoque (`.topo::before`, classes `rolado` e `aberto`).
- Não colocar degradê nem borda na própria `.topo`. Era isso que formava a "barra preta": o degradê escurecia o alto da foto e, em telas com escala de 125%, se repetia na borda de baixo como uma linha escura.
- A transparência só existe com JavaScript (classe `js` no `<html>`, ligada pelo script do `<head>`). Sem script, a barra fica sempre sólida.
- `--topo-h` é a altura da barra: 72 px, e 64 px até 600 px de largura. O topo da página sobe essa medida (`margin-top` negativo) para a foto começar atrás da barra. Se a altura da barra mudar, mude só essa variável.
- Em todas as larguras: logo à esquerda, botões "Orçamento" e "Menu" à direita. Até 600 px, o "Orçamento" sai da barra e aparece dentro do painel.
- O botão "Menu" abre um painel com todas as seções: 5 colunas no computador, 3 até 900 px e 2 até 600 px. O painel fecha ao escolher um link, com Esc (o foco volta ao botão) ou ao clicar fora, e o botão usa `aria-expanded`. Com o painel aberto, o botão flutuante do WhatsApp some para não cobrir os links.
- No computador (a partir de 1100 px) aparecem também atalhos fixos: Serviços, Polimento, Trabalhos e Dúvidas.

## Animações

- Topo: fotos em sequência (7 s cada) com zoom lento e barras de progresso, entrada do texto em cascata, brilho no destaque dourado do título e reflexo no botão principal. As barras e o botão de pausa ficam centralizados embaixo da foto (longe do botão do WhatsApp); até 960 px, logo abaixo do menu.
- Página: blocos e cards aparecem ao rolar, cards sobem no hover, faixa da galeria corre sozinha (para com o mouse em cima), neve na seção de Natal (uma vez, menos de 5 s), pulso no botão do WhatsApp (2 vezes), sombra e linha de progresso no menu.
- Acessibilidade, que precisa ser mantida:
  - Quem pede menos movimento no sistema não vê animação nenhuma. Tudo depende da classe `anima` no `<html>`, ligada pelo script do `<head>`. Sem ela, a galeria vira uma faixa com rolagem lateral.
  - Botões de pausa no topo e na galeria param tudo o que se repete (exigência WCAG 2.2.2). A escolha fica salva no navegador (`localStorage`, chave `tz-animacoes`).
  - Se o JavaScript falhar, nada fica escondido: os blocos só começam invisíveis quando o script consegue mostrá-los, e há uma garantia que mostra tudo após 2,5 s.
- A tabela comparativa tem `position: relative` de propósito. Sem isso, os textos para leitores de tela escapam da rolagem e a página fica mais larga que a tela no celular.
- As fotos do topo terminam 24 px antes do fim do topo (`.hero-fundo { bottom: 24px }`) e as máscaras usam `mask-repeat: no-repeat`. As duas coisas são de propósito. Sem elas, aparece uma linha fina embaixo da foto em telas com escala de 125% ou 150%.
- O formulário abre o WhatsApp em outra aba. Se o navegador bloquear e a página estiver dentro de uma moldura (iframe), aparece o link "Abrir a conversa com a mensagem pronta" logo abaixo do botão.

## Antes de publicar

- Com o endereço final em mãos, trocar `SEU-ENDERECO` no `<head>` do `index.html` (canonical, og:url, og:image já prontos e comentados), no `robots.txt` e no `sitemap.xml`. A imagem de compartilhamento é `assets/og-tz.jpg` (1200 × 630).
- O número do WhatsApp fica em `EMPRESA` (`dados.js`). Ele também aparece fixo no `index.html` (texto do `<noscript>`, mensagem de falha ao carregar os dados, `href` iniciais dos botões e o link alternativo do formulário, `zapAltLink`). Se o número mudar, atualizar esses pontos também.

## Testes já feitos

- 26 cards de serviço e 4 cards de Natal, com os 6 preços promocionais e os 2 destaques. Conferido que cada preço "de" e "por", cada tamanho de veículo, o "no Pix", os brindes e as observações aparecem nos cards de Natal.
- Formulário: todos os tipos de veículo e serviços, com adicionais.
- Campanha ligada, desligada, com data passada e com data inválida. A data definida (31/12/2026) aparece na seção de Natal.
- Larguras de 320, 360, 375, 414, 768, 1024, 1107, 1280 e 1440 px sem rolagem lateral, em todas as categorias.
- Gerador de PDF: itens do catálogo por tipo de veículo, Natal, desconto, PDF de 2 páginas com condições, histórico.
- Catálogo: troca Carro/Moto, cards de categoria, links do menu, "Ver detalhes" do Natal, "Ver outras categorias" e endereço com `#svc-...` mostram a categoria certa e rolam até ela, abaixo da barra.
- Menu no computador e no celular: abre, fecha com Esc, fecha ao clicar fora e fecha ao escolher um link (que rola até a seção certa, abaixo da barra).
- Barra sem fundo no topo (sem linha embaixo) e translúcida ao rolar.
- Pausa das animações e modo sem animação.
- Nenhum erro no console.

## Painel comercial antigo (tarefa separada, só se o dono pedir)

O painel e o gerador de orçamento já existentes têm catálogo próprio com preços antigos. O documento do dono pede atualizar também seletores e sistemas de orçamento. Use `dados.js` como referência, preserve o histórico de orçamentos e clientes e não altere funcionalidades.
