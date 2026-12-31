/* TZ Auto Wash: compartilhar combos, ofertas e serviços como imagem (story ou post) ou PDF.
   Lê o card já montado na página (título, foto, preços, o que inclui, brindes), então mostra
   sempre os mesmos preços e textos do site, inclusive o que o painel mudou.
   No iPhone abre a folha de compartilhar (WhatsApp, Instagram, Salvar imagem). Onde não der, baixa o arquivo. */
(function () {
  'use strict';
  if (!window.HTMLCanvasElement) return;
  var painel = document.currentScript && document.currentScript.hasAttribute('data-painel');
  var BASE = painel ? new URL('../',location.href).href : document.querySelector('base') ? document.baseURI : location.href;
  var url = function (p) { return new URL(p, BASE).href; };
  var EMP = typeof EMPRESA === 'object' && EMPRESA ? EMPRESA : { nome: 'TZ Auto Wash', telefone: '(85) 9 9655-8272', instagram: 'tzautowash', whatsapp: '5585996558272' };
  var SITE = 'tzautowash.com.br';
  var OURO = '#d8b062', OURO2 = '#f2d79b', OURO3 = '#a98337', TXT = '#f4f2ee', MUT = '#b3aea5';
  var FT = "'Barlow Condensed', 'Arial Narrow', sans-serif", FI = "Inter, system-ui, sans-serif";
  var FORMATOS = { story: { w: 1080, h: 1920, nome: 'Story' }, post: { w: 1080, h: 1350, nome: 'Ficha para conversa' } };

  var limpa = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var txt = function (el) { return el ? limpa(el.textContent) : ''; };
  var semSr = function (el) { if (!el) return ''; var c = el.cloneNode(true); c.querySelectorAll('.sr').forEach(function (x) { x.remove(); }); return limpa(c.textContent); };
  var nomeArq = function (s) { return 'TZ-' + limpa(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 50); };

  /* ---------- Dados do card ---------- */
  function fimNatal() {
    try { var d = typeof dataFimNatal === 'function' ? dataFimNatal() : null; return d ? d.toLocaleDateString('pt-BR') : ''; } catch (e) { return ''; }
  }
  function linkPublico(el) {
    var sec = el.closest('section[data-cat], #natal, #pacotes, #oferta-mes');
    var id = sec && sec.id, caminho = typeof PAGINAS !== 'undefined' && PAGINAS[id] || '';
    var ancora = el.id || id || 'servicos';
    return 'https://' + SITE + '/' + caminho.split('#')[0] + '#' + encodeURIComponent(ancora);
  }
  function copiarLink(el, alvo, msg, destino) {
    var botao = document.createElement('button');
    botao.type = 'button'; botao.textContent = 'Copiar link direto';
    botao.onclick = function () {
      var link = destino || linkPublico(alvo);
      function manual() { prompt('Copie o link:', link); }
      if (!navigator.clipboard || !navigator.clipboard.writeText) return manual();
      navigator.clipboard.writeText(link).then(function () { msg.textContent = 'Link copiado. Cole na conversa.'; }, manual);
    };
    el.querySelector('.tzc-acoes').appendChild(botao);
  }
  function ler(art) {
    var natalSec = !!art.closest('#natal'), pacote = art.classList.contains('pacote');
    var selos = Array.prototype.map.call(art.querySelectorAll('.selos .selo'), txt).filter(function (s) { return s && s !== 'Natal'; });
    var temNatal = natalSec || !!art.querySelector('.selo-natal') || !!art.querySelector('.precos s');
    var d = {
      link: linkPublico(art), titulo: semSr(art.querySelector('h3')),
      selo: natalSec ? 'Oferta de Natal' : pacote ? 'Pacote promocional' : temNatal && art.querySelector('.selo-natal') ? 'Oferta de Natal' : selos[0] || '',
      kicker: txt(art.querySelector('.kicker')),
      sub: txt(art.querySelector('.sub, .desc')),
      foto: '', itens: [], brindes: [], brindeTit: '', precos: [], economia: txt(art.querySelector('.economia')), validade: '', natal: temNatal,
    };
    var img = art.querySelector('img');
    if (img) d.foto = img.currentSrc || img.src;
    var lista = art.querySelector('.oferta-feito ul, .pac-itens') || art.querySelector('details.mais > ul') || art.querySelector('.destaques');
    var lis = art.querySelector('.combo-lista') ? art.querySelectorAll('.combo-lista li') : lista ? lista.querySelectorAll('li') : [];
    d.itens = Array.prototype.map.call(lis, txt).filter(Boolean);
    d.destaques = Array.prototype.map.call(art.querySelectorAll('.destaques li'), txt).filter(Boolean);
    var id = (art.id || '').replace(/^svc-/, '');
    var serv = typeof CATEGORIAS === 'undefined' ? null : CATEGORIAS.flatMap(function(c){return c.servicos}).find(function(s){return s.id === id});
    if (serv && !natalSec) {
      if (!serv.combo && !serv.inclui && serv.etapas) d.itens = serv.etapas.slice();
      if (serv.lista) d.opcoes = serv.lista;
      if (id==='lixamento') {
        d.itens=d.itens.filter(function(t){return !/^Polimento/i.test(t)});

      }
      if(id==='ppf-localizado') d.itens=d.itens.map(function(t){return t.replace('película transparente','película')});
      if(id==='estofados-lista') d.sub='Higienização por peça. A impermeabilização é um serviço à parte, cobrado por lugar.';
      if (id === 'ppf-localizado') d.sub = 'Proteção com filme PPF na peça escolhida. O preço varia por área. A aplicação não corrige danos existentes.';
      if (id==='estofados-lista'||id==='sofa') d.itens=d.itens.filter(function(t){return !/opcional/i.test(t)});
      if (id === 'adicionais-lista') d.sub = 'Cada serviço adicional é contratado separadamente.';
    }
    d.notas = Array.from(art.querySelectorAll('.tempo, .combo-obs, details.mais > p, .aviso-card > strong, .aviso-card > p, .brinde .obs'), txt)
      .filter(function(t,i,a){return t && a.indexOf(t)===i && !d.itens.includes(t) && t!==d.sub});
    if(id==='lixamento'){d.notas.push('Polimento somente na opção que inclui essa etapa.')}
    if (id==='sofa'||id==='estofados-lista') d.notas.push('Atendimento mínimo de R$ 150 em estofados. Impermeabilização cobrada à parte.');
    var cs = art.querySelector('.combo-selo'); if (cs && !d.selo) d.selo = txt(cs);
    var ecos = Array.prototype.map.call(art.querySelectorAll('.cb-eco'), function (e) { var m = /economia de (R\$\s?[\d.]+)/i.exec(txt(e)); return m ? m[1] : ''; }).filter(Boolean);
    if (!d.economia && ecos.length) {
      var num = function (v) { return +v.replace(/\D/g, ''); }, mx = ecos.reduce(function (a, b) { return num(b) > num(a) ? b : a; });
      d.economia = 'Economia de ' + (ecos.every(function (e) { return num(e) === num(mx); }) ? '' : 'até ') + mx;
    }
    var br = art.querySelector('.oferta-brinde');
    if (br) { d.brindeTit = 'De brinde'; d.brindes = Array.prototype.map.call(br.querySelectorAll('li'), txt).filter(Boolean); }
    else {
      var b2 = art.querySelector('.brinde');
      if (b2) { var st = b2.querySelector('strong'); d.brindeTit = 'De brinde no Natal'; var c = b2.cloneNode(true); c.querySelectorAll('strong, .obs').forEach(function (x) { x.remove(); }); d.brindes = [limpa(c.textContent)]; if (st && !d.kicker) d.kicker = txt(st); }
    }
    Array.prototype.forEach.call(art.querySelectorAll('.precos .linha'), function (l) {
      var v = l.querySelector('.valor'); if (!v) return;
      var s = v.querySelector('s'), b = v.querySelector('b'), smalls = Array.prototype.map.call(v.querySelectorAll('small'), txt);
      var aPartir = smalls.some(function (x) { return /a partir/i.test(x); });
      d.precos.push({
        rot: txt(l.querySelector('.rot')),
        de: s ? txt(s) : '',
        por: b ? txt(b) : semSr(v),
        nota: (aPartir ? 'a partir de' : '') , cond: smalls.filter(function (x) { return !/a partir/i.test(x); }).join(' '),
      });
    });
    if (/^Válid[oa] até/i.test(d.kicker)) d.validade = d.kicker;
    if (natalSec || (d.natal && art.querySelector('.selo-natal'))) { var f = fimNatal(); if (f) d.validade = 'Válido até ' + f; }
    Array.prototype.forEach.call(art.querySelectorAll('.obs'), function (o) { var t = txt(o); if (/^Válid[oa] até/i.test(t)) d.validade = t.replace(/\.$/, ''); });
    return d;
  }

  /* ---------- Desenho ---------- */
  var cacheImg = {};
  function carregar(src) {
    if (!src) return Promise.resolve(null);
    if (!cacheImg[src]) cacheImg[src] = new Promise(function (ok) { var i = new Image(); i.decoding = 'async'; var timer = setTimeout(falha, 8000);
      function falha() { clearTimeout(timer); delete cacheImg[src]; ok(null); }
      i.onload = function () { clearTimeout(timer); ok(i); }; i.onerror = falha; i.crossOrigin = 'anonymous'; i.src = src; });
    return cacheImg[src];
  }
  function fontes() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(['800 60px "Barlow Condensed"', '700 60px "Barlow Condensed"', '400 30px Inter', '600 30px Inter', '700 30px Inter'].map(function (f) { return document.fonts.load(f).catch(function () {}); }));
  }
  function quebrar(ctx, t, larg) {
    var pal = String(t).split(' '), linhas = [], at = '';
    pal.forEach(function (p) { var tst = at ? at + ' ' + p : p; if (ctx.measureText(tst).width > larg && at) { linhas.push(at); at = p; } else at = tst; });
    if (at) linhas.push(at);
    return linhas;
  }
  function corta(ctx, linhas, max, larg) {
    if (linhas.length <= max && linhas.every(function (l) { return ctx.measureText(l).width <= larg; })) return linhas;
    max = Math.min(max, linhas.length); if (!max) return [];
    var r = linhas.slice(0, max), u = r[max - 1];
    while (u.length && ctx.measureText(u + '…').width > larg) u = u.slice(0, -1).trim();
    r[max - 1] = u + '…';
    return r;
  }
  function rret(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function ouroGrad(ctx, x0, y0, x1, y1) { var g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, OURO2); g.addColorStop(.5, OURO); g.addColorStop(1, OURO3); return g; }
  function check(ctx, x, y, s) {
    ctx.save(); ctx.strokeStyle = OURO; ctx.lineWidth = s * .16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + s * .55); ctx.lineTo(x + s * .38, y + s * .9); ctx.lineTo(x + s, y + s * .15); ctx.stroke(); ctx.restore();
  }
  function iconeZap(ctx, x, y, s) {
    ctx.save(); ctx.fillStyle = '#25D366'; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s * .07; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * .3, Math.PI * .75, Math.PI * 2.55); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + s * .2, y + s * .82); ctx.lineTo(x + s * .26, y + s * .62); ctx.lineTo(x + s * .38, y + s * .74); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  /* Monta a lista de blocos de texto e mede a altura; k reduz fontes e itens até caber. */
  function blocos(ctx, d, W, k, story) {
    var L = W - 2 * 84, B = [];
    var add = function (font, cor, t, max, gap, extra) {
      ctx.font = font; var ls = quebrar(ctx, t, L - (extra && extra.ind || 0));
      var lh = parseInt(font.match(/(\d+)px/)[1], 10) * (extra && extra.lh || 1.18);
      B.push({ font: font, cor: cor, linhas: ls, lh: lh, gap: gap, extra: extra || {} });
    };
    var fT = Math.round((story ? 104 : 88) * k), fS = Math.round(30 * Math.max(k, .82)), fI = Math.round(30 * Math.max(k, .8));
    if (d.kicker && d.kicker !== d.validade && d.kicker.toLowerCase() !== d.titulo.toLowerCase()) add('700 ' + Math.round(34 * k) + 'px ' + FT, OURO, d.kicker.toUpperCase(), 1, 6, { esp: 3 });
    add('800 ' + fT + 'px ' + FT, TXT, d.titulo.toUpperCase(), 3, Math.round(18 * k), { lh: .98 });
    if (d.sub) add('400 ' + fS + 'px ' + FI, MUT, d.sub, story ? 3 : 2, Math.round(22 * k), { lh: 1.32 });
    var it = d.itens;
    if (it.length) {
      add('700 ' + Math.round(24 * k) + 'px ' + FI, OURO, 'O QUE ESTÁ INCLUSO', 1, 10, { esp: 4 });
      it.forEach(function (t, i) { add('500 ' + fI + 'px ' + FI, TXT, t, 2, (i === it.length - 1) ? Math.round(22 * k) : Math.round(8 * k), { ind: 52, check: true, lh: 1.25 }); });
    }
    if (d.brindes.length) {
      add('700 ' + Math.round(24 * k) + 'px ' + FI, OURO, d.brindeTit.toUpperCase(), 1, 10, { esp: 4 });
      d.brindes.forEach(function (t, i) { add('600 ' + fI + 'px ' + FI, OURO2, t, 2, i === d.brindes.length - 1 ? Math.round(22 * k) : Math.round(8 * k), { ind: 52, check: true, lh: 1.25 }); });
    }
    if (d.notas && d.notas.length) {
      add('700 23px '+FI, OURO, 'ANTES DE CONTRATAR', 1, 10, {esp:2});
      d.notas.forEach(function(t){add('400 24px '+FI, '#d0cdc8', t, 4, 9)});
    }
    var h = 0; B.forEach(function (b) { h += b.linhas.length * b.lh + b.gap; });
    return { B: B, h: h };
  }
  /* Moldura, marca e selo, iguais em todas as artes */
  function cabecalho(ctx, W, H, logo, selo) {
    /* Moldura */
    ctx.strokeStyle = ouroGrad(ctx, 0, 0, W, H); ctx.lineWidth = 4; rret(ctx, 26, 26, W - 52, H - 52, 34); ctx.stroke();
    /* Marca */
    var mx = 84, my = 74;
    if (logo) ctx.drawImage(logo, mx, my, 84, 70);
    ctx.fillStyle = TXT; ctx.font = '800 50px ' + FT; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
    ctx.fillText('TZ AUTO WASH', mx + 104, my + 52);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    /* Selo */
    if (selo) {
      ctx.font = '700 30px ' + FT; if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
      var st = selo.toUpperCase(), sw = Math.min(422, ctx.measureText(st).width + 48);
      ctx.fillStyle = ouroGrad(ctx, W - 84 - sw, 0, W - 84, 0); rret(ctx, W - 84 - sw, my + 6, sw, 58, 29); ctx.fill();
      ctx.fillStyle = '#111'; ctx.fillText(st, W - 84 - sw + 24, my + 46, sw - 48);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    }
  }
  /* Rodapé: linha de validade, WhatsApp, Instagram e site */
  function rodape(ctx, W, H, story, rod, linha) {
    /* Rodapé: validade, WhatsApp, Instagram, site */
    var fy = H - rod + 30;
    if (linha) { ctx.textAlign = 'center'; ctx.font = '600 28px ' + FI; ctx.fillStyle = MUT; ctx.fillText(linha, W / 2, fy, W - 160); ctx.textAlign = 'left'; fy += 12; }
    else fy -= 10;
    var lyb = fy + (story ? 34 : 26), alt = story ? 104 : 92;
    ctx.fillStyle = ouroGrad(ctx, 60, 0, W - 60, 0); rret(ctx, 60, lyb, W - 120, alt, alt / 2); ctx.fill();
    var tel = EMP.telefone, ins = '@' + EMP.instagram;
    ctx.font = '800 50px ' + FT; var wt = ctx.measureText(tel).width; ctx.font = '700 40px ' + FT; var wi = ctx.measureText(ins).width;
    var tot = 56 + 14 + wt + 54 + 44 + 12 + wi, sx = (W - tot) / 2, cy = lyb + alt / 2;
    iconeZap(ctx, sx, cy - 28, 56);
    ctx.fillStyle = '#111'; ctx.font = '800 50px ' + FT; ctx.fillText(tel, sx + 70, cy + 17);
    var ix = sx + 70 + wt + 54;
    ctx.save(); ctx.fillStyle = '#111'; ctx.globalAlpha = .9; ctx.fillRect(ix - 28, cy - 24, 2, 48); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#111'; ctx.lineWidth = 4; rret(ctx, ix + 4, cy - 18, 36, 36, 10); ctx.stroke(); ctx.beginPath(); ctx.arc(ix + 22, cy, 8, 0, 7); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#111'; ctx.font = '700 40px ' + FT; ctx.fillText(ins, ix + 52, cy + 14);
    ctx.textAlign = 'center'; ctx.font = '500 24px ' + FI; ctx.fillStyle = 'rgba(244,242,238,.55)';
    ctx.fillText('Fortaleza · a domicílio ou no nosso espaço · ' + SITE, W / 2, lyb + alt + (story ? 38 : 32)); ctx.textAlign = 'left';
  }
  function alturaPrecos(d, k) { var n = d.precos.length; return n ? 40 + n * Math.round(78 * k) + (d.economia ? 56 : 0) : 0; }

  function desenhar(d, fmt) {
    var F = FORMATOS[fmt], W = F.w, H = F.h, story = fmt === 'story';
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    return Promise.all([fontes(), carregar(d.foto || url('assets/hero-1.jpg')), carregar(url('assets/logo-tz.svg'))]).then(function (r) {
      var foto = r[1], logo = r[2];
      ctx.fillStyle = '#070708'; ctx.fillRect(0, 0, W, H);
      // Primeiro mede todas as etapas. Reduz a foto antes de estender a ficha.
      var rod = story ? 280 : 240, topo = Math.round(H * (story ? .36 : .30)), k, m, hp, dispo;
      for (var i=0; i<=5; i++) {
        k=1-i*.05;
        m=blocos(ctx,d,W,k,story); hp=alturaPrecos(d,k);
        if (topo+m.h+hp+rod+36<=H) break;
        topo=Math.max(220,topo-60);
      }
      var minimo=Math.ceil(topo+m.h+hp+rod+36);
      if (minimo>H) {
        cv.height=H=minimo;
        ctx.fillStyle='#070708'; ctx.fillRect(0,0,W,H);
      }
      dispo=H-rod-topo-hp-30;
      /* Foto do topo com degradê para o preto */
      var fh = topo + 32;
      if (foto) {
        var esc = Math.max(W / foto.width, fh / foto.height), w = foto.width * esc, h = foto.height * esc;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, fh); ctx.clip();
        ctx.drawImage(foto, (W - w) / 2, (fh - h) / 2, w, h);
        ctx.restore();
        var g = ctx.createLinearGradient(0, fh * .35, 0, fh); g.addColorStop(0, 'rgba(7,7,8,0)'); g.addColorStop(1, 'rgba(7,7,8,1)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, fh + 2);
        var g2 = ctx.createLinearGradient(0, 0, 0, 220); g2.addColorStop(0, 'rgba(7,7,8,.75)'); g2.addColorStop(1, 'rgba(7,7,8,0)');
        ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 220);
      }
      /* Brilho dourado discreto embaixo */
      var rg = ctx.createRadialGradient(W / 2, H, 0, W / 2, H, W * .9); rg.addColorStop(0, 'rgba(216,176,98,.16)'); rg.addColorStop(1, 'rgba(216,176,98,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, H * .4, W, H * .6);
      cabecalho(ctx, W, H, logo, d.selo);
      var y = topo + Math.max(0, (dispo - m.h) * (story ? .35 : .2));
      m.B.forEach(function (b) {
        ctx.font = b.font; ctx.fillStyle = b.cor;
        if ('letterSpacing' in ctx) ctx.letterSpacing = (b.extra.esp || 0) + 'px';
        b.linhas.forEach(function (l, j) {
          y += b.lh;
          if (b.extra.check && j === 0) check(ctx, 84, y - b.lh * .62, b.lh * .48);
          ctx.fillText(l, 84 + (b.extra.ind || 0), y - b.lh * .22, W-168-(b.extra.ind||0));
        });
        y += b.gap;
      });
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      /* Caixa de preços */
      if (d.precos.length) {
        var py = H - rod - hp, lin = d.precos, lh = Math.round(78 * k);
        ctx.fillStyle = 'rgba(255,255,255,.04)'; rret(ctx, 60, py, W - 120, hp - 10, 28); ctx.fill();
        ctx.strokeStyle = 'rgba(216,176,98,.45)'; ctx.lineWidth = 2; ctx.stroke();
        var yy = py + 20;
        lin.forEach(function (p, j) {
          yy += lh;
          var base = yy - lh * .3;
          var x = W - 100;
          ctx.textAlign = 'right';
          ctx.font = '800 ' + Math.round(62 * k) + 'px ' + FT; ctx.fillStyle = ouroGrad(ctx, 0, base - 60, 0, base);
          ctx.fillText(p.por, x, base);
          var wpor = ctx.measureText(p.por).width;
          x -= wpor + 18;
          if (p.de) {
            ctx.font = '500 ' + Math.round(30 * k) + 'px ' + FI; ctx.fillStyle = MUT;
            var wd = ctx.measureText(p.de).width; ctx.fillText(p.de, x, base - 6);
            ctx.strokeStyle = MUT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - wd - 2, base - 16); ctx.lineTo(x + 2, base - 16); ctx.stroke();
            x -= wd + 14;
            ctx.fillText('de', x, base - 6); x -= ctx.measureText('de').width + 10;
          } if (p.nota) {
            ctx.font = '500 ' + Math.round(26 * k) + 'px ' + FI; ctx.fillStyle = MUT; ctx.fillText(p.nota, x, base - 6); x -= ctx.measureText(p.nota).width + 10;
          }
          ctx.textAlign = 'left';
          if (p.rot || p.cond) {
            ctx.font = '600 ' + Math.round(32 * k) + 'px ' + FI; ctx.fillStyle = TXT;
            ctx.fillText([p.rot,p.cond].filter(Boolean).join(' · '),100,base-6,Math.max(80,x-110));
          }
          if (j < lin.length - 1) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(100, yy + 4, W - 200, 2); }
        });
        if (d.economia) { ctx.textAlign = 'center'; ctx.font = '700 ' + 30 + 'px ' + FI; ctx.fillStyle = OURO2; ctx.fillText(d.economia, W / 2, py + hp - 34, W - 200); ctx.textAlign = 'left'; }
      }
      rodape(ctx, W, H, story, rod, d.validade ? d.validade + ' · sujeito a avaliação do veículo' : '');
      return cv;
    });
  }
  var paraBlob = function (cv) { return new Promise(function (ok, no) { cv.toBlob(function (b) { if (b && b.size) ok(b); else no(new Error('Imagem vazia')); }, 'image/jpeg', .92); }); };

  /* Texto que vai junto (ou para copiar e colar no WhatsApp) */
  function texto(d) {
    var t = ['*' + d.titulo + '* · TZ Auto Wash'];
    if (d.sub) t.push(d.sub);
    if (d.itens.length) t.push('', 'O que está incluso:'), d.itens.forEach(function (i) { t.push('✓ ' + i); });
    if (d.brindes.length) t.push('', d.brindeTit + ':'), d.brindes.forEach(function (i) { t.push('🎁 ' + i); });
    if (d.precos.length) {
      t.push('');
      d.precos.forEach(function (p) { t.push((p.rot ? p.rot + ': ' : '') + (p.de ? 'de ~' + p.de + '~ por ' + (p.nota ? p.nota + ' ' : '') : p.nota ? p.nota + ' ' : '') + '*' + p.por + '*' + (p.cond ? ' ' + p.cond : '')); });
    }
    if (d.notas && d.notas.length) t.push('', 'Antes de contratar:', d.notas.join('\n'));
    if (d.economia) t.push(d.economia);
    if (d.validade) t.push(d.validade + '.');
    t.push('', 'Agende: https://wa.me/' + EMP.whatsapp + ' · Instagram @' + EMP.instagram, d.link || 'https://' + SITE + '/');
    return t.join('\n');
  }

  /* PDF de uma página com a arte (formato post) */
  var jspdfP = null;
  function jspdf() {
    if (window.jspdf) return Promise.resolve(window.jspdf);
    if (!jspdfP) jspdfP = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url('assets/js/jspdf.umd.min.js'); s.onload = function () { ok(window.jspdf); }; s.onerror = function () { jspdfP = null; s.remove(); no(new Error('PDF indisponível')); }; document.head.appendChild(s); });
    return jspdfP;
  }
  function pdfDe(cv) {
    return jspdf().then(function (J) {
      var doc = new J.jsPDF({ unit: 'px', format: [cv.width / 2, cv.height / 2], hotfixes: ['px_scaling'] });
      doc.addImage(cv.toDataURL('image/jpeg', .9), 'JPEG', 0, 0, cv.width / 2, cv.height / 2);
      doc.setProperties({ title: 'TZ Auto Wash' });
      return doc.output('blob');
    });
  }

  /* ---------- Folha de compartilhar ---------- */
  var css = '.tzc-btn{position:absolute;top:12px;right:12px;z-index:3;display:grid;place-items:center;width:42px;height:42px;padding:0;border-radius:50%;border:1px solid rgba(255,255,255,.24);background:rgba(7,7,8,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#f2d79b;cursor:pointer;transition:background .25s,border-color .25s}'
    + '.tzc-btn:hover{background:rgba(216,176,98,.28);border-color:rgba(216,176,98,.7)}.tzc-btn svg{width:18px;height:18px}'
    /* Card sem foto: o texto do alto deixa espaço para o botão. */
    + '.card:not(.com-fotos):not(.combo-card)>:is(.selos,.kicker,h3){padding-right:44px}'
    + '.tzc{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.78);display:flex;align-items:flex-end;justify-content:center;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}'
    + '.tzc-p{width:100%;max-width:520px;max-height:94vh;overflow:auto;background:#111113;border:1px solid rgba(216,176,98,.3);border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));color:#f4f2ee;font:15px/1.4 Inter,system-ui,sans-serif}'
    + '@media(min-width:700px){.tzc{align-items:center}.tzc-p{border-radius:22px}}'
    + '.tzc-cab{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.tzc-cab b{font:800 22px/1 "Barlow Condensed",sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#f2d79b}'
    + '.tzc-x{border:0;background:rgba(255,255,255,.08);color:#f4f2ee;width:40px;height:40px;border-radius:50%;font-size:22px;cursor:pointer}'
    + '.tzc-fmt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.tzc-fmt button{min-height:42px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#f4f2ee;font:600 14px Inter,sans-serif;cursor:pointer}'
    + '.tzc-fmt button[aria-pressed=true]{border-color:#d8b062;background:rgba(216,176,98,.14);color:#f2d79b}'
    + '.tzc-prev{display:flex;justify-content:center;align-items:center;min-height:240px;background:#070708;border-radius:14px;margin-bottom:12px;overflow:hidden}.tzc-prev img{display:block;max-width:100%;max-height:52vh;border-radius:10px}'
    + '.tzc-acoes{display:grid;gap:8px}.tzc-acoes button{min-height:50px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:#17171a;color:#f4f2ee;font:600 15px Inter,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}'
    + '.tzc-acoes svg{width:20px;height:20px;flex:none}.tzc-acoes .tzc-pri{background:linear-gradient(90deg,#f2d79b,#d8b062 55%,#a98337);color:#111;border:0;font-weight:700}.tzc-acoes button:disabled{opacity:.5}'
    + '.tzc-cat-p{margin-top:6px!important}.tzc-cat{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0;border:0;background:none;color:#b3aea5;font:500 14px/1.1 Inter,system-ui,sans-serif;cursor:pointer;transition:color .25s}.tzc-cat:hover{color:#f2d79b}.tzc-cat svg{width:17px;height:17px;color:#d8b062}'
    + '.tzc-info{margin:-4px 0 12px;color:#b3aea5;font-size:14px}.tzc-varias{justify-content:flex-start;gap:10px;overflow-x:auto;padding:10px;scroll-snap-type:x mandatory}.tzc-varias img{flex:none;scroll-snap-align:center;max-width:78%}.tzc-varias img:only-child{margin:auto;max-width:100%}'
    + '.tzc-msg{min-height:20px;margin-top:10px;color:#b3aea5;font-size:13px;text-align:center}';
  css += '.tzc-p{overscroll-behavior:contain;max-height:94dvh}.tzc-msg button{display:block;width:100%;min-height:44px;margin-top:6px;border:1px solid #80652f;border-radius:10px;background:#17171a;color:#f2d79b}.tzc button:focus-visible{outline:2px solid #f2d79b;outline-offset:2px}.tzc-cab{position:sticky;top:-18px;background:#111113;z-index:2;padding:8px 0}.tzc-x{flex:none}.tzc-varias img{max-width:95%}';
  var ICO = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';

  function podeArquivo(f) { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
  function baixar(blob, nome) {
    var a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }

  function escolher(d, indice) {
    if (!d.opcoes || !d.opcoes[indice] || !d.precos[indice]) return;
    var item=d.opcoes[indice], p=d.precos[indice];
    d.kicker=d.titulo; d.titulo=item.nome;
    d.precos=[Object.assign({},p,{rot:'Investimento'})];
    var destino=new URL(d.link);
    destino.searchParams.set('opcao',item.id);d.link=destino.href;
    if (item.id==='impermeabilizacao-estofado') {d.itens=[];d.notas=['Atendimento mínimo de R$ 150 em estofados.']}
    if (/^lixamento-/.test(item.id)){
      d.notas=d.notas.filter(function(t){return !/^Polimento somente/.test(t)});
      if(item.id==='lixamento-polimento-peca')d.itens.push('Polimento para remover marcas de lixa e recuperar o brilho');
    }
    if (item.etapas) d.itens=item.etapas.slice();
    if (item.desc) d.sub=item.desc;
    else if (item.etapas || item.id==='impermeabilizacao-estofado') d.sub='';
    if (/^vit-/.test(item.id)) d.notas=d.notas.filter(function(t){return !/rodas/i.test(t)||item.id==='vit-rodas'||item.id==='vit-aro'}).filter(function(t){return !/plásticos externos/i.test(t)||item.id==='vit-plasticos-ext'}).filter(function(t){return !/faróis/i.test(t)||item.id==='vit-farois'});
  }
  function abrir(art, indice, formato, ficha) {
    var d = ficha || ler(art);
    if (!d.titulo) return;
    escolher(d,indice);
    var fmt = 'story', arquivos = {}, pdf = null, pdfF = null, aberto = true, foco = document.activeElement;
    var el = document.createElement('div');
    el.className = 'tzc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Compartilhar ' + d.titulo);
    el.innerHTML = '<div class="tzc-p"><div class="tzc-cab"><b>Compartilhar</b><button class="tzc-x" type="button" aria-label="Fechar">×</button></div>'
      + '<div class="tzc-fmt" role="group" aria-label="Formato"><button type="button" data-f="story" aria-pressed="true">Story (vertical)</button><button type="button" data-f="post" aria-pressed="false">Ficha para conversa</button></div>'
      + '<div class="tzc-prev"><span class="tzc-msg">Montando a imagem…</span></div>'
      + '<div class="tzc-acoes"><button class="tzc-pri" type="button" data-a="img" disabled>' + ICO + 'Enviar imagem</button><button type="button" data-a="pdf" disabled>Enviar PDF</button><button type="button" data-a="txt">Copiar texto para o WhatsApp</button></div>'
      + '<p class="tzc-msg" aria-live="polite"></p></div>';
    document.body.appendChild(el);
    var $ = function (s) { return el.querySelector(s); }, msg = $('.tzc-p > .tzc-msg');
    if (!ficha) copiarLink(el, art, msg, d.link);
    var fechar = function () { aberto = false; Object.keys(arquivos).forEach(function (k) { if (arquivos[k].url) URL.revokeObjectURL(arquivos[k].url); }); el.remove(); document.removeEventListener('keydown', tecla); if (foco && foco.focus) foco.focus(); };
    var tecla = function (e) { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', tecla);
    el.addEventListener('click', function (e) { if (e.target === el) fechar(); });
    $('.tzc-x').onclick = fechar; $('.tzc-x').focus();

    if (d.opcoes && d.opcoes.length===art.querySelectorAll('.precos .linha').length) {
      var sel=document.createElement('select');
      sel.style.cssText='width:100%;background:#181818;color:#f2d79b;padding:12px;border:1px solid #98783e;border-radius:10px;margin-bottom:10px;font-size:16px';
      sel.setAttribute('aria-label','Serviço para enviar');
      sel.add(new Option('Todas as opções', '-1'));
      d.opcoes.forEach(function(op,i){sel.add(new Option(op.nome,String(i)))});
      sel.value=String(indice==null?-1:indice);
      sel.onchange=function(){fechar();abrir(art,Number(sel.value),fmt)};
      $('.tzc-fmt').before(sel);
      if (indice>=0) sel.focus();
    }
    function gerar(f) {
      if (arquivos[f]) return arquivos[f].p;
      var reg = { p: null, file: null, url: '' };
      reg.p = desenhar(d, f).then(function (cv) {
        if (f === 'post') pdf = pdfDe(cv).then(function (b) { pdfF = new File([b], nomeArq(d.titulo) + '.pdf', { type: 'application/pdf' }); }).catch(function () { pdfF = null; });
        return paraBlob(cv);
      }).then(function (b) {
        reg.file = new File([b], nomeArq(d.titulo) + '-' + f + '.jpg', { type: 'image/jpeg' });
        if (aberto) reg.url = URL.createObjectURL(b);
        return reg;
      });
      arquivos[f] = reg;
      return reg.p;
    }
    function mostrar() {
      $('[data-a=img]').disabled = true;
      $('.tzc-prev').innerHTML = '<span class="tzc-msg">Montando a imagem…</span>';
      msg.textContent = ''; var pedido = fmt;
      gerar(pedido).then(function (r) {
        if (!aberto || pedido !== fmt) return;
        $('.tzc-prev').innerHTML = '<img alt="Prévia da imagem de ' + d.titulo.replace(/"/g, '&quot;') + '" src="' + r.url + '">';
        $('[data-a=img]').disabled = false;
      }).catch(function () { if (!aberto || pedido !== fmt) return; $('.tzc-prev').innerHTML = '<span class="tzc-msg">Não deu para montar a imagem. Tente de novo.</span>'; });
    }
    Array.prototype.forEach.call(el.querySelectorAll('.tzc-fmt button'), function (b) {
      b.onclick = function () { fmt = b.dataset.f; el.querySelectorAll('.tzc-fmt button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); mostrar(); };
    });
    /* O PDF usa a arte "conversa e post": gera em segundo plano para o botão já compartilhar no toque. */
    gerar('post').then(function () { return pdf; }).then(function () { if (aberto) { $('[data-a=pdf]').disabled = !pdfF; if (!pdfF) $('[data-a=pdf]').textContent = 'PDF indisponível agora'; } }).catch(function () { if (aberto) $('[data-a=pdf]').textContent = 'PDF indisponível agora'; });
    if (formato==='post') $('[data-f=post]').click(); else mostrar();

    function enviar(file) {
      msg.textContent = '';
      if (podeArquivo(file)) {
        navigator.share({ files: [file], title: d.titulo + ' · TZ Auto Wash' }).catch(function (e) {
          if (e && e.name === 'AbortError') return;
          baixar(file, file.name); msg.textContent = 'Arquivo baixado. Mande pelo WhatsApp.';
        });
      } else { baixar(file, file.name); msg.textContent = 'Arquivo baixado. Mande pelo WhatsApp.'; }
    }
    $('[data-a=img]').onclick = function () { var r = arquivos[fmt]; if (r && r.file) enviar(r.file); };
    $('[data-a=pdf]').onclick = function () { if (pdfF) enviar(pdfF); };
    $('[data-a=txt]').onclick = function () {
      var t = texto(d);
      var ok = function () { msg.textContent = 'Texto copiado. Cole na conversa do WhatsApp.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { prompt('Copie o texto:', t); });
      else prompt('Copie o texto:', t);
    };
  }

  /* ---------- Catálogo de uma categoria inteira (ex.: todas as lavagens) ---------- */
  function fotoPagina(sec) {
    var im = sec.querySelector('figure img, img') || document.querySelector('main figure img');
    return im ? (im.currentSrc || im.src) : '';
  }
  function lerSecao(sec) {
    var h2 = sec.querySelector('h2'), natal = sec.id === 'natal';
    var cab = h2 ? h2.parentElement : sec;
    var intro = cab.querySelector('.intro') || (natal ? cab.querySelectorAll('p')[1] : null);
    var arts = Array.prototype.filter.call(sec.querySelectorAll('article.oferta, article.card'), function (a) { return a.querySelector('h3') && a.querySelector('.precos'); });
    var itens = arts.map(ler).filter(function (d) { return d.titulo; });
    if (natal) itens.forEach(function (d) { if (d.selo === 'Oferta de Natal') d.selo = ''; });
    var f = natal ? fimNatal() : '';
    return {
      link: linkPublico(sec), titulo: semSr(h2) || 'Serviços', intro: natal ? '' : txt(intro), natal: natal, itens: itens,
      selo: natal ? 'Ofertas de Natal' : sec.id === 'combos' ? 'Combos' : 'Catálogo',
      linha: natal && f ? 'Válidas até ' + f + ' · sujeito a avaliação do veículo' : 'Valores sujeitos a avaliação',
      foto: (itens.filter(function (d) { return d.foto; })[0] || {}).foto || fotoPagina(sec),
    };
  }
  /* Mede um item da lista (nome, resumo e preços) e devolve as linhas já quebradas. */
  function medirItem(ctx, d, L, comFoto, nIt) {
    var tx = comFoto ? 196 : 34, larg = L - tx - 30, r = { d: d, tx: tx };
    ctx.font = '800 46px ' + FT; r.nome = corta(ctx, quebrar(ctx, d.titulo.toUpperCase(), larg), 2, larg);
    ctx.font = '400 26px ' + FI; r.sub = d.sub ? corta(ctx, quebrar(ctx, d.sub, larg), 2, larg) : [];
    var fonte = (d.destaques && d.destaques.length ? d.destaques : d.itens).slice(0, nIt || 0);
    ctx.font = '500 25px ' + FI; r.itens = fonte.map(function (t) { return corta(ctx, [t], 1, larg - 40)[0]; });
    r.precos = d.precos.slice();
    /* Tabelas longas (PPF localizado, adicionais) usam linhas mais baixas para caber inteiras. */
    r.lin = r.precos.length > 5 ? 44 : 56;
    r.h = 26 + (d.selo ? 34 : 0) + r.nome.length * 48 + (r.sub.length ? 8 + r.sub.length * 34 : 0) + (r.itens.length ? 10 + r.itens.length * 36 : 0) + 14 + r.precos.length * r.lin + 18;
    if (comFoto) r.h = Math.max(r.h, 168 + 52);
    return r;
  }
  function paginar(cat, fmt) {
    var F = FORMATOS[fmt], W = F.w, H = F.h, story = fmt === 'story', L = W - 2 * 60;
    var ctx = document.createElement('canvas').getContext('2d');
    var rod = story ? 280 : 240, gap = 18;
    var topoDe = function (n) { return n === 0 ? Math.round(H * (story ? .26 : .22)) + (cat.intro ? (story ? 150 : 120) : 90) : 250; };
    /* Se couber numa página só, mostra também o que inclui (até 5 itens por serviço). */
    var medidas, dispo0 = H - rod - topoDe(0) - 20;
    [5, 4, 3, 2, 0].some(function (nIt) {
      medidas = cat.itens.map(function (d) { return medirItem(ctx, d, L, !!d.foto, nIt); });
      return !nIt || medidas.reduce(function (t, m) { return t + m.h + gap; }, 0) - gap <= dispo0;
    });
    var pags = [], at = [], usado = 0;
    medidas.forEach(function (m) {
      var dispo = H - rod - topoDe(pags.length) - 20;
      if (at.length && usado + m.h > dispo) { pags.push(at); at = []; usado = 0; }
      dispo = H - rod - topoDe(pags.length) - 20;
      if (m.h > dispo && m.precos.length) {
        var ajuste = Math.ceil((m.h - dispo) / m.precos.length);
        m.lin -= ajuste; m.h -= ajuste * m.precos.length;
      }
      at.push(m); usado += m.h + gap;
    });
    if (at.length) pags.push(at);
    var sobra = pags.map(function (pg, n) { return Math.max(0, H - rod - topoDe(n) - 20 - pg.reduce(function (t, m) { return t + m.h + gap; }, 0) + gap); });
    return { pags: pags, topoDe: topoDe, rod: rod, gap: gap, sobra: sobra };
  }
  function desenharLista(cat, fmt, P, n) {
    var F = FORMATOS[fmt], W = F.w, H = F.h, story = fmt === 'story', itens = P.pags[n];
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var fotos = [cat.foto].concat(itens.map(function (m) { return m.d.foto; }));
    return Promise.all([fontes(), carregar(url('assets/logo-tz.svg'))].concat(fotos.map(carregar))).then(function (r) {
      var logo = r[1], capa = r[2], fts = r.slice(3);
      ctx.fillStyle = '#070708'; ctx.fillRect(0, 0, W, H);
      var fh = n === 0 ? Math.round(H * (story ? .26 : .22)) : 0;
      if (capa && fh) {
        var esc = Math.max(W / capa.width, fh / capa.height), w = capa.width * esc, h = capa.height * esc;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, fh); ctx.clip(); ctx.drawImage(capa, (W - w) / 2, (fh - h) / 2, w, h); ctx.restore();
        var g = ctx.createLinearGradient(0, fh * .3, 0, fh); g.addColorStop(0, 'rgba(7,7,8,0)'); g.addColorStop(1, 'rgba(7,7,8,1)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, fh + 2);
        var g2 = ctx.createLinearGradient(0, 0, 0, 220); g2.addColorStop(0, 'rgba(7,7,8,.75)'); g2.addColorStop(1, 'rgba(7,7,8,0)');
        ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 220);
      }
      var rg = ctx.createRadialGradient(W / 2, H, 0, W / 2, H, W * .9); rg.addColorStop(0, 'rgba(216,176,98,.14)'); rg.addColorStop(1, 'rgba(216,176,98,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, H * .4, W, H * .6);
      cabecalho(ctx, W, H, logo, cat.selo);
      /* Título da categoria */
      var y = n === 0 ? fh - (story ? 10 : 0) : 200;
      var tit = cat.titulo.toUpperCase(), tam = n === 0 ? (story ? 96 : 84) : 64;
      ctx.fillStyle = TXT; ctx.font = '800 ' + tam + 'px ' + FT;
      while (tam > 50 && ctx.measureText(tit).width > W - 168) { tam -= 4; ctx.font = '800 ' + tam + 'px ' + FT; }
      ctx.fillText(tit, 84, y, W - (n ? 296 : 168));
      if (P.pags.length > 1) { ctx.textAlign = 'right'; ctx.font = '600 24px ' + FI; ctx.fillStyle = MUT; ctx.fillText((n + 1) + ' de ' + P.pags.length, W - 84, 186); ctx.textAlign = 'left'; }
      if (n === 0 && cat.intro) {
        ctx.font = '400 28px ' + FI; ctx.fillStyle = MUT;
        corta(ctx, quebrar(ctx, cat.intro, W - 168), 2, W - 168).forEach(function (l, j) { ctx.fillText(l, 84, y + 50 + j * 38); });
      }
      /* Itens */
      var yy = P.topoDe(n) + Math.round(P.sobra[n] * .35);
      itens.forEach(function (m, i) {
        var x = 60, w = W - 120, d = m.d, ft = fts[i];
        ctx.fillStyle = 'rgba(255,255,255,.045)'; rret(ctx, x, yy, w, m.h, 24); ctx.fill();
        ctx.strokeStyle = 'rgba(216,176,98,.35)'; ctx.lineWidth = 2; ctx.stroke();
        if (ft) {
          var s = 168, fx = x + 22, fy = yy + 26, e2 = Math.max(s / ft.width, s / ft.height);
          ctx.save(); rret(ctx, fx, fy, s, s, 16); ctx.clip(); ctx.drawImage(ft, fx + (s - ft.width * e2) / 2, fy + (s - ft.height * e2) / 2, ft.width * e2, ft.height * e2); ctx.restore();
        }
        var tx = x + m.tx, ty = yy + 26, tr = x + w - 28;
        if (d.selo) { ctx.font = '700 22px ' + FI; ctx.fillStyle = OURO; if ('letterSpacing' in ctx) ctx.letterSpacing = '3px'; ctx.fillText(d.selo.toUpperCase(), tx, ty + 22); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ty += 34; }
        ctx.font = '800 46px ' + FT; ctx.fillStyle = TXT;
        m.nome.forEach(function (l) { ty += 48; ctx.fillText(l, tx, ty - 8); });
        if (m.sub.length) { ty += 8; ctx.font = '400 26px ' + FI; ctx.fillStyle = MUT; m.sub.forEach(function (l) { ty += 34; ctx.fillText(l, tx, ty - 8); }); }
        if (m.itens.length) { ty += 10; ctx.font = '500 25px ' + FI; ctx.fillStyle = TXT; m.itens.forEach(function (l) { ty += 36; check(ctx, tx, ty - 30, 20); ctx.fillText(l, tx + 34, ty - 9); }); }
        ty += 14;
        m.precos.forEach(function (p, j) {
          ty += m.lin; var base = ty - (m.lin < 56 ? 10 : 14), xr = tr, fp = m.lin < 56 ? 36 : 46;
          ctx.textAlign = 'right'; ctx.font = '800 ' + fp + 'px ' + FT; ctx.fillStyle = ouroGrad(ctx, 0, base - fp, 0, base);
          ctx.fillText(p.por, xr, base); xr -= ctx.measureText(p.por).width + 14;
          ctx.font = '500 24px ' + FI; ctx.fillStyle = MUT;
          if (p.de) {
            var wd = ctx.measureText(p.de).width; ctx.fillText(p.de, xr, base - 4);
            ctx.strokeStyle = MUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xr - wd - 2, base - 12); ctx.lineTo(xr + 2, base - 12); ctx.stroke();
            xr -= wd + 10; ctx.fillText('de', xr, base - 4); xr -= ctx.measureText('de').width + 10;
          } if (p.nota) { ctx.fillText(p.nota, xr, base - 4); xr -= ctx.measureText(p.nota).width + 10; }
          ctx.textAlign = 'left';
          var rot = [p.rot, p.cond].filter(Boolean).join(' · ');
          if (rot) { ctx.font = '600 ' + (m.lin < 56 ? 24 : 26) + 'px ' + FI; ctx.fillStyle = TXT; ctx.fillText(rot, tx, base - 4, Math.max(80, xr - tx - 12)); }
          if (j < m.precos.length - 1) { ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(tx, ty + 2, tr - tx, 2); }
        });
        yy += m.h + P.gap;
      });
      rodape(ctx, W, H, story, P.rod, cat.linha);
      return cv;
    });
  }
  function textoCatalogo(cat) {
    var t = ['*' + cat.titulo + '* · TZ Auto Wash'];
    if (cat.intro) t.push(cat.intro);
    cat.itens.forEach(function (d) {
      t.push('', '*' + d.titulo + '*');
      if (d.sub) t.push(d.sub);
      if (d.itens.length) t.push('Inclui: '+d.itens.join(' • '));
      if (d.notas && d.notas.length) t.push(d.notas.join('\n'));
      d.precos.forEach(function (p) { t.push((p.rot ? p.rot + ': ' : '') + (p.de ? 'de ~' + p.de + '~ por ' + (p.nota ? p.nota + ' ' : '') : p.nota ? p.nota + ' ' : '') + '*' + p.por + '*' + (p.cond ? ' ' + p.cond : '')); });
      if (d.validade && !cat.natal) t.push(d.validade + '.');
      if (d.brindes.length) t.push('🎁 ' + d.brindeTit + ': ' + d.brindes.join(', '));
    });
    t.push('', cat.linha + '.', 'Agende: https://wa.me/' + EMP.whatsapp + ' · Instagram @' + EMP.instagram, cat.link || 'https://' + SITE + '/');
    return t.join('\n');
  }

  function abrirCatalogo(sec) {
    var cat = lerSecao(sec);
    if (!cat.itens.length) return;
    var fmt = 'story', gerado = {}, pronto = {}, pdfF = null, aberto = true, foco = document.activeElement;
    var el = document.createElement('div');
    el.className = 'tzc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Compartilhar catálogo de ' + cat.titulo);
    el.innerHTML = '<div class="tzc-p"><div class="tzc-cab"><b>Catálogo: ' + cat.titulo.replace(/[<>&]/g, '') + '</b><button class="tzc-x" type="button" aria-label="Fechar">×</button></div>'
      + '<p class="tzc-info">' + cat.itens.length + (cat.itens.length === 1 ? ' serviço' : ' serviços') + ' com preços. O PDF também traz a ficha completa de cada serviço.</p>'
      + '<div class="tzc-fmt" role="group" aria-label="Formato"><button type="button" data-f="story" aria-pressed="true">Story (vertical)</button><button type="button" data-f="post" aria-pressed="false">Ficha para conversa</button></div>'
      + '<div class="tzc-prev tzc-varias"><span class="tzc-msg">Montando o catálogo…</span></div>'
      + '<div class="tzc-acoes"><button class="tzc-pri" type="button" data-a="img" disabled>' + ICO + 'Enviar imagens</button><button type="button" data-a="pdf" disabled>Montando o PDF…</button><button type="button" data-a="txt">Copiar texto para o WhatsApp</button></div>'
      + '<p class="tzc-msg" aria-live="polite"></p></div>';
    document.body.appendChild(el);
    var $ = function (s) { return el.querySelector(s); }, msg = $('.tzc-p > .tzc-msg');
    copiarLink(el, sec, msg);
    var fechar = function () { aberto = false; Object.keys(pronto).forEach(function (k) { pronto[k].urls.forEach(function (u) { URL.revokeObjectURL(u); }); }); el.remove(); document.removeEventListener('keydown', tecla); if (foco && foco.focus) foco.focus(); };
    var tecla = function (e) { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', tecla);
    el.addEventListener('click', function (e) { if (e.target === el) fechar(); });
    $('.tzc-x').onclick = fechar; $('.tzc-x').focus();
    var base = nomeArq('Catalogo ' + cat.titulo);

    function gerar(f) {
      if (gerado[f]) return gerado[f];
      gerado[f] = fontes().then(function () {
      var P = paginar(cat, f), cvs = [];
      var cadeia = P.pags.reduce(function (pr, _, n) { return pr.then(function () { if (!aberto) throw new Error('fechado'); return desenharLista(cat, f, P, n).then(function (cv) { cvs.push(cv); }); }); }, Promise.resolve());
      return cadeia.then(function () {
        return Promise.all(cvs.map(paraBlob)).then(function (bs) {
          if (f === 'story') { cvs.forEach(function (cv) { cv.width = 0; }); cvs.length = 0; }
          pronto[f] = { cvs: cvs, files: bs.map(function (b, i) { return new File([b], base + '-' + (i + 1) + '-' + f + '.jpg', { type: 'image/jpeg' }); }), urls: bs.map(function (b) { return aberto ? URL.createObjectURL(b) : ''; }) };
          return pronto[f];
        });
      });
      });
      return gerado[f];
    }
    function mostrar() {
      var bi = $('[data-a=img]'); bi.disabled = true;
      $('.tzc-prev').innerHTML = '<span class="tzc-msg">Montando o catálogo…</span>';
      msg.textContent = ''; var pedido = fmt;
      gerar(pedido).then(function (r) {
        if (!aberto || pedido !== fmt) return;
        $('.tzc-prev').innerHTML = r.urls.map(function (u, i) { return '<img alt="Página ' + (i + 1) + ' do catálogo" src="' + u + '">'; }).join('');
        bi.innerHTML = ICO + (r.files.length === 1 ? 'Enviar imagem' : 'Enviar as ' + r.files.length + ' imagens');
        bi.disabled = false;
      }).catch(function () { if (!aberto || pedido !== fmt) return; $('.tzc-prev').innerHTML = '<span class="tzc-msg">Não deu para montar o catálogo. Tente de novo.</span>'; });
    }
    Array.prototype.forEach.call(el.querySelectorAll('.tzc-fmt button'), function (b) {
      b.onclick = function () { fmt = b.dataset.f; el.querySelectorAll('.tzc-fmt button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); mostrar(); };
    });
    mostrar();
    /* PDF: a lista (formato post) e depois uma página com o card completo de cada serviço. */
    var bp = $('[data-a=pdf]');
    var detalhes=document.createElement('button');
    detalhes.type='button'; detalhes.textContent='Enviar fichas completas em imagens'; detalhes.disabled=true;
    $('.tzc-acoes').appendChild(detalhes);
    var fichas=[];
    detalhes.onclick=function(){enviar(fichas)};
    gerar('post').then(function (r) {
      return jspdf().then(function (J) {
        var pw = 540, ph = 675, doc = new J.jsPDF({ unit: 'px', format: [pw, ph], hotfixes: ['px_scaling'] });
        r.cvs.forEach(function (cv, i) { if (i) doc.addPage([pw, ph]); doc.addImage(cv.toDataURL('image/jpeg', .88), 'JPEG', 0, 0, pw, ph); cv.width = 0; });
        return cat.itens.reduce(function (pr, d, i) {
          return pr.then(function () {
            if (!aberto) throw new Error('fechado');
            bp.textContent = 'Montando o PDF (' + (i + 1) + ' de ' + cat.itens.length + ')…';
            return desenhar(d, 'post').then(function (cv) { var altura=pw*cv.height/cv.width; doc.addPage([pw, altura]); doc.addImage(cv.toDataURL('image/jpeg', .85), 'JPEG', 0, 0, pw, altura);
              return paraBlob(cv).then(function(blob){
                fichas.push(new File([blob],nomeArq(d.titulo)+'.jpg',{type:'image/jpeg'}));
                cv.width=0;
                if(aberto && fichas.length===cat.itens.length) detalhes.disabled=false;
              }); });
          });
        }, Promise.resolve()).then(function () { doc.setProperties({ title: 'Catálogo ' + cat.titulo + ' · TZ Auto Wash' }); return doc.output('blob'); });
      });
    }).then(function (b) {
      pdfF = new File([b], base + '.pdf', { type: 'application/pdf' });
      if (aberto) { bp.textContent = 'Enviar PDF do catálogo'; bp.disabled = false; }
    }).catch(function () { if (aberto) bp.textContent = 'PDF indisponível agora'; });

    function enviar(files) {
      msg.textContent = '';
      var baixa = function () {
        if (files.length === 1) { baixar(files[0], files[0].name); msg.textContent = 'Download solicitado. Anexe o arquivo no WhatsApp.'; return; }
        msg.textContent = 'Baixe cada página ou use o PDF completo.';
        files.forEach(function (f, i) {
          var a = document.createElement('button'); a.type = 'button'; a.textContent = 'Baixar página ' + (i + 1);
          a.onclick = function () { baixar(f, f.name); }; msg.appendChild(a);
        });
      };
      var ok = false; try { ok = !!(navigator.canShare && navigator.share && navigator.canShare({ files: files })); } catch (e) { ok = false; }
      if (ok) navigator.share({ files: files, title: 'Catálogo ' + cat.titulo + ' · TZ Auto Wash' }).catch(function (e) { if (!e || e.name !== 'AbortError') baixa(); });
      else baixa();
    }
    $('[data-a=img]').onclick = function () { if (pronto[fmt]) enviar(pronto[fmt].files); };
    bp.onclick = function () { if (pdfF) enviar([pdfF]); };
    $('[data-a=txt]').onclick = function () {
      var t = textoCatalogo(cat);
      var ok = function () { msg.textContent = 'Texto copiado. Cole na conversa do WhatsApp.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { prompt('Copie o texto:', t); });
      else prompt('Copie o texto:', t);
    };
  }

  if (painel) {
    var estiloPainel=document.createElement('style');
    estiloPainel.textContent=css.slice(css.indexOf('.tzc{'))+'.tzc{z-index:99999}';
    document.head.appendChild(estiloPainel);
    window.compartilharFichaTZ=function(ficha){abrir(null,null,'post',ficha)};
    return;
  }
  /* ---------- Botão em cada card: só o ícone, no canto de cima ---------- */
  function colocar(raiz) {
    Array.prototype.forEach.call((raiz || document).querySelectorAll('article.oferta, article.card'), function (art) {
      if (art.querySelector('.tzc-btn') || !art.querySelector('h3') || !art.querySelector('.precos')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tzc-btn'; b.title = 'Compartilhar';
      b.innerHTML = ICO + '<span class="sr">Compartilhar: ' + txt(art.querySelector('h3')).replace(/[<>&]/g, '') + '</span>';
      art.appendChild(b);
    });
    /* Catálogo inteiro: um botão no topo de cada categoria e das ofertas de Natal */
    Array.prototype.forEach.call((raiz || document).querySelectorAll('section[data-cat], section#natal, section#pacotes'), function (sec) {
      var h2 = sec.querySelector('h2');
      if (!h2 || sec.querySelector('.tzc-cat') || !sec.querySelector('article .precos')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tzc-cat';
      b.innerHTML = ICO + (sec.id === 'natal' ? 'Compartilhar todas as ofertas' : sec.id === 'combos' ? 'Compartilhar todos os combos' : 'Compartilhar o catálogo') + '<span class="sr"> de ' + txt(h2).replace(/[<>&]/g, '') + '</span>';
      var p = document.createElement('p'); p.className = 'tzc-cat-p'; p.appendChild(b);
      h2.parentElement.appendChild(p);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tzc-btn, .tzc-cat'); if (!b) return;
    e.preventDefault();
    if (b.classList.contains('tzc-cat')) abrirCatalogo(b.closest('section')); else abrir(b.closest('article'));
  });
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function marcarOpcao(){
    var opcao=new URL(location.href).searchParams.get('opcao');
    if (!opcao || !location.hash.startsWith('#svc-')) return;
    var art=document.getElementById(location.hash.slice(1));
    if(!art)return;
    var b=Array.from(art.querySelectorAll('.linha [data-add]')).find(function(el){return el.dataset.add===opcao});
    if(!b)return;
    var linha=b.closest('.linha');
    if(linha.classList.contains('tz-opcao'))return;
    linha.classList.add('tz-opcao');
    linha.style.cssText+=';background:#d8b06222;outline:2px solid #d8b062;border-radius:8px;scroll-margin:120px;';
    linha.scrollIntoView({block:'center'});
  }
  colocar();marcarOpcao();
  var agendado = false;
  if (window.MutationObserver) new MutationObserver(function () { if (agendado) return; agendado = true; requestAnimationFrame(function () { agendado = false; colocar();marcarOpcao(); }); }).observe(document.body, { childList: true, subtree: true });
  window.TZCompartilhar = { abrir: abrir, ler: ler, desenhar: desenhar, texto: texto, abrirCatalogo: abrirCatalogo, lerSecao: lerSecao, textoCatalogo: textoCatalogo };
})();
