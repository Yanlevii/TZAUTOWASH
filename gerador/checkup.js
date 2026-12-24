/* ===== Check-up do carro (pedido do Yan, 23/12/2026) =====
   Na entrega, avalia o carro item por item (OK, Atenção ou Recomendado), com serviço, preço, observação e foto.
   Gera um PDF A4 pro cliente e um A5 pra deixar no banco, e leva os itens aprovados pro orçamento.
   Usa do painel: PRE/BASE (tabela de serviços), ORC (agenda), COL (nuvem), LOGO e jsPDF. Não grava nada nos orçamentos salvos.
   Nuvem: painel/{uid}/checkups (um documento por check-up + "config") e painel/{uid}/checkupfotos (uma foto por documento).
   Ficam fora de painel/{uid}/dados de propósito: o resto do painel não baixa nem apaga nada daqui.
   Para desfazer: apagar checkup.js e checkup.css e as linhas "checkup-v1" do index.html. */
(function(){
var R=$('cku');if(!R||typeof PRE==='undefined')return;

/* ---- Itens da lista. s = serviços da tabela (id do dados.js); o primeiro é o sugerido. q = observações rápidas ---- */
var ITENS=[
 {k:'farol',n:'Faróis',s:['farol-express','farol-completa','vit-farois'],q:['Amarelado','Opaco','Riscado']},
 {k:'pintura',n:'Pintura e brilho',s:['polimento-tecnico','polimento-comercial','polimento-localizado'],q:['Sem brilho','Marcas de lavagem','Manchas','Riscos']},
 {k:'protecao',n:'Proteção da pintura',s:['fusso','tz-protection','manutencao-vitrificacao','enceramento'],q:['Sem proteção','Água não escorre','Proteção vencida']},
 {k:'bancos',n:'Bancos e estofados',s:['hig-tecido-sem','hig-tecido-com','hig-couro','hig-teto','impermeabilizacao','hig-banco'],q:['Manchado','Encardido','Couro ressecado']},
 {k:'vidros',n:'Vidros',s:['descont-vidros','vit-vidros'],q:['Manchas de água','Embaçado','Resíduo grudado']},
 {k:'plasticos',n:'Plásticos externos',s:['vit-plasticos-ext'],q:['Esbranquiçado','Ressecado','Manchado']},
 {k:'quinas',n:'Maçanetas e quinas de porta',s:['tz-protecao-portas','ppf-kit-basico'],q:['Sem proteção','Quina batida','Marcas na concha']},
 {k:'rodas',n:'Rodas e caixas de roda',s:['rodas-tecnica','vit-rodas','cond-caixas'],q:['Pó de freio','Encardidas','Caixa com barro']},
 {k:'motor',n:'Motor',s:['motor'],q:['Poeira','Oleosidade','Barro']},
 {k:'interior',n:'Interior e cheiro',s:['sanitizacao','hig-tecido-sem','hig-couro','cond-plasticos'],q:['Cheiro forte','Umidade','Painel ressecado']}
];
var EST={ok:'OK',at:'Atenção',re:'Recomendado'},STC=['A enviar','Enviado','Aguardando','Fechou serviço','Não fechou'];
var PORTE={h:'Hatch ou sedan',s:'SUV',c:'Caminhonete'},PT={h:['Hatch/Sedan'],s:['SUV','SUV/Utilitário'],c:['Caminhonete','SUV/Utilitário']},SUF=/ - (Hatch\/Sedan|SUV\/Utilitário|SUV|Caminhonete)$/;
var ZAP=(typeof EMPRESA!=='undefined'&&EMPRESA.whatsapp)||'5585996558272',ZAPT='(85) 9 9655-8272',INSTA='tzautowash';
/* QR code de https://wa.me/5585996558272 (29 x 29, uma linha por número em base 36). Se o WhatsApp mudar, precisa gerar outro. */
var QR='8tg7zz.4j7w3l.6h13kt.6hfal9.6gb90d.4iw8ch.8tz2pr.q0w0.4jb4cu.1eglkm.5dj7e8.2s2754.8fa4m9.1tuqgj.4dmszw.5m849x.3a1pxo.649fiv.6qc509.5f9l00.5rmc53.11e6w.8tap98.4iufpv.6gazui.6gezny.6gr79a.4icnal.8tvwos';

var L=[],CF={dias:15,total:true,itens:null,ov:{}},V='home',C=null,FT={},Q='',FS='',MSG='',URLS=[],DT=null,SEL={};

/* ---- utilidades ---- */
function dg(t){var d=String(t||'').replace(/\D/g,'');if(d.length>11&&d.indexOf('55')===0)d=d.slice(2);return d}
function preco(t){var s=String(t==null?'':t).replace(/[^0-9,.]/g,'');if(s.indexOf(',')>-1)s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');var n=parseFloat(s);return isFinite(n)&&n>=0?Math.round(n*100)/100:null}
function ptxt(n){return n==null||n===''?'':String(n).replace('.',',')}
function mais(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return iso(x)}
function hoje(){return iso(Date.now())}
function toast(t){var e=document.createElement('div');e.className='toast';e.setAttribute('role','status');e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},4500)}
function erro(e){var c=(e&&e.code)||'';return c==='permission-denied'?'a nuvem recusou o acesso':c==='unavailable'?'sem internet agora':((e&&(e.message||c))||String(e))}
function pl(n,a,b){return n+' '+(n===1?a:b)}
function copia(o){return JSON.parse(JSON.stringify(o))}

/* ---- tabela de serviços do painel (com as edições dele no Catálogo) ---- */
function pre(id){for(var i=0;i<PRE.length;i++)if(PRE[i].id===id)return PRE[i];return null}
function variantes(ch){
 var nat=/\|n$/.test(ch),s=String(ch||'').replace(/\|n$/,'');
 function v(p,b){var ov=CF.ov[p.id],tem=ov!=null&&ov!=='',min=!tem&&!!b&&p.p===b.p&&/Valor a partir de/.test(b.d||'');
  return {id:p.id,n:p.n,d:p.d||'',p:tem?+ov:(p.p>0?p.p:null),tab:p.p>0?p.p:null,min:min,t:b?(b.n.match(SUF)||[])[1]||'':'',nat:nat}}
 if(s.indexOf('id:')===0){var n=pre(s.slice(3));return n?[v(n,null)]:[]}
 var r=[];BASE.forEach(function(b){if(b.sid!==s||!!b.natal!==nat)return;var p=pre(sid(b.n));if(p)r.push(v(p,b))});return r;
}
/* serviço no porte do carro. Sem porte escolhido, serviço com preço por tamanho fica sem preço. */
function acha(ch,porte){
 var v=variantes(ch);if(!v.length)return null;
 if(!v.some(function(x){return x.t}))return v[0];
 if(!porte)return {id:'',n:v[0].n.replace(SUF,''),d:'',p:null,min:false,nat:v[0].nat,porte:true};
 for(var i=0;i<PT[porte].length;i++)for(var j=0;j<v.length;j++)if(v[j].t===PT[porte][i])return v[j];
 return null;
}
function lista(){
 var base=ITENS.map(function(x){return {k:x.k,n:x.n,s:x.s.slice(),q:x.q}});
 (CF.itens||[]).forEach(function(c){var b=base.filter(function(x){return x.k===c.k})[0];
  if(b){if(c.n)b.n=c.n;b.off=!!c.off;if(c.def)b.s=[c.def].concat(b.s.filter(function(x){return x!==c.def}))}
  else base.push({k:c.k,n:c.n,s:c.def?[c.def]:[],q:[],off:!!c.off,meu:true})});
 return base;
}
function chaves(it){var r=[];it.s.forEach(function(s){r.push(s);if(!/\|n$|^id:/.test(s))r.push(s+'|n')});return r.filter(function(x,i){return r.indexOf(x)===i&&variantes(x).length})}
function todas(){
 var g=[],vi={};
 BASE.forEach(function(b){var ch=b.sid+(b.natal?'|n':'');if(!b.sid||vi[ch]||!variantes(ch).length)return;vi[ch]=1;put(b.c,ch,b.n.replace(SUF,''))});
 (CATX.novo||[]).forEach(function(x){put(x.c,'id:'+x.id,x.n)});
 function put(c,ch,n){var e=g.filter(function(y){return y.c===c})[0];if(!e){e={c:c,l:[]};g.push(e)}e.l.push([ch,n])}
 return g;
}
function optTodas(sel){return todas().map(function(g){return '<optgroup label="'+esc(g.c)+'">'+g.l.map(function(x){return '<option value="'+esc(x[0])+'"'+(x[0]===sel?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</optgroup>'}).join('')}
function natal(c){return abertos(c).some(function(i){return i.nat})&&typeof CAMPANHA!=='undefined'&&CAMPANHA.natalAte?'A Oferta de Natal vale até '+fd(CAMPANHA.natalAte)+'.':''}
function rot(x){return (x.nat?'Natal: ':'')+x.n.replace(SUF,'').replace(/ · Oferta de Natal$/,'')}
function fala(x){return x.p==null||x.p===''?'a combinar':(x.min?'a partir de ':'')+brl(+x.p)}

/* ---- fotos: comprimidas no aparelho; rascunho no IndexedDB; salvas em checkupfotos ---- */
function idb(modo,f){return new Promise(function(ok){try{
 var r=indexedDB.open('tz-checkup',1);r.onupgradeneeded=function(){r.result.createObjectStore('fotos')};r.onerror=function(){ok()};
 r.onsuccess=function(){try{var t=r.result.transaction('fotos',modo),q=f(t.objectStore('fotos'));t.oncomplete=function(){r.result.close();ok(q&&q.result)};t.onerror=t.onabort=function(){ok()}}catch(e){ok()}};
}catch(e){ok()}})}
function comprime(f){return new Promise(function(ok,no){
 var u=URL.createObjectURL(f),im=new Image();
 im.onerror=function(){URL.revokeObjectURL(u);no(new Error('essa imagem não abriu'))};
 im.onload=function(){try{
  var lado=1000,q=.72,c=document.createElement('canvas'),s,d;
  do{s=Math.min(1,lado/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
   var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q);lado*=.8;q=Math.max(.5,q-.08)}while(d.length>400000&&lado>300);
  URL.revokeObjectURL(u);ok({u:d,w:c.width,h:c.height})}catch(e){no(e)}};
 im.src=u})}
async function pegaFoto(id){
 if(!id)return null;if(FT[id])return FT[id];
 var f=await idb('readonly',function(s){return s.get(id)});
 if(!f){var c=col('checkupfotos');if(c){try{var d=await c.doc(id).get();f=d.exists?d.data():null}catch(e){}}}
 if(f&&f.u)FT[id]={u:f.u,w:f.w,h:f.h};
 return FT[id]||null;
}

/* ---- nuvem (com reserva no navegador quando não há nuvem) ---- */
var solta=null,CAM='';
function col(n){try{return COL&&COL.parent?COL.parent.collection(n):null}catch(e){return null}}
function temNuvem(){try{return !!(window.firebase&&firebase.apps&&firebase.apps.length)}catch(e){return false}}
function loc(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return null}}
function config(o){if(!o)return;CF={dias:+o.dias>0?+o.dias:15,total:o.total!==false,itens:Array.isArray(o.itens)?o.itens:null,ov:o.ov||{}}}
function liga(){
 var c=col('checkups');if(!c||c.path===CAM)return;if(solta)solta();CAM=c.path;
 solta=c.onSnapshot(function(s){
  var l=[];s.docs.forEach(function(d){var o=d.data();if(d.id==='config')config(o);else if(o&&o.tipo==='ck')l.push(o)});L=l;MSG='';if(V==='home')tela();
 },function(e){solta=null;L=[];MSG='Os check-ups não abriram: '+erro(e)+'.';if(V==='home')tela();if(!COL)CAM=''});
}
if(typeof aplicarSnap==='function'){var _as=aplicarSnap;aplicarSnap=function(){var r=_as.apply(this,arguments);try{liga()}catch(e){}return r}}
/* sem internet o Firestore guarda no aparelho e sobe depois: não deixa a tela esperando pra sempre */
function espera(p){p.catch(function(){});return Promise.race([p.then(function(){return 'ok'}),new Promise(function(r){setTimeout(function(){r('fila')},7000)})])}
async function grava(n,id,o){
 var c=col(n);if(c)return espera(c.doc(id).set(o));
 if(temNuvem())throw new Error('ainda conectando na nuvem, tenta de novo em alguns segundos');
 if(n==='checkupfotos'){await idb('readwrite',function(s){return s.put(o,id)});return 'ok'}
 if(id==='config'){loc('tz-ck-cfg',o);return 'ok'}
 var a=(loc('tz-ck')||[]).filter(function(x){return x.id!==id});a.push(o);if(!loc('tz-ck',a))throw new Error('sem espaço no navegador');return 'ok';
}
async function apaga(n,id){
 var c=col(n);if(c)return espera(c.doc(id).delete());
 if(temNuvem())throw new Error('ainda conectando na nuvem, tenta de novo em alguns segundos');
 if(n==='checkups')loc('tz-ck',(loc('tz-ck')||[]).filter(function(x){return x.id!==id}));else await idb('readwrite',function(s){return s.delete(id)});
}
function achaCk(id){return L.filter(function(x){return x.id===id})[0]||null}
function troca(o){L=L.filter(function(x){return x.id!==o.id});L.push(o)}

/* ---- rascunho automático ---- */
function rasc(){if(!C)return;C.sujo=true;clearTimeout(DT);DT=setTimeout(rascJa,250)}
function rascJa(){clearTimeout(DT);if(C)loc('tz-ck-rasc',C);var e=R.querySelector('.cku-sv');if(e&&C)e.textContent=C.sujo?'Rascunho guardado neste aparelho.':'Salvo no histórico.'}
function tiraRasc(){clearTimeout(DT);loc('tz-ck-rasc',null)}
function rascTem(){var r=loc('tz-ck-rasc');return r&&r.sujo&&(r.cli||r.tel||r.vei||(r.itens||[]).some(function(i){return i.e}))?r:null}
window.addEventListener('pagehide',function(){if(C&&C.sujo)rascJa()});
document.addEventListener('visibilitychange',function(){if(document.hidden&&C&&C.sujo)rascJa()});

/* ---- check-up ---- */
function novo(){
 var d=hoje();
 return {id:'ck'+crypto.randomUUID(),tipo:'ck',criado:Date.now(),cli:'',tel:'',vei:'',placa:'',porte:'',dt:d,dias:CF.dias,mostra:CF.total,status:'A enviar',
  itens:lista().filter(function(i){return !i.off}).map(function(i){return {k:i.k,n:i.n,e:'',sv:'',s:'',pid:'',p:null,min:false,nat:false,o:'',f:''}}),fok:{},sujo:false};
}
function val(c){return mais(c.dt||hoje(),Math.max(1,+c.dias||15))}
function abertos(c){return c.itens.filter(function(i){return i.e==='re'}).concat(c.itens.filter(function(i){return i.e==='at'}))}
function levaveis(c){return abertos(c).filter(function(i){return i.s||i.sv})}
function conta(c){var r={ok:0,at:0,re:0,falta:0,total:0,min:false,semp:0};c.itens.forEach(function(i){if(!i.e){r.falta++;return}r[i.e]++;if(i.e!=='ok'){if(i.p!=null&&i.p!==''){r.total+=+i.p;if(i.min)r.min=true}else if(i.sv)r.semp++}});r.total=Math.round(r.total*100)/100;return r}
/* põe o serviço no item e puxa o preço da tabela */
function poe(it,ch){
 it.sv=ch;it.pm=false;it.min=false;it.nat=false;it.pid='';
 if(ch==='_outro'){it.s='';it.p=null;return}
 if(!ch){it.s='';it.p=null;return}
 var x=acha(ch,C.porte);if(!x){it.s=(variantes(ch)[0]||{n:''}).n.replace(SUF,'');it.p=null;return}
 it.s=x.n;it.pid=x.id;it.p=x.p;it.min=!!x.min;it.nat=!!x.nat;
}
function defs(k){return lista().filter(function(i){return i.k===k})[0]||{k:k,n:'',s:[],q:[]}}
function marca(it,e){
 it.e=it.e===e?'':e;
 if((it.e==='at'||it.e==='re')&&!it.sv&&!it.visto){it.visto=true;var ch=defs(it.k).s.filter(function(s){return variantes(s).length})[0];poe(it,ch||'_outro')}
}
/* o que vai pro histórico: sem controle interno e sem dado de item marcado como OK */
function limpo(c){
 return {id:c.id,tipo:'ck',criado:c.criado,atualizado:Date.now(),cli:c.cli.trim(),tel:c.tel.trim(),vei:c.vei.trim(),placa:c.placa.trim().toUpperCase(),porte:c.porte,dt:c.dt,dias:Math.max(1,+c.dias||15),val:val(c),mostra:!!c.mostra,status:c.status,
  itens:c.itens.map(function(i){var a=i.e==='at'||i.e==='re';return {k:i.k,n:i.n,e:i.e,sv:a?i.sv:'',s:a?i.s:'',pid:a?i.pid:'',p:a&&i.p!=null&&i.p!==''?+i.p:null,min:a&&!!i.min,nat:a&&!!i.nat,pm:a&&!!i.pm,o:a?i.o.trim():'',f:a?i.f:''}}),total:conta(c).total};
}
async function salvar(){
 var c=C,o=limpo(c),fila=false;c.fok=c.fok||{};
 for(var i=0;i<o.itens.length;i++){var f=o.itens[i].f;if(!f||c.fok[f])continue;var ft=await pegaFoto(f);if(!ft){o.itens[i].f='';continue}
  if(await grava('checkupfotos',f,{tipo:'ckf',id:f,ck:o.id,u:ft.u,w:ft.w,h:ft.h,criado:Date.now()})==='fila')fila=true;c.fok[f]=1}
 if(await grava('checkups',o.id,o)==='fila')fila=true;
 troca(o);
 /* fotos trocadas ou tiradas saem da nuvem depois que o check-up novo já está salvo */
 var usa={};o.itens.forEach(function(x){if(x.f)usa[x.f]=1});
 Object.keys(c.fok).forEach(function(f){if(!usa[f]){delete c.fok[f];apaga('checkupfotos',f).catch(function(){});if(!temNuvem())return;idb('readwrite',function(s){return s.delete(f)})}});
 c.sujo=JSON.stringify(Object.assign(limpo(c),{atualizado:0}))!==JSON.stringify(Object.assign({},o,{atualizado:0}));
 rascJa();return fila?'fila':'ok';
}
function abrirCk(o){
 C=copia(o);C.fok={};C.sujo=false;C.itens.forEach(function(i){i.visto=true;if(i.f)C.fok[i.f]=1});ir('form');
}

/* ---- telas ---- */
function ir(v){V=v;solte();tela();window.scrollTo(0,0)}
function solte(){URLS.forEach(function(u){try{URL.revokeObjectURL(u)}catch(e){}});URLS=[]}
function tela(){({home:home,form:form,cfg:cfg,virar:virar}[V]||home)()}
function topo(t,volta){return '<div class="cku-top">'+(volta?'<button class="btn sm" data-cku-a="'+volta+'">‹ Voltar</button>':'')+'<h2>'+t+'</h2></div>'}

function home(){
 var r=rascTem(),h=topo('Check-up do carro','');
 h+='<button class="cta" data-cku-a="novo" style="margin-top:0">Novo check-up</button>';
 if(r)h+='<div class="card cku-rasc"><b>'+esc(r.cli||r.vei||'Check-up começado')+(r.cli&&r.vei?' · '+esc(r.vei):'')+'</b><p>Rascunho com '+pl(r.itens.filter(function(i){return i.e}).length,'item avaliado','itens avaliados')+', ainda não salvo no histórico.</p><div class="row2"><button class="sec" data-cku-a="cont">Continuar</button><button class="sec" data-cku-a="desc">Descartar</button></div></div>';
 h+='<h2>Check-ups salvos</h2><div class="card"><input id="cku-q" placeholder="Buscar cliente, carro, placa ou telefone" autocomplete="off" aria-label="Buscar check-up" value="'+esc(Q)+'"><div class="cku-chips" style="margin:12px 0">'+[''].concat(STC).map(function(s){var n=s?L.filter(function(x){return x.status===s}).length:L.length;return '<button data-cku-fs="'+esc(s)+'"'+(FS===s?' class="on"':'')+' aria-pressed="'+(FS===s)+'">'+(s||'Todos')+' · '+n+'</button>'}).join('')+'</div>'+(MSG?'<p class="cku-dica al">'+esc(MSG)+'</p>':'')+'<div id="cku-l"></div></div>';
 h+='<button class="sec" data-cku-a="cfg">Itens e preços do check-up</button>';
 R.innerHTML=h;listar();
}
function listar(){
 var e=$('cku-l');if(!e)return;var q=norm(Q).trim(),qd=dg(Q),qp=q.replace(/[^a-z0-9]/g,'');
 var l=L.filter(function(o){if(FS&&o.status!==FS)return false;if(!q)return true;
  return norm([o.cli,o.vei].join(' ')).indexOf(q)>-1||(qp.length>1&&norm(o.placa).replace(/[^a-z0-9]/g,'').indexOf(qp)>-1)||(qd.length>3&&dg(o.tel).indexOf(qd)>-1)}).sort(function(a,b){return (b.criado||0)-(a.criado||0)});
 e.innerHTML=l.length?l.map(function(o){var n=conta(o);
  return '<div class="cku-c"><div class="hh"><b>'+esc(o.cli||'Sem nome')+'</b><span>'+(n.total>0?(n.min?'a partir de ':'')+brl(n.total):'')+'</span></div><small>'+esc([o.vei,o.placa,fd(o.dt)].filter(Boolean).join(' · '))+'</small>'+
  '<div class="pts"><span class="re"><i>'+n.re+'</i> '+(n.re===1?'recomendado':'recomendados')+'</span><span class="at"><i>'+n.at+'</i> atenção</span><span class="ok"><i>'+n.ok+'</i> OK</span></div>'+
  '<select data-cku-st="'+esc(o.id)+'" aria-label="Status do check-up">'+STC.map(function(s){return '<option'+(s===o.status?' selected':'')+'>'+s+'</option>'}).join('')+'</select>'+
  '<div class="ac"><button class="p" data-cku-op="'+esc(o.id)+'">Abrir</button>'+(levaveis(o).length?'<button data-cku-vi="'+esc(o.id)+'">Virar orçamento</button>':'')+(dg(o.tel).length>=10?'<a href="'+esc(zap(o))+'" target="_blank" rel="noopener" data-cku-zap="'+esc(o.id)+'">WhatsApp</a>':'')+'<button class="del" data-cku-de="'+esc(o.id)+'">Excluir</button></div></div>'}).join('')
  :'<div class="empty">'+(L.length?'Nenhum check-up encontrado.':'Nenhum check-up salvo ainda.')+'</div>';
}

function doDia(){
 var h=hoje(),v={};
 return ORC.filter(function(o){if(o.status==='Recusado'||!o.agd)return false;var f=o.agf&&o.agf>o.agd?o.agf:o.agd,k=dg(o.tel)+'|'+norm(o.vei);if(o.agd>h||f<h||v[k])return false;v[k]=1;return true}).slice(0,6);
}
function form(){
 var h=topo(C.criado&&achaCk(C.id)?'Editar check-up':'Novo check-up','volta')+'<p class="cku-sv" role="status">'+(C.sujo?'Rascunho guardado neste aparelho.':achaCk(C.id)?'Salvo no histórico.':'O rascunho fica guardado sozinho.')+'</p>';
 var dd=doDia();
 if(dd.length&&!C.cli&&!C.tel)h+='<div class="card" id="cku-dia" style="margin-bottom:12px"><label>Serviços de hoje</label><div class="cku-chips">'+dd.map(function(o){return '<button data-cku-dia="'+esc(o.id)+'">'+esc([o.cli||'Sem nome',o.vei].filter(Boolean).join(' · '))+'</button>'}).join('')+'</div></div>';
 h+='<div class="card"><div class="f"><label for="cku-tel">WhatsApp do cliente</label><input id="cku-tel" type="tel" inputmode="tel" autocomplete="off" placeholder="(85) 9 0000-0000" data-cku-c="tel" value="'+esc(C.tel)+'"></div>'+
  '<div class="f"><label for="cku-cli">Nome</label><input id="cku-cli" autocomplete="off" autocapitalize="words" data-cku-c="cli" value="'+esc(C.cli)+'"></div>'+
  '<div class="g2"><div class="f"><label for="cku-vei">Carro</label><input id="cku-vei" autocomplete="off" autocapitalize="words" placeholder="Ex.: Civic 2020" data-cku-c="vei" value="'+esc(C.vei)+'"></div><div class="f"><label for="cku-placa">Placa (opcional)</label><input id="cku-placa" autocomplete="off" autocapitalize="characters" maxlength="8" data-cku-c="placa" value="'+esc(C.placa)+'"></div></div>'+
  '<label id="cku-pl">Porte (puxa o preço certo)</label><div class="cku-chips cku-porte" role="group" aria-labelledby="cku-pl">'+Object.keys(PORTE).map(function(p){return '<button data-cku-porte="'+p+'"'+(C.porte===p?' class="on"':'')+' aria-pressed="'+(C.porte===p)+'">'+PORTE[p]+'</button>'}).join('')+'</div></div>';
 h+='<h2>Avaliação</h2><div class="cku-prog"><i></i><span></span></div><div id="cku-its">'+C.itens.map(function(i,n){return '<div class="cku-it" id="cku-i'+n+'" data-e="'+i.e+'">'+itemH(i,n)+'</div>'}).join('')+'</div>'+
  '<div class="row2"><button class="sec" data-cku-a="resto">Marcar o resto como OK</button><button class="sec" data-cku-a="mais">+ Outro item</button></div>';
 h+='<h2>Resumo</h2><div class="card"><div class="cku-cont" id="cku-cont"></div><div class="tot big" id="cku-tot"></div><p class="cku-dica" id="cku-totn"></p>'+
  '<label class="chk"><input type="checkbox" id="cku-mostra"'+(C.mostra?' checked':'')+'> Mostrar o total no PDF e na mensagem</label>'+
  '<div class="g2" style="margin-top:14px"><div><label for="cku-dt">Data</label><input type="date" id="cku-dt" value="'+esc(C.dt)+'"></div><div><label for="cku-dias">Validade (dias)</label><input id="cku-dias" type="number" min="1" max="365" inputmode="numeric" value="'+esc(C.dias)+'"></div></div><p class="cku-dica" id="cku-valn"></p></div>';
 h+='<div id="cku-falta"></div><button class="cta" data-cku-a="pdf">Gerar PDF do cliente</button><div class="cku-res" id="cku-r4"></div>'+
  '<button class="sec" data-cku-a="a5">Gerar versão A5 pro banco</button><div class="cku-res" id="cku-r5"></div>'+
  '<a class="sec" id="cku-zap" target="_blank" rel="noopener" data-cku-zap="">Abrir conversa no WhatsApp</a>'+
  '<div class="row2"><button class="sec" data-cku-a="salva">Salvar</button><button class="sec" data-cku-a="virar">Virar orçamento</button></div><div class="msg" id="cku-m" role="status"></div>';
 R.innerHTML=h;soma();C.itens.forEach(function(i,n){if(i.f&&!FT[i.f])pegaFoto(i.f).then(function(f){if(f&&V==='form'&&C&&C.itens[n]===i)redes(n)})});
}
function itemH(i,n){
 var d=defs(i.k),a=i.e==='at'||i.e==='re';
 var h='<div class="cku-ih"><b>'+esc(i.n)+'</b>'+(i.meu?'<button data-cku-rm="'+n+'">Tirar</button>':'')+'</div><div class="cku-seg" role="group" aria-label="'+esc(i.n)+'">'+Object.keys(EST).map(function(e){return '<button data-cku-n="'+n+'" data-cku-e="'+e+'"'+(i.e===e?' class="on"':'')+' aria-pressed="'+(i.e===e)+'">'+EST[e]+'</button>'}).join('')+'</div>';
 if(!a)return h;
 var ch=chaves(d);if(i.sv&&i.sv!=='_outro'&&ch.indexOf(i.sv)<0&&variantes(i.sv).length)ch.unshift(i.sv);
 h+='<div class="cku-det"><div><label for="cku-s'+n+'">Serviço</label><select id="cku-s'+n+'" data-cku-sv="'+n+'">'+
  ch.map(function(c){var x=acha(c,C.porte);if(!x)return '';return '<option value="'+esc(c)+'"'+(c===i.sv?' selected':'')+'>'+esc(rot(x)+(x.p!=null?' · '+fala(x):''))+'</option>'}).join('')+
  '<option value="_outro"'+(i.sv==='_outro'?' selected':'')+'>Escrever outro serviço</option><option value=""'+(!i.sv?' selected':'')+'>Só avisar, sem serviço</option></select>'+
  (i.sv==='_outro'?'<input style="margin-top:8px" data-cku-t="'+n+'" data-cku-k="s" aria-label="Nome do serviço" placeholder="Nome do serviço" value="'+esc(i.s)+'">':'')+'</div>';
 h+='<div class="g2"><div>'+(i.sv?'<label for="cku-p'+n+'">Preço (R$)</label><input id="cku-p'+n+'" data-cku-t="'+n+'" data-cku-k="p" inputmode="decimal" autocomplete="off" placeholder="A combinar" value="'+esc(ptxt(i.p))+'"><p class="cku-dica'+(precoDica(i)[1]?' al':'')+'" id="cku-d'+n+'">'+esc(precoDica(i)[0])+'</p>':'')+'</div>'+
  '<div><label>Foto</label>'+(i.f?(FT[i.f]?'<div class="cku-th"><img src="'+FT[i.f].u+'" alt="Foto de '+esc(i.n)+'"><button data-cku-fx="'+n+'">Tirar</button></div>':'<div class="cku-th"><p class="cku-dica" style="padding:10px">Carregando a foto</p><button data-cku-fx="'+n+'">Tirar</button></div>'):'<label class="cku-foto">+ Foto<input type="file" accept="image/*" data-cku-fo="'+n+'"></label>')+'</div></div>';
 h+='<div><label for="cku-o'+n+'">Observação</label>'+(d.q&&d.q.length?'<div class="cku-obs">'+d.q.map(function(q){var on=tem(i.o,q);return '<button data-cku-oq="'+n+'" data-q="'+esc(q)+'"'+(on?' class="on"':'')+' aria-pressed="'+on+'">'+esc(q)+'</button>'}).join('')+'</div>':'')+'<input id="cku-o'+n+'" data-cku-t="'+n+'" data-cku-k="o" maxlength="140" autocomplete="off" placeholder="Opcional" value="'+esc(i.o)+'"></div></div>';
 return h;
}
function partes(o){return String(o||'').split(/\s*,\s*/).filter(Boolean)}
function tem(o,q){return partes(o).map(norm).indexOf(norm(q))>-1}
function precoDica(i){
 if(!i.sv||i.sv==='_outro')return ['',false];
 if(i.pm)return ['Preço ajustado por você.',false];
 if(i.p==null||i.p===''){var x=acha(i.sv,C.porte);return x&&x.porte?['Escolha o porte lá em cima pra puxar o preço.',true]:['Sem preço na tabela. Em branco sai "a combinar".',false]}
 return [i.nat?'Preço da oferta de Natal.':i.min?'Sai como "a partir de".':'Preço da tabela.',false];
}
function redes(n){var e=$('cku-i'+n);if(!e)return;e.dataset.e=C.itens[n].e;e.innerHTML=itemH(C.itens[n],n);soma()}
function soma(){
 if(V!=='form'||!$('cku-cont'))return;
 var n=conta(C),t=C.itens.length,f=t-n.falta,p=R.querySelector('.cku-prog');
 p.style.setProperty('--p',(t?Math.round(f/t*100):0)+'%');p.lastChild.textContent=f+' de '+t+' avaliados';
 $('cku-cont').innerHTML=['re','at','ok'].map(function(e){return '<div class="'+e+'"><b>'+n[e]+'</b><span>'+EST[e]+'</span></div>'}).join('');
 $('cku-tot').innerHTML='<span>'+(n.min?'Total a partir de':'Total')+'</span><span>'+brl(n.total)+'</span>';
 $('cku-totn').textContent=(n.re+n.at?'Soma os serviços de Recomendado e Atenção.':'')+(n.semp?' '+pl(n.semp,'item sem preço fica','itens sem preço ficam')+' fora da soma.':'');
 $('cku-valn').textContent='Preços valem até '+fd(val(C))+'.';
 $('cku-zap').href=zap(C);
}

/* ---- WhatsApp ---- */
function zap(c){
 var n=conta(c),L1=[],p=String(c.cli||'').trim().split(/\s+/)[0],ab=abertos(c),d=dg(c.tel);
 L1.push('Oi'+(p?', '+p:'')+'! Aqui é da TZ Auto Wash. Fiz o check-up do seu carro'+(c.vei?' ('+c.vei.trim()+')':'')+' na entrega e o PDF tem a avaliação completa.');
 [['re','O que eu recomendo fazer:'],['at','Pra ficar de olho:']].forEach(function(g){var l=ab.filter(function(i){return i.e===g[0]});if(!l.length)return;L1.push('');L1.push('*'+g[1]+'*');
  l.forEach(function(i){L1.push('• '+i.n+(i.s?': '+i.s.replace(SUF,'')+(i.p!=null&&i.p!==''?', '+fala(i):''):i.o?': '+i.o:''))})});
 if(!ab.length){L1.push('');L1.push('Tudo certo com o carro, nada pra fazer agora.')}
 if(c.mostra&&n.total>0){L1.push('');L1.push('*Total'+(n.min?' a partir de':'')+': '+brl(n.total)+'*')}
 if(ab.some(function(i){return i.s&&i.p!=null&&i.p!==''})){L1.push('');L1.push('Os preços valem até '+fd(val(c))+'. '+(natal(c)?natal(c)+' ':'')+'Se quiser fazer algum, é só me responder aqui.')}
 return 'https://wa.me/'+(d.length>=10?'55'+d:'')+'?text='+encodeURIComponent(L1.join('\n'));
}
function enviado(id){
 var o=C&&(!id||C.id===id)?C:achaCk(id);if(!o||o.status!=='A enviar')return;
 mudaSt(o.id,'Enviado');
}
function mudaSt(id,s){
 if(C&&C.id===id){C.status=s;if(loc('tz-ck-rasc'))rascJa()}
 var o=achaCk(id);if(!o)return;o=Object.assign({},o,{status:s,atualizado:Date.now()});troca(o);
 grava('checkups',id,o).catch(function(e){toast('O status não salvou: '+erro(e)+'.')});
}

/* ---- virar orçamento ---- */
function orcSolto(){
 if(!IT.length&&!$('cli').value.trim())return false;
 var s=CUR&&find(CUR.id);if(!s)return true;var o=coletar();
 return ['itens','cli','tel','vei','agd','agh','dval','obs'].some(function(k){return JSON.stringify(s[k]||'')!==JSON.stringify(o[k]||'')});
}
function virar(){
 var ab=levaveis(C);
 R.innerHTML=topo('Virar orçamento','form')+'<div class="card"><p style="margin:0 0 8px">Marca o que o cliente aprovou:</p>'+ab.map(function(i){var n=C.itens.indexOf(i);return '<label class="cku-v"><input type="checkbox" data-cku-vs="'+n+'"'+(SEL[n]?' checked':'')+'><span>'+esc(i.s||i.n)+'<small>'+esc(i.n+' · '+EST[i.e])+'</small></span><em>'+esc(fala(i))+'</em></label>'}).join('')+'</div>'+
  '<p class="cku-dica" id="cku-vn"></p><button class="cta" data-cku-a="cria">Criar orçamento</button><div class="msg" id="cku-m" role="status"></div>';
 contaV();
}
function contaV(){var n=Object.keys(SEL).filter(function(k){return SEL[k]}),t=0;n.forEach(function(k){t+=+C.itens[k].p||0});$('cku-vn').textContent=n.length?pl(n.length,'serviço','serviços')+' · '+brl(t)+'. Data, desconto e pagamento tu ajusta no orçamento.':'Nenhum serviço marcado.'}
function irVirar(){SEL={};var ab=levaveis(C),re=ab.filter(function(i){return i.e==='re'});(re.length?re:ab).forEach(function(i){SEL[C.itens.indexOf(i)]=true});ir('virar')}
function cria(b){
 var its=levaveis(C).filter(function(i){return SEL[C.itens.indexOf(i)]});
 if(!its.length){$('cku-m').textContent='Marca pelo menos um serviço.';return}
 if(orcSolto()&&!b.dataset.ok){b.dataset.ok='1';b.textContent='Substituir o orçamento aberto';$('cku-m').textContent='Tem um orçamento aberto com mudanças que não foram salvas. Se continuar, elas se perdem.';return}
 var c=C;$('novo').click();
 $('cli').value=c.cli.trim();$('tel').value=c.tel.trim();$('vei').value=c.vei.trim();if(c.placa.trim())$('obs').value='Placa: '+c.placa.trim().toUpperCase();
 its.forEach(function(i){var p=i.pid&&pre(i.pid);IT.push({n:i.s||i.n,d:p?p.d:'',p:i.p==null||i.p===''?0:+i.p,q:1})});
 draw();updWa();
 try{$('tel').dispatchEvent(new Event('input',{bubbles:true}))}catch(e){}
 $('msg').textContent='Itens do check-up no orçamento. Confere, escolhe a data e gera o PDF.';
 if(!c.sujo)tiraRasc();C=null;V='home';tela();toast(pl(its.length,'serviço foi','serviços foram')+' pro orçamento.');
}

/* ---- itens e preços ---- */
var K=null;
function cfg(){
 var l=K.l;
 R.innerHTML=topo('Itens e preços','volta')+'<p class="cku-dica" style="margin:0 0 14px">Preço em branco usa a tabela do Catálogo. O que tu escrever aqui vale só no check-up.</p>'+
  l.map(function(i,n){var o=i.s.concat();
   var cs=[];o.forEach(function(s){cs.push(s);if(!/\|n$|^id:/.test(s))cs.push(s+'|n')});cs=cs.filter(function(x,j){return cs.indexOf(x)===j&&variantes(x).length});
   return '<details class="cku-cf" data-off="'+(i.off?1:0)+'"'+(i.abre?' open':'')+'><summary>'+esc(i.n||'Item novo')+'</summary><div class="in"><div><label for="cku-cn'+n+'">Nome do item</label><input id="cku-cn'+n+'" data-cku-kn="'+n+'" maxlength="40" value="'+esc(i.n)+'"></div>'+
   '<div><label for="cku-cs'+n+'">Serviço sugerido</label><select id="cku-cs'+n+'" data-cku-ks="'+n+'">'+(i.meu?'<option value="">Escolher na hora</option>'+optTodas(i.s[0]||''):cs.map(function(c){return '<option value="'+esc(c)+'"'+(c===i.s[0]?' selected':'')+'>'+esc(rot(variantes(c)[0]))+'</option>'}).join(''))+'</select></div>'+
   (cs.length?'<div><label>Preços (R$)</label>'+cs.map(function(c){return variantes(c).map(function(v){var ov=K.ov[v.id];return '<div class="cku-pr"><span>'+esc((v.nat?'Natal: ':'')+v.n)+'</span><input inputmode="decimal" data-cku-ov="'+esc(v.id)+'" aria-label="Preço de '+esc(v.n)+'" placeholder="'+(v.tab!=null?ptxt(v.tab):'em branco')+'" value="'+esc(ptxt(ov))+'"></div>'}).join('')}).join('')+'</div>':'')+
   '<label class="chk" style="margin:0"><input type="checkbox" data-cku-ko="'+n+'"'+(i.off?'':' checked')+'> Aparece no check-up</label>'+(i.meu?'<button class="sec del" data-cku-kx="'+n+'" style="margin:0">Excluir item</button>':'')+'</div></details>'}).join('')+
  '<button class="addsvc" data-cku-a="kmais"><span>+</span> Novo item</button><div class="card" style="margin-top:14px"><div class="g2"><div><label for="cku-kd">Validade padrão (dias)</label><input id="cku-kd" type="number" min="1" max="365" inputmode="numeric" value="'+esc(K.dias)+'"></div></div><label class="chk"><input type="checkbox" id="cku-kt"'+(K.total?' checked':'')+'> Mostrar o total por padrão</label></div>'+
  '<button class="cta" data-cku-a="ksalva">Salvar</button><div class="msg" id="cku-m" role="status"></div>';
}
function abreCfg(){K={l:lista(),ov:copia(CF.ov),dias:CF.dias,total:CF.total};ir('cfg')}
async function salvaCfg(){
 var it=[],falta=K.l.some(function(i){return !String(i.n).trim()});if(falta){$('cku-m').textContent='Tem item sem nome.';return}
 K.l.forEach(function(i){var b=ITENS.filter(function(x){return x.k===i.k})[0],o={k:i.k,n:i.n.trim()};if(i.off)o.off=true;if(i.s[0]&&(!b||i.s[0]!==b.s[0]))o.def=i.s[0];if(!b||o.off||o.def||o.n!==b.n)it.push(o)});
 var ov={};Object.keys(K.ov).forEach(function(k){if(K.ov[k]!=null&&K.ov[k]!=='')ov[k]=K.ov[k]});
 var o={tipo:'ckcfg',id:'config',dias:Math.min(365,Math.max(1,Math.round(+K.dias)||15)),total:!!K.total,itens:it,ov:ov,atualizado:Date.now()};
 try{await grava('checkups','config',o);config(o);toast('Itens e preços salvos.');ir('home')}catch(e){$('cku-m').textContent='Não salvou: '+erro(e)+'.'}
}

/* ---- PDF ---- */
async function pdf(c,a5){
 if(!window.jspdf)throw new Error('o gerador de PDF não carregou, recarrega a página');
 var W=a5?148:210,H=a5?210:297,M=a5?10:16,doc=new window.jspdf.jsPDF({unit:'mm',format:a5?'a5':'a4'}),y,n=conta(c),ab=abertos(c),oks=c.itens.filter(function(i){return i.e==='ok'});
 var GOLD=[201,162,75],GOLD2=[232,203,133],GOLDD=[150,116,40],INK=[24,22,20],MUT=[112,106,96],TINT=[247,244,238],LINE=[228,221,208],COR={ok:[52,122,68],at:[186,118,16],re:[172,54,40]};
 function cl(t){if(Array.isArray(t))return t.map(cl);return String(t==null?'':t).replace(/[\u2018\u2019\u201A]/g,"'").replace(/[\u201C\u201D\u201E]/g,'"').replace(/[\u2013\u2014\u2212]/g,'-').replace(/\u2026/g,'...').replace(/\u00A0/g,' ').replace(/[^\x00-\xFF]/g,'')}
 function F(k){doc.setFillColor(k[0],k[1],k[2])}function K1(k){doc.setTextColor(k[0],k[1],k[2])}function D(k,w){doc.setDrawColor(k[0],k[1],k[2]);doc.setLineWidth(w||.25)}
 function fonte(p,s,k){doc.setFont('helvetica',p?'bold':'normal');doc.setFontSize(s);K1(k)}
 function T(t,x,yy,o){doc.text(cl(t),x,yy,o||{})}
 function Q1(t,w){return doc.splitTextToSize(cl(t),w)}
 function lab(t,x,yy,k){fonte(1,a5?6:7,k||GOLDD);T(t,x,yy,{charSpace:.55})}
 function check(x,yy,s,k){D(k,s*.2);doc.line(x,yy-s*.35,x+s*.35,yy);doc.line(x+s*.35,yy,x+s,yy-s*.8)}
 function qr(x,yy,t){var r=QR.split('.').map(function(v){return ('0'.repeat(29)+parseInt(v,36).toString(2)).slice(-29)}),u=t/29;F([255,255,255]);doc.rect(x-u*3,yy-u*3,t+u*6,t+u*6,'F');F([0,0,0]);
  r.forEach(function(l,j){for(var i=0;i<29;i++)if(l[i]==='1'){var f=i;while(f<28&&l[f+1]==='1')f++;doc.rect(x+i*u,yy+j*u,(f-i+1)*u+.02,u+.02,'F');i=f}});doc.link(x,yy,t,t,{url:'https://wa.me/'+ZAP})}
 function contato(x,yy,s,k){fonte(0,s,k);doc.textWithLink(ZAPT,x,yy,{url:'https://wa.me/'+ZAP});var w=doc.getTextWidth(ZAPT);T('·',x+w+1.6,yy);doc.textWithLink('@'+INSTA,x+w+5,yy,{url:'https://instagram.com/'+INSTA})}
 function preco(i){return i.p==null||i.p===''?(i.sv?'A combinar':''):brl(+i.p)}
 function logo(x,yy,k){try{doc.addImage(LOGO,'JPEG',x,yy,LW*k,LH*k)}catch(e){fonte(1,16,GOLD);T('TZ Auto Wash',x,yy+10)}}
 var valTxt='Avaliado em '+fd(c.dt)+'   ·   Válido até '+fd(val(c)),natTxt=natal(c);

 if(a5){
  F([0,0,0]);doc.rect(0,0,W,30,'F');logo(M,5,.86);
  doc.setFont('times','bold');doc.setFontSize(17);K1(GOLD2);T('CHECK-UP DO CARRO',W-M-3.2,14.5,{align:'right',charSpace:.2});
  fonte(0,7,[170,170,170]);T(valTxt,W-M,21.5,{align:'right'});F(GOLD);doc.rect(0,30,W,.7,'F');
  y=39;fonte(1,12,INK);T(Q1(c.cli||'Cliente',W-2*M)[0],M,y);fonte(0,8.5,MUT);T([c.vei,c.placa&&c.placa.toUpperCase()].filter(Boolean).join('   ·   '),M,y+5);y+=11;
  var rod=a5pe(),lim=rod-(c.mostra&&n.total>0?15:4),okL=oks.length?Q1(oks.map(function(i){return i.n}).join(', ')+'.',W-2*M-6):[],okH=okL.length?10+okL.length*4.2:0;
  var rh=Math.max(8.6,Math.min(12.5,(lim-okH-y-8)/Math.max(1,ab.length)));
  [['re','RECOMENDADO FAZER'],['at','ATENÇÃO, FICAR DE OLHO']].forEach(function(g){
   var l=ab.filter(function(i){return i.e===g[0]});if(!l.length)return;
   quebra(6+rh);lab(g[1],M,y,COR[g[0]]);y+=2;
   l.forEach(function(i){quebra(rh);D(LINE);doc.line(M,y,W-M,y);var m=y+rh/2;F(COR[i.e]);doc.circle(M+1.6,m-1.2,1.3,'F');
    var pw=0,pt=preco(i);if(pt){fonte(1,9.5,INK);T(pt,W-M,m+(i.min?1.6:.6),{align:'right'});pw=doc.getTextWidth(pt);if(i.min){fonte(0,6,MUT);T('a partir de',W-M,m-2.4,{align:'right'})}}
    var tw=W-2*M-6-Math.max(pw,14)-4,sub=[(i.s||'').replace(SUF,''),i.o].filter(Boolean).join(' · ');
    fonte(1,9.2,INK);T(Q1(i.n,tw)[0],M+5.5,sub?m-.9:m+.6);if(sub){fonte(0,7.3,MUT);var sl=Q1(sub,tw);T(sl[0]+(sl.length>1?'...':''),M+5.5,m+2.9)}
    y+=rh});y+=5});
  if(okL.length){quebra(okH);lab('TUDO CERTO',M,y,COR.ok);y+=5;check(M,y,3,COR.ok);fonte(0,8.2,INK);T(okL,M+6,y,{lineHeightFactor:1.35});y+=okL.length*4.2}
  if(c.mostra&&n.total>0){if(y>rod-13){doc.addPage();y=16}caixa(M,rod-14,W-2*M,11,8,13)}
  function quebra(h){if(y+h>lim+3){doc.addPage();y=16}}
  function a5pe(){return H-34}
  F(TINT);doc.rect(0,H-31,W,31,'F');qr(M+1.5,H-27.5,21);
  fonte(1,9.5,INK);T('Quer fazer algum serviço?',M+29,H-22);fonte(0,8,MUT);T('Aponte a câmera do celular para o código',M+29,H-17);T('e fale com a gente no WhatsApp.',M+29,H-13);contato(M+29,H-7.5,8,GOLDD);
  if(natTxt){fonte(0,6.2,MUT);T(natTxt,W-M,H-3.2,{align:'right'})}
  return doc;
 }

 function cab(p1){
  F([0,0,0]);doc.rect(0,0,W,p1?42:22,'F');
  if(p1){logo(M,5,1);contato(M,34.5,8.5,GOLD2);doc.setFont('times','bold');doc.setFontSize(23);K1(GOLD2);T('CHECK-UP DO CARRO',W-M-6.4,20,{align:'right',charSpace:.4});fonte(0,8.4,[165,165,165]);T(valTxt,W-M,34.5,{align:'right'});F(GOLD);doc.rect(0,42,W,.9,'F')}
  else{logo(M,4.2,.62);doc.setFont('times','bold');doc.setFontSize(13);K1(GOLD2);T('CHECK-UP DO CARRO',W-M-4.8,11.5,{align:'right',charSpace:.3});fonte(0,8,[160,160,160]);T((c.cli||c.vei||'')+' · continuação',W-M,17,{align:'right'});F(GOLD);doc.rect(0,22,W,.7,'F')}
 }
 function chk(h){if(y+h>281){doc.addPage();cab(false);y=34}}
 function caixa(x,yy,w,h,s1,s2){F([0,0,0]);doc.roundedRect(x,yy,w,h,2,2,'F');fonte(1,s1,GOLD);T(n.min?'TOTAL A PARTIR DE':'TOTAL DOS SERVIÇOS',x+5,yy+h/2+s1*.13,{charSpace:.4});fonte(1,s2,GOLD2);T(brl(n.total),x+w-5,yy+h/2+s2*.13,{align:'right'})}
 cab(true);y=49;
 var Wc=W-2*M,mw=Wc/2;
 F(TINT);doc.roundedRect(M,y,Wc,22,2.5,2.5,'F');lab('CLIENTE',M+6,y+6.5);lab('CARRO',M+mw+2,y+6.5);
 fonte(1,12.5,INK);T(Q1(c.cli||'-',mw-10)[0],M+6,y+13);T(Q1(c.vei||'-',mw-10)[0],M+mw+2,y+13);
 fonte(0,8.8,MUT);T(c.tel||'',M+6,y+18.2);T(c.placa?'Placa '+c.placa.toUpperCase():'',M+mw+2,y+18.2);y+=26;
 var g=4,bw=(Wc-2*g)/3;[['re','Recomendado'],['at','Atenção'],['ok','OK']].forEach(function(e,i){var x=M+i*(bw+g);D(COR[e[0]],.5);doc.roundedRect(x,y,bw,12,2.2,2.2,'S');fonte(1,15,COR[e[0]]);T(String(n[e[0]]),x+6,y+8);var w=doc.getTextWidth(String(n[e[0]]));fonte(1,9,INK);T(e[1],x+6+w+3.5,y+7.4)});
 y+=20;
 var fotos={};for(var q=0;q<ab.length;q++)if(ab[q].f)fotos[ab[q].f]=await pegaFoto(ab[q].f);
 [['re','RECOMENDADO FAZER'],['at','ATENÇÃO, FICAR DE OLHO']].forEach(function(gr){
  var l=ab.filter(function(i){return i.e===gr[0]});if(!l.length)return;
  l.forEach(function(i,k){
   var f=fotos[i.f],fw=0,fh=0;if(f){var r=Math.min(38/f.w,26/f.h);fw=f.w*r;fh=f.h*r}
   var tx=M+(f?43:0),tw=Wc-(f?43:0)-42;
   fonte(1,11,INK);var nl=Q1(i.n,tw);fonte(0,9.3,INK);var sl=i.s?Q1(i.s.replace(SUF,''),tw):[];fonte(0,9,MUT);var ol=i.o?Q1(i.o,tw):[];
   var th=nl.length*4.9+(sl.length?sl.length*4.3+.6:0)+(ol.length?ol.length*4.2+.8:0),h=Math.max(th,f?fh:0)+7.6;
   chk(h+(k?0:7));
   if(!k||y===34){lab(gr[1],M,y,COR[gr[0]]);y+=3;D(COR[gr[0]],.45);doc.line(M,y,W-M,y);y+=5.5}
   if(f){doc.addImage(f.u,'JPEG',M,y-1,fw,fh);D(LINE,.3);doc.rect(M,y-1,fw,fh)}
   var t=y+3;fonte(1,11,INK);T(nl,tx,t,{lineHeightFactor:1.25});t+=nl.length*4.9;
   if(sl.length){fonte(0,9.3,GOLDD);T(sl,tx,t+.3,{lineHeightFactor:1.3});t+=sl.length*4.3+.6}
   if(ol.length){fonte(0,9,MUT);T(ol,tx,t+.4,{lineHeightFactor:1.3})}
   var p=preco(i);if(p){if(i.min){fonte(0,7.5,MUT);T('a partir de',W-M,y-.6,{align:'right'})}fonte(1,i.p==null||i.p===''?9.5:12,INK);T(p,W-M,y+(i.min?4.4:3),{align:'right'})}
   if(i.nat&&!/natal/i.test(i.s)){fonte(1,7.2,GOLDD);T('Oferta de Natal',W-M,y+(i.min?8.8:7.6),{align:'right'})}
   y+=h-3.8;if(k<l.length-1){D(LINE);doc.line(M,y,W-M,y)}y+=3.8});
  y+=2.4});
 if(oks.length){
  var rows=Math.ceil(oks.length/3);chk(9+rows*5.8);lab('TUDO CERTO',M,y,COR.ok);y+=3;D(COR.ok,.45);doc.line(M,y,W-M,y);y+=6;
  oks.forEach(function(i,k){var x=M+(k%3)*(Wc/3),yy=y+Math.floor(k/3)*5.8;check(x,yy,3,COR.ok);fonte(0,9,INK);T(Q1(i.n,Wc/3-8)[0],x+5.5,yy)});y+=rows*5.8+1.5}
 if(c.mostra&&n.total>0){chk(16);caixa(M,y,Wc,12,8.5,15);y+=15}
 var nota=[ab.some(function(i){return i.s})?'Os preços valem até '+fd(val(c))+'.':'',n.semp?'O que está "a combinar" depende de avaliação e não entra no total.':'',natTxt].filter(Boolean).join(' ');
 fonte(0,7.6,MUT);var nq=nota?Q1(nota,Wc-38):[],bh=22+nq.length*3.4;chk(bh);
 F(TINT);doc.roundedRect(M,y,Wc,bh,2.5,2.5,'F');qr(M+4.5,y+3,19);
 fonte(1,11.5,INK);T('Quer fazer algum serviço?',M+32,y+7.5);fonte(0,9,MUT);T('Aponte a câmera do celular para o código e fale com a gente no WhatsApp.',M+32,y+12.6);contato(M+32,y+17.8,9.5,GOLDD);
 if(nq.length){fonte(0,7.6,MUT);T(nq,M+32,y+22.4,{lineHeightFactor:1.25})}
 var np=doc.getNumberOfPages();for(var pg=1;pg<=np;pg++){doc.setPage(pg);D(GOLD,.35);doc.line(M,284,W-M,284);fonte(1,7.5,INK);T('TZ Auto Wash',M,289.5);var ew=doc.getTextWidth('TZ Auto Wash');fonte(0,7.5,MUT);T('  ·  Estética automotiva',M+ew,289.5);T('Válido até '+fd(val(c))+'   ·   Página '+pg+' de '+np,W-M,289.5,{align:'right'})}
 return doc;
}
function faltas(c){
 var f=[],n=conta(c);if(!c.cli.trim())f.push('nome do cliente');if(dg(c.tel).length<10)f.push('WhatsApp com DDD');if(!c.vei.trim())f.push('carro');
 if(n.falta)f.push(pl(n.falta,'item sem avaliar (não sai no PDF)','itens sem avaliar (não saem no PDF)'));
 abertos(c).forEach(function(i){if(i.sv==='_outro'&&!i.s.trim())f.push('nome do serviço em '+i.n);else if(i.sv&&(i.p==null||i.p===''))f.push('preço em '+i.n+' (sai "a combinar")')});
 return f;
}
async function gera(a5,forca){
 var c=C,r=$(a5?'cku-r5':'cku-r4'),b=$('cku-falta'),n=conta(c);
 if(n.falta===c.itens.length){$('cku-m').textContent='Avalia pelo menos um item antes de gerar.';return}
 var f=faltas(c);
 if(f.length&&!forca){b.innerHTML='<div class="card cku-falta" role="alert"><b>Antes de gerar o PDF, falta:</b><ul>'+f.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><button class="sec" data-cku-a="'+(a5?'a5ja':'pdfja')+'" style="margin:0">Gerar mesmo assim</button></div>';try{b.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}return}
 b.innerHTML='';r.innerHTML='<div class="msg" role="status">Gerando o PDF</div>';
 var aviso='';try{if(await salvar()==='fila')aviso=' Sem internet agora: o histórico sobe quando voltar.'}catch(e){aviso=' Não salvou no histórico ('+erro(e)+'). O rascunho continua neste aparelho.'}
 var doc,fn='check-up'+(a5?'-a5':'')+'-'+(norm(c.cli||c.vei).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'carro')+'.pdf';
 try{doc=await pdf(c,a5)}catch(e){r.innerHTML='<div class="msg" role="status">O PDF não saiu: '+esc(erro(e))+'.</div>';return}
 if(C!==c||V!=='form')return;
 var buf=doc.output('arraybuffer'),blob=new Blob([buf],{type:'application/pdf'}),url=URL.createObjectURL(blob),arq=null;URLS.push(url);
 try{if(navigator.canShare&&typeof navigator.share==='function'){var x=new File([blob],fn,{type:blob.type});if(navigator.canShare({files:[x]}))arq=x}}catch(e){}
 r.innerHTML='<div class="msg" role="status">PDF pronto.'+esc(aviso)+'</div><div class="row2"></div>';
 var st=r.firstChild,ac=r.lastChild,dl=null;
 function bt(t,h){var e=document.createElement(h?'a':'button');e.className='sec';e.textContent=t;if(h)e.href=h;ac.appendChild(e);return e}
 if(arq){var s=bt(a5?'Compartilhar ou imprimir':'Mandar o PDF');s.onclick=function(){navigator.share({files:[arq]}).then(function(){if(!a5)enviado(c.id)}).catch(function(e){if(!e||e.name!=='AbortError')st.textContent='Usa Baixar PDF e anexa no WhatsApp.'})}}
 if(window.claude&&claude.use){try{dl=await claude.use('downloads')}catch(e){}}
 if(dl){bt('Baixar PDF').onclick=function(){dl.save({filename:fn,data:buf}).then(function(){st.textContent='PDF baixado.'}).catch(function(){st.textContent='O download foi cancelado.'})}}
 else{bt('Baixar PDF',url).download=fn;var o=bt('Abrir PDF',url);o.target='_blank';o.rel='noopener'}
}

/* ---- ações ---- */
function sai(){if(C&&C.sujo){rascJa();toast('Ficou guardado como rascunho.')}else tiraRasc();C=null;ir('home')}
var ACT={
 novo:function(b){var r=rascTem();if(r&&!b.dataset.ok){b.dataset.ok='1';b.textContent='Começar outro e descartar o rascunho';return}C=novo();ir('form')},
 cont:function(){C=loc('tz-ck-rasc');if(!C)return tela();C.fok=C.fok||{};ir('form')},
 desc:function(b){if(!b.dataset.ok){b.dataset.ok='1';b.textContent='Toque de novo pra descartar';return}tiraRasc();tela()},
 volta:sai,form:function(){ir('form')},cfg:abreCfg,
 resto:function(){C.itens.forEach(function(i){if(!i.e)i.e='ok'});rasc();form()},
 mais:function(){C.itens.push({k:'x'+Date.now(),n:'',meu:true,nome:true,e:'',sv:'',s:'',pid:'',p:null,min:false,nat:false,o:'',f:''});rasc();pedeNome(C.itens.length-1)},
 pdf:function(){return gera(false)},pdfja:function(){return gera(false,true)},a5:function(){return gera(true)},a5ja:function(){return gera(true,true)},
 salva:async function(){var m=$('cku-m');if(conta(C).falta===C.itens.length&&!C.cli.trim()){m.textContent='Preenche o cliente ou avalia um item antes de salvar.';return}m.textContent='Salvando';try{var r=await salvar();m.textContent=r==='fila'?'Guardado neste aparelho. Sobe pra nuvem quando a internet voltar.':'Check-up salvo no histórico.'}catch(e){m.textContent='Não salvou: '+erro(e)+'. O rascunho continua neste aparelho.'}},
 virar:async function(){if(!levaveis(C).length){$('cku-m').textContent='Nenhum serviço em Atenção ou Recomendado pra levar.';return}try{await salvar()}catch(e){}irVirar()},
 cria:cria,ksalva:salvaCfg,kmais:function(){K.l.push({k:'m'+Date.now(),n:'',s:[],q:[],meu:true,abre:true});cfg();var e=$('cku-cn'+(K.l.length-1));if(e)e.focus()}
};
function pedeNome(n){
 var e=document.createElement('div');e.className='cku-it';e.id='cku-i'+n;
 e.innerHTML='<label for="cku-nn">Nome do item</label><input id="cku-nn" maxlength="40" placeholder="Ex.: Para-choque"><div class="row2"><button class="sec" data-cku-nx="'+n+'">Cancelar</button><button class="sec" data-cku-nok="'+n+'">Adicionar</button></div>';
 $('cku-its').appendChild(e);$('cku-nn').focus();soma();
}
R.addEventListener('click',function(ev){
 var b=ev.target.closest('button,a');if(!b||!R.contains(b))return;var d=b.dataset,i;
 if(d.ckuA){if(ACT[d.ckuA])ACT[d.ckuA](b);return}
 if(d.ckuE){i=C.itens[+d.ckuN];marca(i,d.ckuE);rasc();redes(+d.ckuN);var nb=R.querySelector('#cku-i'+d.ckuN+' [data-cku-e='+d.ckuE+']');if(nb)nb.focus({preventScroll:true});return}
 if(d.ckuPorte){C.porte=C.porte===d.ckuPorte?'':d.ckuPorte;[].forEach.call(R.querySelectorAll('[data-cku-porte]'),function(x){var on=x.dataset.ckuPorte===C.porte;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
  C.itens.forEach(function(x,n){if(!x.sv||x.sv==='_outro')return;if(x.pm){var a=acha(x.sv,C.porte);if(a){x.s=a.n;x.pid=a.id}}else poe(x,x.sv);if(x.e==='at'||x.e==='re')redes(n)});rasc();soma();return}
 if(d.ckuOq){i=C.itens[+d.ckuOq];var l=partes(i.o);if(tem(i.o,d.q))l=l.filter(function(x){return norm(x)!==norm(d.q)});else l.push(l.length?d.q.charAt(0).toLowerCase()+d.q.slice(1):d.q);i.o=l.join(', ');i.o=i.o.charAt(0).toUpperCase()+i.o.slice(1);rasc();redes(+d.ckuOq);return}
 if(d.ckuFx){i=C.itens[+d.ckuFx];i.f='';rasc();redes(+d.ckuFx);return}
 if(d.ckuRm){C.itens.splice(+d.ckuRm,1);rasc();form();return}
 if(d.ckuNx){C.itens.splice(+d.ckuNx,1);rasc();b.closest('.cku-it').remove();soma();return}
 if(d.ckuNok){var nm=$('cku-nn').value.trim();if(!nm){$('cku-nn').focus();return}C.itens[+d.ckuNok].n=nm;rasc();redes(+d.ckuNok);return}
 if(d.ckuDia){var o=find(d.ckuDia);if(!o)return;C.cli=o.cli||'';C.tel=o.tel||'';C.vei=o.vei||'';C.porte=C.porte||porteDe(o);rasc();var y=window.scrollY;form();window.scrollTo(0,y);return}
 if(d.ckuFs!=null){FS=d.ckuFs;home();return}
 if(d.ckuOp){var r=rascTem(),k=achaCk(d.ckuOp);if(!k)return;if(r&&r.id!==k.id&&!d.ok){d.ok='1';b.textContent='Abrir e perder o rascunho';return}if(r&&r.id===k.id){ACT.cont();return}abrirCk(k);return}
 if(d.ckuVi){var kv=achaCk(d.ckuVi),rv=rascTem();if(!kv)return;if(rv&&!d.ok){d.ok='1';b.textContent='Ir e perder o rascunho';return}C=copia(kv);C.fok={};C.sujo=false;C.itens.forEach(function(x){x.visto=true;if(x.f)C.fok[x.f]=1});irVirar();return}
 if(d.ckuDe){if(!d.ok){d.ok='1';b.classList.add('ok');b.textContent='Confirmar?';setTimeout(function(){delete d.ok;b.classList.remove('ok');b.textContent='Excluir'},3500);return}exclui(d.ckuDe);return}
 if(d.ckuZap!=null){enviado(d.ckuZap);return}
 if(d.ckuKx){K.l.splice(+d.ckuKx,1);cfg();return}
});
function porteDe(o){var t=(o.itens||[]).map(function(x){return (String(x.n).match(SUF)||[])[1]||''}).filter(Boolean)[0]||'';return t==='Hatch/Sedan'?'h':t==='SUV'?'s':t==='Caminhonete'?'c':''}
async function exclui(id){
 var o=achaCk(id);if(!o)return;var fs=[];
 for(var i=0;i<o.itens.length;i++)if(o.itens[i].f){var f=await pegaFoto(o.itens[i].f);if(f)fs.push([o.itens[i].f,f])}
 try{await apaga('checkups',id)}catch(e){toast('Não excluiu: '+erro(e)+'.');return}
 L=L.filter(function(x){return x.id!==id});var r=loc('tz-ck-rasc');if(r&&r.id===id)tiraRasc();tela();
 o.itens.forEach(function(x){if(x.f)apaga('checkupfotos',x.f).catch(function(){})});
 var e=document.createElement('div');e.className='toast';e.innerHTML='Check-up excluído. <button type="button" style="margin-left:8px;background:none;border:1px solid #16130b;color:#16130b;border-radius:8px;padding:6px 12px;font:inherit;font-weight:700;cursor:pointer">Desfazer</button>';
 e.querySelector('button').onclick=function(){Promise.all(fs.map(function(f){return grava('checkupfotos',f[0],{tipo:'ckf',id:f[0],ck:id,u:f[1].u,w:f[1].w,h:f[1].h,criado:Date.now()})}).concat(grava('checkups',id,o))).then(function(){troca(o);tela();e.textContent='Check-up de volta.'}).catch(function(x){e.textContent='Não voltou: '+erro(x)+'.'}).then(function(){setTimeout(function(){e.remove()},3000)})};
 document.body.appendChild(e);setTimeout(function(){e.remove()},10000);
}
R.addEventListener('input',function(ev){
 var t=ev.target,d=t.dataset;
 if(t.id==='cku-q'){Q=t.value;listar();return}
 if(V==='cfg'&&K){if(d.ckuKn){K.l[+d.ckuKn].n=t.value;t.closest('details').querySelector('summary').textContent=t.value||'Item novo'}else if(d.ckuOv)K.ov[d.ckuOv]=preco(t.value);else if(t.id==='cku-kd')K.dias=t.value;return}
 if(!C)return;
 if(d.ckuC){C[d.ckuC]=t.value;if(d.ckuC==='tel')cadastro();rasc();soma();return}
 if(d.ckuT){var i=C.itens[+d.ckuT],k=d.ckuK;if(k==='p'){i.p=preco(t.value);i.pm=true;i.min=false;i.nat=false;var x=$('cku-d'+d.ckuT);if(x){x.textContent=precoDica(i)[0];x.classList.remove('al')}}else i[k]=t.value;
  if(k==='o')[].forEach.call(t.parentNode.querySelectorAll('[data-cku-oq]'),function(b){var on=tem(i.o,b.dataset.q);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});rasc();soma();return}
 if(t.id==='cku-dias'){C.dias=Math.min(365,Math.max(1,Math.round(+t.value)||15));rasc();soma()}
});
R.addEventListener('change',function(ev){
 var t=ev.target,d=t.dataset;
 if(d.ckuSt){mudaSt(d.ckuSt,t.value);home();return}
 if(d.ckuVs){SEL[+d.ckuVs]=t.checked;contaV();return}
 if(V==='cfg'&&K){
  if(d.ckuKs){var i=K.l[+d.ckuKs];if(i.meu){i.s=t.value?[t.value]:[];if(!i.n.trim()&&t.value)i.n=t.options[t.selectedIndex].text}else i.s=[t.value].concat(i.s.filter(function(x){return x!==t.value}));i.abre=true;cfg()}
  else if(d.ckuKo)K.l[+d.ckuKo].off=!t.checked,t.closest('details').dataset.off=t.checked?0:1;else if(t.id==='cku-kt')K.total=t.checked;return}
 if(!C)return;
 if(d.ckuSv){poe(C.itens[+d.ckuSv],t.value);rasc();redes(+d.ckuSv);var s=$('cku-s'+d.ckuSv);if(s)s.focus({preventScroll:true});return}
 if(d.ckuFo&&t.files&&t.files[0]){var n=+d.ckuFo,c=C,it=C.itens[n],lb=t.parentNode;lb.firstChild.textContent='Carregando';comprime(t.files[0]).then(function(f){var id='cf'+crypto.randomUUID();FT[id]=f;it.f=id;idb('readwrite',function(s){return s.put(f,id)});if(C===c){rasc();redes(c.itens.indexOf(it))}}).catch(function(e){toast('A foto não entrou: '+erro(e)+'.');if(C===c)redes(c.itens.indexOf(it))});return}
 if(t.id==='cku-mostra'){C.mostra=t.checked;rasc();soma()}
 if(t.id==='cku-dt'){C.dt=t.value||hoje();rasc();soma()}
});
function cadastro(){
 var c=dg(C.tel).length>=10&&(window.CLI||[]).filter(function(x){return dg(x.tel)===dg(C.tel)})[0];if(!c)return;
 if(!C.cli.trim()&&c.nome){C.cli=c.nome;$('cku-cli').value=c.nome}
 if(!C.vei.trim()&&c.veis&&c.veis.length){C.vei=c.veis[c.veis.length-1];$('cku-vei').value=C.vei}
}

/* ---- entrada: botão na Agenda ---- */
(function(){
 var a=document.querySelector('section.tab[data-t=ag]'),h=a&&a.querySelector('h2');if(!h)return;
 var b=document.createElement('button');b.type='button';b.className='cku-ir';b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4M8.5 11l1.6 1.6 2.6-3M8.5 16.5h7M15 11.5h.5"/></svg><span>Check-up do carro<small>Avaliar na entrega e mandar pro cliente</small></span><b aria-hidden="true">›</b>';
 b.onclick=function(){aba('cku')};a.insertBefore(b,h);
})();
if(!temNuvem()){L=loc('tz-ck')||[];config(loc('tz-ck-cfg'))}
/* reabre no meio da avaliação se o celular fechou a página */
if(R.classList.contains('on')&&rascTem()){C=loc('tz-ck-rasc');C.fok=C.fok||{};V='form'}
tela();try{liga()}catch(e){}
window.tzCheckup={pdf:pdf,zap:zap,estado:function(){return {C:C,L:L,V:V,CF:CF}}};
})();
