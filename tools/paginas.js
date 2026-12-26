#!/usr/bin/env node
/* Gera as páginas próprias de serviço a partir do index.html: polimento/, vitrificacao/, ppf/ e higienizacao/.
   Rode depois de qualquer mudança no index.html:   node tools/paginas.js
   Cada página é uma cópia do index.html com <base href="../"> (os caminhos de assets, estilo.css e dados.js continuam valendo),
   <html data-pagina="categoria"> (o script mostra só aquela categoria), outro título, descrição e foto do topo,
   e sem as seções que não têm a ver com o serviço. Sem dependências: só Node. */
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), SITE = 'https://tzautowash.com.br/';
const PAGINAS = [
  { pasta: 'polimento', cat: 'polimentos', nome: 'Polimento', foto: 't/f135', pos: '35% 62%',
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
  { pasta: 'lavagem', cat: 'lavagens', extra: ['adicionais'], nome: 'Lavagem', foto: 't/f103', pos: '50% 55%',
    titulo: 'Lavagem detalhada a domicílio em Fortaleza | TZ Auto Wash',
    desc: 'Lavagem detalhada em Fortaleza, a domicílio ou no nosso espaço: TZ Manutenção, TZ Detail e TZ Detail Premium, com proteção de pintura. Veja o que inclui e os preços.',
    h1: ['Lavagem', 'detalhada', 'por dentro e por fora.'],
    lead: 'Da manutenção periódica ao detalhamento mais criterioso, com proteção de pintura. A domicílio ou no nosso espaço, com hora marcada.',
    manter: [] },
  { pasta: 'pelicula', cat: 'pelicula', nome: 'Película térmica', foto: null, midia: false,
    titulo: 'Película térmica automotiva em Fortaleza | TZ Auto Wash',
    desc: 'Película térmica no carro completo, no para-brisa ou em vidro avulso, em Fortaleza. Menos calor, proteção UV e privacidade. Veja os preços.',
    h1: ['Película térmica', 'menos calor', 'dentro do carro.'],
    lead: 'Menos calor, proteção contra raios UV e mais privacidade, respeitando os limites de transparência da legislação.',
    outrosRelatos: true,
    manter: [] },
  { pasta: 'sofa', cat: 'estofados', nome: 'Sofá e estofados', foto: 't/e88', pos: '45% 60%',
    titulo: 'Higienização de sofá e estofados em Fortaleza | TZ Auto Wash',
    desc: 'Higienização de sofá, poltrona, cadeira e colchão no seu endereço em Fortaleza: limpeza profunda contra manchas, ácaros e odores, com impermeabilização opcional.',
    h1: ['Sofá limpo', 'e higienizado', 'no seu endereço.'],
    lead: 'Higienização no seu endereço: sofás, poltronas, cadeiras e colchões, com sanitizante no fim e impermeabilização opcional.',
    quem: {
      titulo: 'do seu sofá',
      texto: 'Prazer, eu sou o Yan, da TZ Auto Wash. Além dos carros, cuido de sofá, poltrona, cadeira e colchão. Sou eu que avalio o tecido e executo o serviço, do orçamento à entrega.',
      local: ['No seu endereço', 'A higienização é feita aí, sem precisar tirar o estofado de casa.'],
      ultimo: ['Passo a passo', 'Inspeção, produto pra soltar a sujeira, escovação, extração com aspirador e sanitizante. Impermeabilização, se você quiser.'],
    },
    manter: [] },
  { pasta: 'motos', cat: 'motos', nome: 'Motos', foto: 't/f002', pos: '50% 55%',
    titulo: 'Lavagem, polimento e vitrificação de moto em Fortaleza | TZ Auto Wash',
    desc: 'Lavagem detalhada, polimento, vitrificação e PPF no tanque de moto em Fortaleza, com agendamento. Veja o que cada serviço inclui e os preços.',
    h1: ['Sua moto', 'limpa e protegida', 'em cada detalhe.'],
    lead: 'Lavagens, polimento, vitrificação e PPF no tanque, com o mesmo cuidado que a TZ tem com os carros. Com agendamento.',
    quem: {
      titulo: 'da sua moto',
      texto: 'Prazer, eu sou o Yan. São mais de 2 anos na estética automotiva, e a sua moto também passa pelas minhas mãos. Sou eu que avalio e executo o serviço, do orçamento à entrega.',
      ultimo: ['Cuidado em cada parte', 'Shampoo, foam, detalhamento e condicionamento dos plásticos.'],
    },
    outrosRelatos: true,
    manter: [] },
];
const SECOES_OPCIONAIS = ['teste', 'camadas', 'etapas', 'trabalhos', 'ultimos'];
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
/* Partes exclusivas de cada página (landing do serviço). O texto fica em tools/landing-dados.js. */
const LP = require('./landing-dados.js');
const ICONES = {
  medidor: '<path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.4"/>',
  camadas: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 16l8 4 8-4"/>',
  ok: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8"/>',
  local: '<path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  escudo: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  brilho: '<path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  gota: '<path d="M12 3c3.5 4.2 6 7.6 6 10.8a6 6 0 0 1-12 0C6 10.6 8.5 7.2 12 3z"/>',
  olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  estrada: '<path d="M8 3 4 21M16 3l4 18M12 4v3M12 10.5v3M12 17v3"/>',
  banco: '<path d="M8.5 3h4.5a2 2 0 0 1 2 2v8H9L7.5 5.4A2 2 0 0 1 8.5 3zM6 13h11a2 2 0 0 1 2 2v2H6zM8 17v4M17 17v4"/>',
};
const SVG = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ZAP_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 3C7 3 3 6.58 3 11c0 2.2 1 4.2 2.68 5.65L5 21l4.36-2.18c.84.19 1.73.29 2.64.29 5 0 9-3.58 9-8.05S17 3 12 3z"/></svg>';
const CHECK = '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 8.4l2.9 2.9 6.1-6.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* Rótulos e parágrafos de landing-dados.js já vêm em HTML confiável (são do próprio repositório); os demais textos são escapados. */
function landing(s, p) {
  const d = LP[p.pasta];
  if (!d) throw new Error('Sem conteúdo em tools/landing-dados.js para ' + p.pasta);
  const zap = 'https://wa.me/5585996558272?text=' + encodeURIComponent(d.zap);
  const servico = p.nome === 'PPF' ? 'PPF' : p.nome.toLowerCase();
  const btnZap = (cls, txt) => `<a class="btn ${cls}" href="${zap}" target="_blank" rel="noopener">${ZAP_SVG}${txt}</a>`;
  s = troca(s, /<div class="acoes">\n        <a class="btn btn-ouro" href="#orcamento">[\s\S]*?<\/div>/,
    `<div class="acoes">\n        ${btnZap('btn-ouro', `Pedir orçamento de ${esc(servico)}`)}\n        <a class="btn" href="#${p.cat}">Ver preços</a>\n      </div>`, 'botões do topo');
  s = troca(s, /<dl class="numeros" id="numeros">[\s\S]*?<\/dl>/, `<dl class="numeros" id="numeros">\n${d.numeros.map(([b, t]) =>
    `        <div><dt class="sr">${esc(t)}</dt><dd style="margin:0"><b>${esc(b)}</b><span>${esc(t)}</span></dd></div>`).join('\n')}\n      </dl>`, 'números');
  s = troca(s, /<section class="confianca" aria-label="Como trabalhamos">\n  <ul class="wrap">[\s\S]*?<\/ul>/,
    `<section class="confianca" aria-label="Por que fazer ${esc(servico)} na TZ">\n  <ul class="wrap">\n${d.destaques.map(([i, b, t]) =>
    `    <li>${SVG(ICONES[i])}<div><b>${esc(b)}</b><span>${esc(t)}</span></div></li>`).join('\n')}\n  </ul>`, 'destaques');
  s = troca(s, /(<div class="fita fita-1"><div class="fita-trilho" data-fita=")[^"]*/, `$1${esc(d.fita)}`, 'fita');
  const sobre = `  <section id="sobre" class="secao lp-sobre" aria-labelledby="t-sobre">
    <div class="wrap lp-sobre-grid">
      <div>
        <header class="secao-cab"><p class="eyebrow">O serviço</p><h2 id="t-sobre">${d.sobre.titulo}</h2></header>
        <div class="lp-texto">${d.sobre.texto.map(t => `<p>${esc(t)}</p>`).join('')}</div>
      </div>
      <ul class="lp-lista" aria-label="Benefícios">${d.sobre.lista.map(t => `<li>${CHECK}<span>${esc(t)}</span></li>`).join('')}</ul>
    </div>
  </section>
`;
  const escolha = `  <section id="escolha" class="secao" aria-labelledby="t-escolha" style="padding-top:0">
    <div class="wrap">
      <header class="secao-cab"><p class="eyebrow">Opções</p><h2 id="t-escolha">${d.escolha.titulo}</h2></header>
      <ul class="lp-opcoes">${d.escolha.cards.map(([n, tag, t]) => `<li class="lp-op"><span class="lp-op-tag">${esc(tag)}</span><h3>${esc(n)}</h3><p>${esc(t)}</p></li>`).join('')}</ul>
      <p class="lp-mais"><a class="btn btn-p" href="#${p.cat}">Ver o que cada um inclui e os preços</a></p>
    </div>
  </section>
`;
  const processo = d.etapas ? `  <section id="processo" class="secao" aria-labelledby="t-processo" style="padding-top:0">
    <div class="wrap">
      <header class="secao-cab"><p class="eyebrow">Processo</p><h2 id="t-processo">Como a TZ faz <span class="ouro">${esc(servico)}</span></h2></header>
      <ol class="passos">${d.etapas.map(([t, x], i) => `<li class="passo"><span class="passo-n" aria-hidden="true">${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(x)}</p></div></li>`).join('')}</ol>
    </div>
  </section>
` : '';
  const pratica = `  <section id="na-pratica" class="secao" aria-labelledby="t-pratica" style="padding-top:0">
    <div class="wrap">
      <header class="secao-cab"><p class="eyebrow">Trabalhos da TZ</p><h2 id="t-pratica">${esc(p.nome)} <span class="ouro">na prática</span></h2><p class="intro">Fotos e vídeos de serviços feitos pela TZ Auto Wash. Nas fotos de antes e depois, toque em Antes ou Depois para comparar.</p></header>
      <div id="midiaLP"></div>
      <p class="obras-rodape">Veja mais no <a data-insta href="https://www.instagram.com/tzautowash/" target="_blank" rel="noopener">@tzautowash</a></p>
    </div>
  </section>
`;
  s = troca(s, '  <div id="servicos"></div>\n', sobre + escolha + processo + (p.midia === false ? '' : pratica) + '  <div id="servicos"></div>\n', 'seções do serviço');
  const perguntas = `  <section id="perguntas" class="secao" aria-labelledby="t-perguntas" style="padding-top:0">
    <div class="wrap duvidas-grid">
      <header class="secao-cab">
        <p class="eyebrow">Dúvidas sobre ${esc(servico)}</p>
        <h2 id="t-perguntas">O que mais <span class="ouro">perguntam</span></h2>
        <p class="intro">Não achou a sua? Pergunte direto pra gente.</p>
        <div class="acoes">${btnZap('btn-p', 'Perguntar no WhatsApp')}</div>
      </header>
      <div class="faq">${d.faq.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('')}</div>
    </div>
  </section>

`;
  s = troca(s, '  <section id="orcamento"', perguntas + '  <section id="orcamento"', 'perguntas');
  s = troca(s, '<p class="eyebrow">Dúvidas</p>\n        <h2 id="t-duvidas">Perguntas que a gente responde</h2>', '<p class="eyebrow">Atendimento</p>\n        <h2 id="t-duvidas">Outras dúvidas</h2>', 'dúvidas gerais');
  s = troca(s, /<h2 id="t-final">[\s\S]*?<\/h2>\n      <p>[^<]*<\/p>/, `<h2 id="t-final">${d.final[0]}</h2>\n      <p>${esc(d.final[1])}</p>`, 'final');
  s = troca(s, /<a class="btn btn-zap" data-zap href="https:\/\/wa\.me\/5585996558272" target="_blank" rel="noopener">[\s\S]*?Falar no WhatsApp<\/a>/, btnZap('btn-zap', `Pedir orçamento de ${esc(servico)}`), 'botão final');
  return s;
}
const base = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const urls = [SITE];
for (const p of PAGINAS) {
  const url = SITE + p.pasta + '/';
  let s = base;
  s = troca(s, '<html lang="pt-BR">', `<html lang="pt-BR" data-pagina="${p.cat}"${p.extra ? ` data-extra="${p.extra.join(' ')}"` : ''}>`, 'html');
  s = troca(s, '<meta charset="utf-8">', `<meta charset="utf-8">\n<!-- Gerado por tools/paginas.js a partir do index.html. Não edite aqui: edite o index.html e rode node tools/paginas.js. -->\n<base href="../">`, 'charset');
  s = troca(s, /<title>[^<]*<\/title>/, `<title>${esc(p.titulo)}</title>`, 'title');
  s = troca(s, /<meta name="claude:search"[^>]*>\n/, '', 'claude:search');
  s = troca(s, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`, 'description');
  s = troca(s, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, 'canonical');
  s = troca(s, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`, 'og:url');
  s = troca(s, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(p.titulo)}">`, 'og:title');
  s = troca(s, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(p.desc)}">`, 'og:description');
  if (p.foto) s = troca(s, '<link rel="preload" as="image" href="assets/hero-1.webp" type="image/webp" fetchpriority="high">', `<link rel="preload" as="image" href="assets/fotos/${p.foto}.webp" type="image/webp" fetchpriority="high">`, 'preload');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', name: p.nome, serviceType: p.nome, url, description: p.desc, areaServed: { '@type': 'City', name: 'Fortaleza' },
      provider: { '@type': 'AutomotiveBusiness', name: 'TZ Auto Wash', url: SITE } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE },
      { '@type': 'ListItem', position: 2, name: p.nome, item: url }] }] };
  s = troca(s, '</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`, 'head');
  s = troca(s, '<a class="marca" href="#inicio"', '<a class="marca" href="./"', 'marca');
  s = troca(s, /<div class="topo-atalhos">[\s\S]*?<\/div>/, `<div class="topo-atalhos"><a href="./">Início</a><a href="#sobre">O que é</a><a href="#${p.cat}">Preços</a><a href="#perguntas">Dúvidas</a></div>`, 'atalhos');
  /* data-fosco e data-brilhos são da foto da página inicial; sem eles, o topo escurece a própria foto para fazer o efeito do brilho. */
  if (p.foto) s = troca(s, /(<div class="hero-slide ativo" style=")[^"]*" data-fosco="[^"]*" data-brilhos="[^"]*(">\s*<picture>)<source type="image\/webp" srcset="assets\/hero-1\.webp"><img src="assets\/hero-1\.jpg" alt="" width="960" height="1280"/,
    `$1--pos:${p.pos};--pos-m:${p.pos};--origem:50% 50%$2<source type="image/webp" srcset="assets/fotos/${p.foto}.webp"><img src="assets/fotos/${p.foto}.jpg" alt="" width="720" height="960"`, 'hero foto');
  s = troca(s, /<h1><span class="l">[^<]*<\/span> <span class="l l2">[^<]*<\/span> <span class="l l3">[^<]*<\/span><\/h1>/,
    `<h1><span class="l">${esc(p.h1[0])}</span> <span class="l l2">${esc(p.h1[1])}</span> <span class="l l3">${esc(p.h1[2])}</span></h1>`, 'h1');
  s = troca(s, /<p class="lead">[^<]*<\/p>/, `<p class="lead">${esc(p.lead)}</p>`, 'lead');
  s = troca(s, '<div class="hero-texto">\n', `<div class="hero-texto">\n      <nav class="migalhas" aria-label="Você está em"><a href="./"><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Início</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.nome)}</span></nav>\n`, 'migalhas');
  s = landing(s, p);
  if (p.quem) {
    s = troca(s, 'Quem cuida <span class="ouro">do seu carro</span>', `Quem cuida <span class="ouro">${p.quem.titulo}</span>`, 'quem título');
    s = troca(s, /<p class="quem-lead">[^<]*<\/p>/, `<p class="quem-lead">${esc(p.quem.texto)}</p>`, 'quem texto');
    const item = ([t, x]) => `<li><b>${esc(t)}</b><span>${esc(x)}</span></li>`;
    if (p.quem.local) s = troca(s, /<li><b>Qualidade não depende do local<\/b><span>[^<]*<\/span><\/li>/, item(p.quem.local), 'quem local');
    s = troca(s, /<li><b>Equipamento de alto nível<\/b><span>[^<]*<\/span><\/li>/, item(p.quem.ultimo), 'quem último');
  }
  /* Ainda não há depoimento desses serviços: avisa que os relatos são de outros. */
  if (p.outrosRelatos) s = troca(s, '<h2 id="t-clientes">Depoimentos <span class="ouro">de clientes</span></h2>',
    '<h2 id="t-clientes">Depoimentos <span class="ouro">de clientes</span></h2>\n        <p class="intro">Estes relatos são de outros serviços da TZ.</p>', 'relatos');
  for (const id of SECOES_OPCIONAIS) if (!p.manter.includes(id)) s = tiraSecao(s, id);
  fs.mkdirSync(path.join(RAIZ, p.pasta), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, p.pasta, 'index.html'), s);
  urls.push(url);
  console.log('ok', p.pasta + '/index.html');
}
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u, i) => `  <url><loc>${u}</loc><changefreq>monthly</changefreq><priority>${i ? '0.8' : '1.0'}</priority></url>`).join('\n') + '\n</urlset>\n');
console.log('ok sitemap.xml');
