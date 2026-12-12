#!/usr/bin/env node
/* Gera as páginas próprias de serviço a partir do index.html: polimento/, vitrificacao/, ppf/ e higienizacao/.
   Rode depois de qualquer mudança no index.html:   node tools/paginas.js
   Cada página é uma cópia do index.html com <base href="../"> (os caminhos de assets, estilo.css e dados.js continuam valendo),
   <html data-pagina="categoria"> (o script mostra só aquela categoria), outro título, descrição e foto do topo,
   e sem as seções que não têm a ver com o serviço. Sem dependências: só Node. */
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), SITE = 'https://yanlevii.github.io/TZAUTOWASH/';
const PAGINAS = [
  { pasta: 'polimento', cat: 'polimentos', nome: 'Polimento', foto: 't/f065', pos: '50% 55%',
    titulo: 'Polimento automotivo a domicílio em Fortaleza | TZ Auto Wash',
    desc: 'Polimento comercial e técnico, restauração de faróis e lixamento de peça em Fortaleza, a domicílio ou no nosso espaço. Veja o que cada um inclui e os preços.',
    h1: ['Polimento', 'com a pintura', 'medida antes.'],
    lead: 'Do brilho renovado à correção avançada da pintura, respeitando os limites do verniz. A domicílio ou no nosso espaço, com hora marcada.',
    manter: ['teste', 'camadas', 'etapas'] },
  { pasta: 'vitrificacao', cat: 'vitrificacao', nome: 'Vitrificação', foto: 't/f117', pos: '50% 55%',
    titulo: 'Vitrificação de pintura a domicílio em Fortaleza | TZ Auto Wash',
    desc: 'Vitrificação de pintura, plásticos, vidros e aros em Fortaleza, a domicílio ou no nosso espaço. Veja o que cada proteção inclui, a manutenção e os preços.',
    h1: ['Vitrificação', 'que protege', 'a pintura do dia a dia.'],
    lead: 'Proteção para a pintura e para superfícies específicas do veículo, com produtos compatíveis com cada superfície. A domicílio ou no nosso espaço.',
    manter: [] },
  { pasta: 'ppf', cat: 'ppf', nome: 'PPF', foto: 't/f132', pos: '50% 50%',
    titulo: 'PPF, película de proteção de pintura em Fortaleza | TZ Auto Wash',
    desc: 'PPF kit básico, frontal, full ou localizado em Fortaleza: película transparente contra riscos leves e o desgaste do uso diário. Veja o que inclui e os preços.',
    h1: ['PPF', 'película transparente', 'para a sua pintura.'],
    lead: 'Película de proteção transparente contra riscos leves e o desgaste do uso diário. Kit básico, frontal, full ou só na peça que você quer proteger.',
    manter: [] },
  { pasta: 'higienizacao', cat: 'higienizacao', nome: 'Higienização', foto: 't/h02', pos: '50% 50%',
    titulo: 'Higienização interna automotiva a domicílio em Fortaleza | TZ Auto Wash',
    desc: 'Higienização de bancos de tecido e couro, teto, impermeabilização e remoção de pelos em Fortaleza, a domicílio ou no nosso espaço. Veja os preços.',
    h1: ['Higienização', 'interna completa', 'de bancos, teto e carpetes.'],
    lead: 'Limpeza profunda de bancos, carpetes e revestimentos, com sanitização interna. A domicílio ou no nosso espaço, com hora marcada.',
    manter: [] },
];
const SECOES_OPCIONAIS = ['teste', 'camadas', 'etapas', 'trabalhos'];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function troca(s, de, para, nome) {
  const n = typeof de === 'string' ? s.split(de).length - 1 : (s.match(new RegExp(de.source, 'g' + de.flags.replace('g', ''))) || []).length;
  if (n !== 1) throw new Error(`Não achei uma vez só: ${nome} (${n}). O index.html mudou: ajuste tools/paginas.js.`);
  return s.replace(de, para);
}
function tiraSecao(s, id) {
  const ini = s.indexOf(`<section id="${id}"`);
  if (ini < 0) throw new Error(`Seção #${id} sumiu do index.html: ajuste tools/paginas.js.`);
  const fim = s.indexOf('\n  </section>', ini);
  const linha = s.lastIndexOf('\n', ini);
  return s.slice(0, linha) + s.slice(fim + '\n  </section>'.length);
}
const base = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const urls = [SITE];
for (const p of PAGINAS) {
  const url = SITE + p.pasta + '/';
  let s = base;
  s = troca(s, '<html lang="pt-BR">', `<html lang="pt-BR" data-pagina="${p.cat}">`, 'html');
  s = troca(s, '<meta charset="utf-8">', `<meta charset="utf-8">\n<!-- Gerado por tools/paginas.js a partir do index.html. Não edite aqui: edite o index.html e rode node tools/paginas.js. -->\n<base href="../">`, 'charset');
  s = troca(s, /<title>[^<]*<\/title>/, `<title>${esc(p.titulo)}</title>`, 'title');
  s = troca(s, /<meta name="claude:search"[^>]*>\n/, '', 'claude:search');
  s = troca(s, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`, 'description');
  s = troca(s, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, 'canonical');
  s = troca(s, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`, 'og:url');
  s = troca(s, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.titulo)}">`, 'og:title');
  s = troca(s, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`, 'og:description');
  s = troca(s, '<link rel="preload" as="image" href="assets/hero-1.webp" type="image/webp" fetchpriority="high">', `<link rel="preload" as="image" href="assets/fotos/${p.foto}.webp" type="image/webp" fetchpriority="high">`, 'preload');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', name: p.nome, serviceType: p.nome, url, description: p.desc, areaServed: { '@type': 'City', name: 'Fortaleza' },
      provider: { '@type': 'AutomotiveBusiness', name: 'TZ Auto Wash', url: SITE } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE },
      { '@type': 'ListItem', position: 2, name: p.nome, item: url }] }] };
  s = troca(s, '</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`, 'head');
  s = troca(s, '<a class="marca" href="#inicio"', '<a class="marca" href="./"', 'marca');
  s = troca(s, /<div class="topo-atalhos">[\s\S]*?<\/div>/, `<div class="topo-atalhos"><a href="./">Início</a><a href="#${p.cat}">Preços</a><a href="#clientes">Clientes</a><a href="#duvidas">Dúvidas</a></div>`, 'atalhos');
  s = troca(s, /(<div class="hero-slide ativo" style=")[^"]*(">\s*<picture>)<source type="image\/webp" srcset="assets\/hero-1\.webp"><img src="assets\/hero-1\.jpg" alt="" width="960" height="1280"/,
    `$1--pos:${p.pos};--pos-m:${p.pos};--origem:50% 50%$2<source type="image/webp" srcset="assets/fotos/${p.foto}.webp"><img src="assets/fotos/${p.foto}.jpg" alt="" width="720" height="960"`, 'hero foto');
  s = troca(s, /<h1><span class="l">[^<]*<\/span> <span class="l l2">[^<]*<\/span> <span class="l l3">[^<]*<\/span><\/h1>/,
    `<h1><span class="l">${esc(p.h1[0])}</span> <span class="l l2">${esc(p.h1[1])}</span> <span class="l l3">${esc(p.h1[2])}</span></h1>`, 'h1');
  s = troca(s, /<p class="lead">[^<]*<\/p>/, `<p class="lead">${esc(p.lead)}</p>`, 'lead');
  s = troca(s, '<div class="hero-texto">\n', `<div class="hero-texto">\n      <nav class="migalhas" aria-label="Você está em"><a href="./"><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Início</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.nome)}</span></nav>\n`, 'migalhas');
  s = troca(s, '<a class="btn" href="#servicos">Ver serviços e preços</a>', `<a class="btn" href="#${p.cat}">Ver o que inclui e os preços</a>`, 'botão serviços');
  for (const id of SECOES_OPCIONAIS) if (!p.manter.includes(id)) s = tiraSecao(s, id);
  fs.mkdirSync(path.join(RAIZ, p.pasta), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, p.pasta, 'index.html'), s);
  urls.push(url);
  console.log('ok', p.pasta + '/index.html');
}
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u, i) => `  <url><loc>${u}</loc><changefreq>monthly</changefreq><priority>${i ? '0.8' : '1.0'}</priority></url>`).join('\n') + '\n</urlset>\n');
console.log('ok sitemap.xml');
