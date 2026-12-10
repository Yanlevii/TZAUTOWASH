# Como colocar o site da TZ Auto Wash no ar

O site é estático (só arquivos), então funciona em qualquer hospedagem gratuita: GitHub Pages, Netlify ou Cloudflare Pages. Não tem build nem instalação.

## Antes de publicar (5 minutos)

1. Decida o endereço final (ex.: `https://tzautowash.com.br` ou `https://yanlevii.github.io/tz-autowash`).
2. Troque `SEU-ENDERECO` por esse endereço em:
   - `index.html` (3 linhas comentadas no `<head>`: canonical, og:url e og:image; tire o `<!--` e `-->`);
   - `robots.txt` e `sitemap.xml`.
3. Apague o arquivo `_versao-anterior.zip` (é só o backup do layout antigo).
4. Abra `index.html` no navegador e confira preços e WhatsApp.

## Opção A: GitHub Pages (mesmo esquema dos outros sites)

1. Crie um repositório público (ex.: `tz-autowash`) na conta Yanlevii.
2. Envie todos os arquivos desta pasta para a raiz do repositório (o `.nojekyll` também).
3. Em Settings > Pages: Source = "Deploy from a branch", branch `main`, pasta `/ (root)`.
4. Em 1 ou 2 minutos o link aparece ali mesmo.

Observação: a página `404.html` usa caminhos que começam com `/`. Ela fica perfeita com domínio próprio. No endereço `usuario.github.io/repositorio`, a página de erro aparece sem estilo, mas o resto do site funciona normal.

## Opção B: Netlify (arrastar e soltar)

Entre em app.netlify.com/drop e arraste esta pasta inteira. O link sai na hora.

## Domínio próprio (opcional, tem custo anual)

Registre em registro.br e aponte o domínio para a hospedagem escolhida (cada uma explica o passo a passo em "Custom domain").

## Área da equipe (gerenciar.html)

- Link discreto no rodapé do site: "Área da equipe". O Google não indexa essa página.
- No primeiro acesso, você cria um PIN. O PIN só evita curiosos naquele aparelho: não é um login de verdade.
- Os orçamentos ficam salvos no navegador de cada aparelho. Use "Baixar backup" no Histórico de vez em quando.
- Os preços do gerador de PDF vêm do `dados.js`: mudou o preço no site, mudou no orçamento.
