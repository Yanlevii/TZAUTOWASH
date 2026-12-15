/* TZ Auto Wash: compartilhar combos, ofertas e serviços como imagem (story ou post) ou PDF.
   Lê o card já montado na página (título, foto, preços, o que inclui, brindes), então mostra
   sempre os mesmos preços e textos do site, inclusive o que o painel mudou.
   No iPhone abre a folha de compartilhar (WhatsApp, Instagram, Salvar imagem). Onde não der, baixa o arquivo. */
(function () {
  'use strict';
  if (!window.HTMLCanvasElement) return;
  var BASE = document.querySelector('base') ? document.baseURI : location.href;
  var url = function (p) { return new URL(p, BASE).href; };
  var EMP = typeof EMPRESA === 'object' && EMPRESA ? EMPRESA : { nome: 'TZ Auto Wash', telefone: '(85) 9 9655-8272', instagram: 'tzautowash', whatsapp: '5585996558272' };
  var SITE = 'yanlevii.github.io/TZAUTOWASH';
  var OURO = '#d8b062', OURO2 = '#f2d79b', OURO3 = '#a98337', TXT = '#f4f2ee', MUT = '#b3aea5';
  var FT = "'Barlow Condensed', 'Arial Narrow', sans-serif", FI = "Inter, system-ui, sans-serif";
  var FORMATOS = { story: { w: 1080, h: 1920, nome: 'Story' }, post: { w: 1080, h: 1350, nome: 'Conversa e post' } };

  var limpa = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var txt = function (el) { return el ? limpa(el.textContent) : ''; };
  var semSr = function (el) { if (!el) return ''; var c = el.cloneNode(true); c.querySelectorAll('.sr').forEach(function (x) { x.remove(); }); return limpa(c.textContent); };
  var nomeArq = function (s) { return 'TZ-' + limpa(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 50); };

  /* ---------- Dados do card ---------- */
  function fimNatal() {
    try { var d = typeof dataFimNatal === 'function' ? dataFimNatal() : null; return d ? d.toLocaleDateString('pt-BR') : ''; } catch (e) { return ''; }
  }
  function ler(art) {
    var natalSec = !!art.closest('#natal'), pacote = art.classList.contains('pacote');
    var selos = Array.prototype.map.call(art.querySelectorAll('.selos .selo'), txt).filter(function (s) { return s && s !== 'Natal'; });
    var temNatal = natalSec || !!art.querySelector('.selo-natal') || !!art.querySelector('.precos s');
    var d = {
      titulo: semSr(art.querySelector('h3')),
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
    if (natalSec || (d.natal && art.querySelector('.selo-natal'))) { var f = fimNatal(); if (f) d.validade = 'Válido até ' + f; }
    Array.prototype.forEach.call(art.querySelectorAll('.obs'), function (o) { var t = txt(o); if (/^Válid[oa] até/i.test(t)) d.validade = t.replace(/\.$/, ''); });
    return d;
  }

  /* ---------- Desenho ---------- */
  var cacheImg = {};
  function carregar(src) {
    if (!src) return Promise.resolve(null);
    if (!cacheImg[src]) cacheImg[src] = new Promise(function (ok) { var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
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
    if (linhas.length <= max) return linhas;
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
      ctx.font = font; var ls = corta(ctx, quebrar(ctx, t, L - (extra && extra.ind || 0)), max, L - (extra && extra.ind || 0));
      var lh = parseInt(font.match(/(\d+)px/)[1], 10) * (extra && extra.lh || 1.18);
      B.push({ font: font, cor: cor, linhas: ls, lh: lh, gap: gap, extra: extra || {} });
    };
    var fT = Math.round((story ? 104 : 88) * k), fS = Math.round(30 * Math.max(k, .82)), fI = Math.round(30 * Math.max(k, .8));
    if (d.kicker && d.kicker.toLowerCase() !== d.titulo.toLowerCase()) add('700 ' + Math.round(34 * k) + 'px ' + FT, OURO, d.kicker.toUpperCase(), 1, 6, { esp: 3 });
    add('800 ' + fT + 'px ' + FT, TXT, d.titulo.toUpperCase(), 3, Math.round(18 * k), { lh: .98 });
    if (d.sub) add('400 ' + fS + 'px ' + FI, MUT, d.sub, story ? 3 : 2, Math.round(22 * k), { lh: 1.32 });
    var maxIt = Math.max(3, Math.round((story ? 10 : 6) * k)), it = d.itens.slice(0, maxIt);
    if (d.itens.length > maxIt) it = d.itens.slice(0, maxIt - 1);
    var resto = d.itens.length - it.length;
    if (it.length) {
      add('700 ' + Math.round(24 * k) + 'px ' + FI, OURO, d.brindes.length ? 'O QUE É FEITO' : 'O QUE INCLUI', 1, 10, { esp: 4 });
      it.forEach(function (t, i) { add('500 ' + fI + 'px ' + FI, TXT, t, 2, (i === it.length - 1 && !resto) ? Math.round(22 * k) : Math.round(8 * k), { ind: 52, check: true, lh: 1.25 }); });
      if (resto) add('500 ' + fI + 'px ' + FI, MUT, '+ ' + resto + (resto === 1 ? ' item incluído' : ' itens incluídos'), 1, Math.round(22 * k), { ind: 52, lh: 1.25 });
    }
    if (d.brindes.length) {
      add('700 ' + Math.round(24 * k) + 'px ' + FI, OURO, d.brindeTit.toUpperCase(), 1, 10, { esp: 4 });
      d.brindes.forEach(function (t, i) { add('600 ' + fI + 'px ' + FI, OURO2, t, 2, i === d.brindes.length - 1 ? Math.round(22 * k) : Math.round(8 * k), { ind: 52, check: true, lh: 1.25 }); });
    }
    var h = 0; B.forEach(function (b) { h += b.linhas.length * b.lh + b.gap; });
    return { B: B, h: h };
  }
  function alturaPrecos(d, k) { var n = Math.min(d.precos.length, 6); return n ? 40 + n * Math.round(78 * k) + (d.economia ? 56 : 0) : 0; }

  function desenhar(d, fmt) {
    var F = FORMATOS[fmt], W = F.w, H = F.h, story = fmt === 'story';
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    return Promise.all([fontes(), carregar(d.foto || url('assets/hero-1.jpg')), carregar(url('assets/logo-tz.svg'))]).then(function (r) {
      var foto = r[1], logo = r[2];
      ctx.fillStyle = '#070708'; ctx.fillRect(0, 0, W, H);
      /* Foto do topo com degradê para o preto */
      var fh = Math.round(H * (story ? .40 : .34));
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
      if (d.selo) {
        ctx.font = '700 30px ' + FT; if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
        var st = d.selo.toUpperCase(), sw = ctx.measureText(st).width + 48;
        ctx.fillStyle = ouroGrad(ctx, W - 84 - sw, 0, W - 84, 0); rret(ctx, W - 84 - sw, my + 6, sw, 58, 29); ctx.fill();
        ctx.fillStyle = '#111'; ctx.fillText(st, W - 84 - sw + 24, my + 46);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      }
      /* Rodapé e preços: reserva espaço e encaixa o texto no meio */
      var rod = story ? 280 : 240;
      var k = 1, m, hp, topo = fh - (story ? 70 : 40), dispo;
      for (var i = 0; i < 12; i++) {
        m = blocos(ctx, d, W, k, story); hp = alturaPrecos(d, k);
        dispo = H - rod - topo - hp - 30;
        if (m.h <= dispo) break;
        k -= .05;
      }
      var y = topo + Math.max(0, (dispo - m.h) * (story ? .35 : .2));
      m.B.forEach(function (b) {
        ctx.font = b.font; ctx.fillStyle = b.cor;
        if ('letterSpacing' in ctx) ctx.letterSpacing = (b.extra.esp || 0) + 'px';
        b.linhas.forEach(function (l, j) {
          y += b.lh;
          if (b.extra.check && j === 0) check(ctx, 84, y - b.lh * .62, b.lh * .48);
          ctx.fillText(l, 84 + (b.extra.ind || 0), y - b.lh * .22);
        });
        y += b.gap;
      });
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      /* Caixa de preços */
      if (d.precos.length) {
        var py = H - rod - hp, lin = d.precos.slice(0, 6), lh = Math.round(78 * k);
        ctx.fillStyle = 'rgba(255,255,255,.04)'; rret(ctx, 60, py, W - 120, hp - 10, 28); ctx.fill();
        ctx.strokeStyle = 'rgba(216,176,98,.45)'; ctx.lineWidth = 2; ctx.stroke();
        var yy = py + 20;
        lin.forEach(function (p, j) {
          yy += lh;
          var base = yy - lh * .3;
          var x = W - 100;
          ctx.textAlign = 'right';
          ctx.font = '800 ' + Math.round(62 * k) + 'px ' + FT; ctx.fillStyle = ouroGrad(ctx, 0, base - 60, 0, base);
          ctx.fillText(p.por + (p.cond ? '' : ''), x, base);
          var wpor = ctx.measureText(p.por).width;
          x -= wpor + 18;
          if (p.de) {
            ctx.font = '500 ' + Math.round(30 * k) + 'px ' + FI; ctx.fillStyle = MUT;
            var wd = ctx.measureText(p.de).width; ctx.fillText(p.de, x, base - 6);
            ctx.strokeStyle = MUT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - wd - 2, base - 16); ctx.lineTo(x + 2, base - 16); ctx.stroke();
            x -= wd + 14;
            ctx.fillText('de', x, base - 6); x -= ctx.measureText('de').width + 10;
          } else if (p.nota) {
            ctx.font = '500 ' + Math.round(26 * k) + 'px ' + FI; ctx.fillStyle = MUT; ctx.fillText(p.nota, x, base - 6); x -= ctx.measureText(p.nota).width + 10;
          }
          ctx.textAlign = 'left';
          if (p.rot) {
            ctx.font = '600 ' + Math.round(32 * k) + 'px ' + FI; ctx.fillStyle = TXT;
            var rl = corta(ctx, [p.rot], 1, Math.max(120, x - 100 - 10));
            ctx.font = '600 ' + Math.round(32 * k) + 'px ' + FI;
            var r1 = p.rot; while (r1.length > 3 && ctx.measureText(r1).width > x - 100 - 10) r1 = r1.slice(0, -2).trim() + '…';
            ctx.fillText(r1 || rl[0], 100, base - 6);
          }
          if (j < lin.length - 1) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(100, yy + 4, W - 200, 2); }
        });
        if (d.economia) { ctx.textAlign = 'center'; ctx.font = '700 ' + 30 + 'px ' + FI; ctx.fillStyle = OURO2; ctx.fillText(d.economia, W / 2, py + hp - 34); ctx.textAlign = 'left'; }
      }
      /* Rodapé: validade, WhatsApp, Instagram, site */
      var fy = H - rod + 34;
      if (d.validade) { ctx.textAlign = 'center'; ctx.font = '600 28px ' + FI; ctx.fillStyle = MUT; ctx.fillText(d.validade + ' · sujeito a avaliação do veículo', W / 2, fy); ctx.textAlign = 'left'; fy += 20; }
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
      ctx.fillText('Fortaleza · a domicílio ou no nosso espaço · ' + SITE, W / 2, lyb + alt + (story ? 40 : 34)); ctx.textAlign = 'left';
      return cv;
    });
  }
  var paraBlob = function (cv) { return new Promise(function (ok) { cv.toBlob(function (b) { ok(b); }, 'image/jpeg', .92); }); };

  /* Texto que vai junto (ou para copiar e colar no WhatsApp) */
  function texto(d) {
    var t = ['*' + d.titulo + '* · TZ Auto Wash'];
    if (d.sub) t.push(d.sub);
    if (d.itens.length) t.push('', 'O que inclui:'), d.itens.forEach(function (i) { t.push('✓ ' + i); });
    if (d.brindes.length) t.push('', d.brindeTit + ':'), d.brindes.forEach(function (i) { t.push('🎁 ' + i); });
    if (d.precos.length) {
      t.push('');
      d.precos.forEach(function (p) { t.push((p.rot ? p.rot + ': ' : '') + (p.de ? 'de ~' + p.de + '~ por ' : p.nota ? p.nota + ' ' : '') + '*' + p.por + '*' + (p.cond ? ' ' + p.cond : '')); });
    }
    if (d.economia) t.push(d.economia);
    if (d.validade) t.push(d.validade + '.');
    t.push('', 'Agende: wa.me/' + EMP.whatsapp + ' · Instagram @' + EMP.instagram, 'https://' + SITE + '/');
    return t.join('\n');
  }

  /* PDF de uma página com a arte (formato post) */
  var jspdfP = null;
  function jspdf() {
    if (window.jspdf) return Promise.resolve(window.jspdf);
    if (!jspdfP) jspdfP = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = url('assets/js/jspdf.umd.min.js'); s.onload = function () { ok(window.jspdf); }; s.onerror = no; document.head.appendChild(s); });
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
  var css = '.tzc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;width:100%;min-height:44px;padding:10px 14px;border-radius:12px;border:1px solid rgba(216,176,98,.45);background:transparent;color:#f2d79b;font:600 14px/1.1 Inter,system-ui,sans-serif;cursor:pointer}'
    + '.tzc-btn:hover{background:rgba(216,176,98,.1)}.tzc-btn svg{width:18px;height:18px}'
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
    + '.tzc-msg{min-height:20px;margin-top:10px;color:#b3aea5;font-size:13px;text-align:center}';
  var ICO = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';

  function podeArquivo(f) { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
  function baixar(blob, nome) {
    var a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }

  function abrir(art) {
    var d = ler(art);
    if (!d.titulo) return;
    var fmt = 'story', arquivos = {}, pdf = null, pdfF = null, aberto = true, foco = document.activeElement;
    var el = document.createElement('div');
    el.className = 'tzc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Compartilhar ' + d.titulo);
    el.innerHTML = '<div class="tzc-p"><div class="tzc-cab"><b>Compartilhar</b><button class="tzc-x" type="button" aria-label="Fechar">×</button></div>'
      + '<div class="tzc-fmt" role="group" aria-label="Formato"><button type="button" data-f="story" aria-pressed="true">Story (vertical)</button><button type="button" data-f="post" aria-pressed="false">Conversa e post</button></div>'
      + '<div class="tzc-prev"><span class="tzc-msg">Montando a imagem…</span></div>'
      + '<div class="tzc-acoes"><button class="tzc-pri" type="button" data-a="img" disabled>' + ICO + 'Enviar imagem</button><button type="button" data-a="pdf" disabled>Enviar PDF</button><button type="button" data-a="txt">Copiar texto para o WhatsApp</button></div>'
      + '<p class="tzc-msg" aria-live="polite"></p></div>';
    document.body.appendChild(el);
    var $ = function (s) { return el.querySelector(s); }, msg = $('.tzc-p > .tzc-msg');
    var fechar = function () { aberto = false; el.remove(); document.removeEventListener('keydown', tecla); if (foco && foco.focus) foco.focus(); };
    var tecla = function (e) { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', tecla);
    el.addEventListener('click', function (e) { if (e.target === el) fechar(); });
    $('.tzc-x').onclick = fechar; $('.tzc-x').focus();

    function gerar(f) {
      if (arquivos[f]) return arquivos[f].p;
      var reg = { p: null, file: null, url: '' };
      reg.p = desenhar(d, f).then(function (cv) {
        if (f === 'post') pdf = pdfDe(cv).then(function (b) { pdfF = new File([b], nomeArq(d.titulo) + '.pdf', { type: 'application/pdf' }); }).catch(function () { pdfF = null; });
        return paraBlob(cv);
      }).then(function (b) {
        reg.file = new File([b], nomeArq(d.titulo) + '-' + f + '.jpg', { type: 'image/jpeg' });
        reg.url = URL.createObjectURL(b);
        return reg;
      });
      arquivos[f] = reg;
      return reg.p;
    }
    function mostrar() {
      $('[data-a=img]').disabled = true;
      $('.tzc-prev').innerHTML = '<span class="tzc-msg">Montando a imagem…</span>';
      gerar(fmt).then(function (r) {
        if (!aberto) return;
        $('.tzc-prev').innerHTML = '<img alt="Prévia da imagem de ' + d.titulo.replace(/"/g, '&quot;') + '" src="' + r.url + '">';
        $('[data-a=img]').disabled = false;
      }).catch(function () { $('.tzc-prev').innerHTML = '<span class="tzc-msg">Não deu para montar a imagem. Tente de novo.</span>'; });
    }
    Array.prototype.forEach.call(el.querySelectorAll('.tzc-fmt button'), function (b) {
      b.onclick = function () { fmt = b.dataset.f; el.querySelectorAll('.tzc-fmt button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); mostrar(); };
    });
    /* O PDF usa a arte "conversa e post": gera em segundo plano para o botão já compartilhar no toque. */
    gerar('post').then(function () { return pdf; }).then(function () { if (aberto) $('[data-a=pdf]').disabled = !pdfF; });
    mostrar();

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

  /* ---------- Botão em cada card ---------- */
  function colocar(raiz) {
    Array.prototype.forEach.call((raiz || document).querySelectorAll('article.oferta, article.card'), function (art) {
      if (art.querySelector('.tzc-btn') || !art.querySelector('h3') || !art.querySelector('.precos')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tzc-btn';
      b.innerHTML = ICO + 'Compartilhar<span class="sr">: ' + txt(art.querySelector('h3')).replace(/[<>&]/g, '') + '</span>';
      var alvo = art.querySelector('.oferta-acoes');
      if (alvo) alvo.appendChild(b); else art.appendChild(b);
    });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.tzc-btn'); if (b) { e.preventDefault(); abrir(b.closest('article')); } });
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  colocar();
  var agendado = false;
  if (window.MutationObserver) new MutationObserver(function () { if (agendado) return; agendado = true; requestAnimationFrame(function () { agendado = false; colocar(); }); }).observe(document.body, { childList: true, subtree: true });
  window.TZCompartilhar = { abrir: abrir, ler: ler, desenhar: desenhar, texto: texto };
})();
