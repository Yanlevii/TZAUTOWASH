# TZ Auto Wash: implementar o site

Esta pasta traz o site pronto e estático: sem build e sem dependências externas (fontes e gerador de PDF ficam em `assets/`). Para testar, basta abrir o `index.html` por um servidor local qualquer. Para publicar, siga o `PUBLICAR.md`.

- `index.html`: estrutura da página e lógica (catálogo, Natal, formulário, animações).
- `estilo.css`: visual do site (cores e fontes nas variáveis do `:root`). Também usado pela `gerenciar.html` e pela `404.html`.
- `dados.js`: fonte única de serviços, preços, descrições, regras, contatos, campanha, etapas do polimento e textos da seção de riscos.
- `gerenciar.html`: área da equipe com o gerador de orçamento em PDF (seção abaixo).
- `assets/`: imagens, fontes (`fonts/`, licença OFL) e o jsPDF (`js/`, licença MIT).
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `.nojekyll`: arquivos de publicação.
- `polimento/`, `vitrificacao/`, `ppf/`, `higienizacao/`, `lavagem/`, `pelicula/`, `sofa/`, `motos/`: páginas próprias de cada serviço, geradas a partir do `index.html` por `tools/paginas.js`. Não edite essas cópias: depois de mudar o `index.html`, rode `node tools/paginas.js` (também atualiza o `sitemap.xml`).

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
- Fotos: nenhuma placa legível e nenhuma marca de outra estética ou empresa para quem o dono prestou serviço (inclusive na blusa). Marcas de produtos e nomes de lojas ao fundo podem aparecer. Toda foto nova precisa passar por essa checagem antes de entrar no site.

## Campanha de Natal (`dados.js`, objeto `CAMPANHA`)

- `natalAtivo: true` liga as ofertas; `false` remove ofertas, brindes, preços promocionais, o link "Natal" do menu e o aviso no topo.
- `natalAte: 'AAAA-MM-DD'` é o último dia das ofertas. O dono definiu `'2026-12-31'`: as ofertas valem até 31/12/2026 inclusive (até 23:59 no horário do aparelho de quem visita), e a seção mostra "Válidas até 31/12/2026".
  - Vazio: as ofertas ficam no ar, sem data exibida.
  - Data passada: as ofertas saem do ar sozinhas.
  - Formato errado ou data inexistente (ex.: `'31/12/2026'`, `'2026-02-30'`): as ofertas saem do ar e um aviso aparece no console. Preferimos esconder a oferta a deixá-la no ar sem prazo.
- `foraNoNatal: true` num combo tira o combo do site enquanto a campanha estiver no ar e devolve sozinho depois. Hoje: TZ Brilho Plus, TZ Ceramic e TZ Novo de Novo, que têm o mesmo conteúdo das ofertas de Natal por um preço maior. No gerador de orçamentos eles continuam disponíveis.

## Imagens (`assets/`)

| Arquivo | Uso | Tamanho |
|---|---|---|
| `hero-1` (`.webp`, `.jpg`) | Porsche do topo da página inicial | 960 × 1280 |
| `hero-1-fosco.webp` | A mesma foto sem os reflexos da pintura, usada só na abertura (seção Animações). Se a `hero-1` mudar, refazer esta no mesmo enquadramento ou tirar o `data-fosco` do `.hero-slide` (aí o efeito escurece a própria foto) | 960 × 1280 |
| `fotos/cat/<categoria>` | Capa de cada card de "Escolha o serviço". `pelicula` é uma ilustração, porque ainda não há foto do serviço | 540 × 720 (`adicionais`: 720 × 460) |
| `videos/cat/<categoria>.mp4` | Vídeo curto dos cards, sem som, até ~270 KB (lista em `CAT_CLIPE`, no `index.html`) | 360 × 480, ~4 s |
| `fotos/farol-antes`, `fotos/farol-depois` (e `-m`, para celular) | Comparador de antes e depois. É o mesmo farol, com as duas fotos alinhadas | 1000 × 1000 e 640 × 640 |
| `fotos/t/`, `videos/t/` | Fotos e vídeos dos serviços (`MIDIA_CAT`), das ofertas, dos combos e de "Trabalhos" | 720 × 960 / 540 × 960 |
| `logo-tz.svg`, `favicon.svg`, `tz-icone.png` | Monograma para uso fora do site, ícone da aba e ícone da tela inicial | vetor / 180 × 180 |

- **Nenhuma foto se repete na página inicial.** Antes de usar uma foto em outra parte dela, conferir se já não aparece.
- O enquadramento da foto do topo fica no `style` do `.hero-slide`: `--pos` (computador), `--pos-m` (celular e tablet) e `--origem` (ponto para onde o zoom lento caminha).

## Página inicial (versão de 22/12/2026)

- Ordem: topo, garantias, fitas, **Escolha o serviço** (`#servicos` / `#categorias`), ofertas de Natal, pacotes do painel, combos (`#combosHome`), antes e depois (`#teste`), 8 etapas, últimos serviços, trabalhos, quem faz, depoimentos, como funciona, orçamento, dúvidas (com as condições de atendimento dobradas) e chamada final.
- "Nem todo risco sai no polimento" (`#camadas`, com `data-so-pagina`) só aparece na página de polimento.
- **Primeira tela do celular:** título e "Monte seu orçamento" sempre visíveis sem rolar, mesmo com a faixa de cookies aberta. As medidas estão no `estilo.css` (`--bloco`, `--aviso` e `--alto`). Se o texto do topo crescer, ajustar o `--bloco`.
- Ofertas, pacotes e combos usam `faixaHTML()`: grade no computador (os últimos cards dividem a linha, sem card sozinho) e faixa que desliza no celular, com setas e contador.
- Preços: `.linha` é uma grade (rótulo, valor e botão "+"). No celular, o valor antigo fica em cima do novo.
- Compartilhar: só um ícone no canto de cada card (`assets/js/compartilhar.js`).
- Google: nota no topo e nos depoimentos. O padrão está em `GOOGLE` (`dados.js`) e o painel tem prioridade. Se os dois links vierem trocados, o site e o painel corrigem: o de avaliar termina em `/review`.
- Orçamento: a barra de baixo (`.orc-pe`) mostra sempre o total, ou "a partir de" quando algum item tem valor inicial, e o botão de enviar.
- Cookies: faixa fina com Aceitar e Recusar. O Meta Pixel só carrega depois do aceite. O texto completo abre em "Saiba mais" e em "Cookies e privacidade", no rodapé.

## Visual

- Fontes: Barlow Condensed (títulos, caixa alta), Inter (texto) e Poppins 600 (só no "AUTO WASH" da logo). Hospedadas em `assets/fonts`.
- Preto, prata e dourado. O dourado é um degradê (`--grad-ouro`) usado em botões principais, destaques de título e detalhes.
- Os números do topo: a quantidade de serviços é contada do `dados.js`; "até 3 anos" vem da vitrificação TZ Protection.

## Área da equipe (`gerenciar.html`)

- Gerador de orçamento em PDF (jsPDF local). Os serviços e preços vêm do `dados.js`, por tipo de veículo, com opção de usar os preços de Natal. "A partir de" entra com o valor mínimo e um aviso; "sob orçamento" entra zerado para preencher.
- Histórico com busca, abrir, duplicar (número novo), gerar PDF de novo, excluir e backup/restauração em JSON. Tudo em `localStorage` (chaves `tzg-*`).
- Ajustes: nome e contato da empresa no PDF, validade padrão, próximo número, pagamento e observações padrão.
- PIN local (SHA-256 com sal): só evita curiosos no aparelho; não é autenticação. A página tem `noindex` e está bloqueada no `robots.txt`.
- O PDF não promete desconto no Pix nem garantia: o texto padrão de pagamento é "Pix, cartão ou dinheiro".

## Check-up do carro (`gerador/checkup.js` e `gerador/checkup.css`)

- Avaliação do carro na entrega (OK, Atenção ou Recomendado), com PDF A4, versão A5, WhatsApp, histórico e "Virar orçamento". Entra pelo botão na Agenda do painel.
- Serviços e preços vêm do `dados.js` e do Catálogo do painel. A lista `ITENS` só diz quais serviços combinam com cada item. Preço que não existe na tabela fica em branco.
- Na nuvem usa `painel/{uid}/checkups` e `painel/{uid}/checkupfotos`, separados de `painel/{uid}/dados`, para não pesar nem mexer no resto do painel. As regras atuais do Firestore já cobrem os dois.
- As fotos são comprimidas no aparelho (até ~400 KB; o limite do Firestore é 1 MB por documento).
- O QR code do PDF é fixo (WhatsApp da TZ). Se o número mudar, gerar outro.
- Os check-ups não entram no "Exportar backup" do painel.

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

- Gosto do dono: animação sim, exagero não. Nada de fotos passando sozinhas.
- Topo, uma vez por abertura: o carro aparece fosco, uma luz atravessa a tela e a pintura acende, com um brilho rápido em três pontos (`data-brilhos`, em pixels da foto). Depois, uma faixa de luz suave passa a cada 9 s.
- Cards de serviço: entram apagados e acendem um a um quando aparecem. No celular, um vídeo por vez, uma vez só; no computador, com o mouse em cima. Nada baixa com economia de dados, internet lenta, animações pausadas ou menos movimento pedido no aparelho.
- Antes e depois: arrastar em qualquer ponto da foto (ou setas do teclado). A linha faz um movimento de dica uma vez.
- 8 etapas: a linha acende conforme a página rola (vertical no celular, horizontal no computador).
- Foto grande (`ligarFotoGrande`): tocar numa foto de serviço abre ela a partir do próprio card e, ao fechar, ela volta para lá. No antes e depois, tocar continua trocando o lado; só o botão do canto amplia. Como a foto aparece inteira, conferir placas e marcas também no fundo dela.
- Orçamento (`mostrarFeito`): check dourado quando o WhatsApp é aberto. O site não sabe se a mensagem foi enviada, então o texto não pode afirmar isso.
- Página: blocos aparecem ao rolar, neve na seção de Natal (uma vez, menos de 5 s), pulso no botão do WhatsApp (2 vezes), sombra e linha de progresso no menu.
- Acessibilidade, que precisa ser mantida:
  - Quem pede menos movimento no sistema não vê animação nenhuma. Tudo depende da classe `anima` no `<html>`, ligada pelo script do `<head>`. Sem ela, a galeria vira uma faixa com rolagem lateral.
  - Botões de pausa no topo e na galeria param tudo o que se repete (exigência WCAG 2.2.2). A escolha fica salva no navegador (`localStorage`, chave `tz-animacoes`).
  - Se o JavaScript falhar, nada fica escondido: os blocos só começam invisíveis quando o script consegue mostrá-los, e há uma garantia que mostra tudo após 2,5 s.
- A tabela comparativa tem `position: relative` de propósito. Sem isso, os textos para leitores de tela escapam da rolagem e a página fica mais larga que a tela no celular.
- As fotos do topo terminam 24 px antes do fim do topo (`.hero-fundo { bottom: 24px }`) e as máscaras usam `mask-repeat: no-repeat`. As duas coisas são de propósito. Sem elas, aparece uma linha fina embaixo da foto em telas com escala de 125% ou 150%.
- O formulário abre o WhatsApp em outra aba. Se o navegador bloquear e a página estiver dentro de uma moldura (iframe), aparece o link "Abrir a conversa com a mensagem pronta" logo abaixo do botão.

## Publicação

- Endereço: `https://tzautowash.com.br` (arquivo `CNAME`), publicado pelo GitHub Pages a partir da branch `main`. O endereço está em `index.html` (canonical, og:url, og:image), `tools/paginas.js` (`SITE`), `robots.txt`, `assets/js/compartilhar.js`, `gerador/index.html` e `README.md`.
- Ao mudar `estilo.css`, `dados.js` ou `compartilhar.js`, trocar o `?v=` no `index.html`, no `gerador/index.html` e no `404.html`, e rodar `node tools/paginas.js`.
- O login do painel é com Google (Firebase): o domínio precisa estar em Authentication > Configurações > Domínios autorizados.
- O número do WhatsApp fica em `EMPRESA` (`dados.js`). Ele também aparece fixo no `index.html` (texto do `<noscript>`, mensagem de falha ao carregar os dados, `href` iniciais dos botões e o link alternativo do formulário, `zapAltLink`). Se o número mudar, atualizar esses pontos também.

## O que testar depois de mexer

- Celular (360 × 640 e 390 × 664): título e botão de orçamento na primeira tela, com e sem a faixa de cookies.
- Larguras de 320 a 1440 px sem rolagem lateral e sem texto cortado, na inicial e nas 8 páginas de serviço.
- Campanha de Natal ligada, no último dia e depois da data: as ofertas somem e os 3 combos voltam sozinhos.
- Orçamento: total na barra de baixo, valor "a partir de", envio com campo faltando e mensagem do WhatsApp.
- Comparador com o dedo, o mouse e o teclado; faixas com o dedo e com as setas.
- Links com `#svc-...` nas páginas de serviço param no card certo, abaixo da barra.
- Pausa das animações, menos movimento no sistema e nenhum erro no console.

## Painel comercial antigo (tarefa separada, só se o dono pedir)

O painel e o gerador de orçamento já existentes têm catálogo próprio com preços antigos. O documento do dono pede atualizar também seletores e sistemas de orçamento. Use `dados.js` como referência, preserve o histórico de orçamentos e clientes e não altere funcionalidades.
