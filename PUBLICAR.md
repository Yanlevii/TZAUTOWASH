# Como colocar o site da TZ Auto Wash no ar

O site é estático (só arquivos), então funciona em qualquer hospedagem gratuita: GitHub Pages, Netlify ou Cloudflare Pages. Não tem build nem instalação.

## Antes de publicar (5 minutos)

O endereço do site já está definido: `https://tzautowash.com.br` (lista dos arquivos em INSTRUCOES-CODEX.md, seção Publicação).

1. Abra `index.html` no navegador e confira preços e WhatsApp.
2. Se o `index.html` mudou, rode `node tools/paginas.js` para atualizar as páginas de serviço.

## Opção A: GitHub Pages (mesmo esquema dos outros sites)

1. Crie um repositório público (ex.: `tz-autowash`) na conta Yanlevii.
2. Envie todos os arquivos desta pasta para a raiz do repositório (o `.nojekyll` também).
3. Em Settings > Pages: Source = "Deploy from a branch", branch `main`, pasta `/ (root)`.
4. Em 1 ou 2 minutos o link aparece ali mesmo.

Observação: a página `404.html` descobre sozinha se está no domínio próprio ou no `github.io`.

## Opção B: Netlify (arrastar e soltar)

Entre em app.netlify.com/drop e arraste esta pasta inteira. O link sai na hora.

## Domínio próprio (opcional, tem custo anual)

O domínio é `tzautowash.com.br`, registrado no Registro.br. Na zona de DNS, para o GitHub Pages:

- `tzautowash.com.br`, tipo A: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153` (quatro registros);
- `www.tzautowash.com.br`, tipo CNAME: `yanlevii.github.io`.

Depois que o endereço abrir, marque "Enforce HTTPS" em Settings > Pages.

## Área da equipe (gerenciar.html)

- Link discreto no rodapé do site: "Área da equipe". O Google não indexa essa página.
- No primeiro acesso, você cria um PIN. O PIN só evita curiosos naquele aparelho: não é um login de verdade.
- Os orçamentos ficam salvos no navegador de cada aparelho. Use "Baixar backup" no Histórico de vez em quando.
- Os preços do gerador de PDF vêm do `dados.js`: mudou o preço no site, mudou no orçamento.
