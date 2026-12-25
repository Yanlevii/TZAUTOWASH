/* Gestão > Recebidos (pedido do Yan, 24/12/2026): quanto entrou por período, inclusive "desde o tráfego pago",
   por origem do cliente e por serviço, com o preço de cada um. Só lê o Financeiro e os orçamentos.
   Grava só a origem, uma por uma ou em lote (campo "origem" no orçamento ou na entrada avulsa) e a data de início do tráfego (config.trfIni). */
(function(){
'use strict';
if(!window.gesU||!window.gesV||typeof coletar!=='function')return;
var U=gesU,G=GES,ORIG=['Anúncio pago','Instagram','Indicação','Cliente antigo','Google','WhatsApp','Passou na frente','Outro'],SEM='Sem origem',PAGA='Anúncio pago';
var TRF0='2026-01-27'; /* primeiro anúncio da conta; dá pra trocar na tela */
var R={p:'trf',o:'',s:'',de:'',ate:'',uber:false,nomes:true,marcar:false,ed:'',mudar:false,lim:15,lote:false,fora:{},desf:null};
function el(i){return document.getElementById(i)}
function sn(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function dg(t){var d=String(t||'').replace(/\D/g,'');if(d.length>11&&d.indexOf('55')===0)d=d.slice(2);return d}
function br(v){return brl(U.n2(v))}
function pl(n,a,b){return n+' '+(n===1?a:b)}
function fichaDe(tel){var d=dg(tel);return d?(window.CLI||[]).filter(function(c){return dg(c.tel)===d})[0]:null}
function origemOrc(o){var c;return (o&&o.origem)||((c=fichaDe(o&&o.tel))&&c.origem)||''}
window.tzOrigem=origemOrc;
/* tipo do serviço: primeiro pelo nome (os combos caem no serviço principal), depois pela categoria do catálogo */
var TIPOS=[['Deslocamento',/deslocamento/],['Estofados',/sofa|poltrona|colch|estofad|cadeira|cabeceira|puff|almofada|impermeab/],['Vitrificação',/vitrif|ceramic/],['PPF',/\bppf\b|pelicula de prote/],['Polimento',/polim|fusso|lustr/],['Higienização interna',/higieniz|sanitiz/],['Película térmica',/pelicula|insulfilm/],['Lavagem',/lava|tz manuten|tz detail|tz premium/]];
function tipoDe(n){
 var k=sn(n),i;for(i=0;i<TIPOS.length;i++)if(TIPOS[i][1].test(k))return TIPOS[i][0];
 var p=(typeof PRE!=='undefined'?PRE:[]).filter(function(x){return sn(x.n)===k})[0];
 return p&&p.c?p.c.replace(/ · .*/,''):'Outros';
}
/* divide um valor em centavos entre os itens sem sobrar nem faltar centavo */
function divide(v,pesos){
 var c=Math.round(v*100),t=pesos.reduce(function(a,b){return a+b},0),ac=0,s=0;if(!(t>0)){pesos=pesos.map(function(){return 1});t=pesos.length}
 return pesos.map(function(p,i){ac+=p;var x=i===pesos.length-1?c-s:Math.round(c*ac/t)-s;s+=x;return x/100});
}
/* uma linha por recebimento, já com o preço de cada serviço */
function recebimentos(){
 return (G.fin||[]).filter(function(f){return f&&f.k==='r'&&f.pago!==false&&f.dt&&+f.valor>0}).map(function(f){
  var o=f.orc?find(f.orc):null,v=U.n2(f.valor),lq=U.liq(f),it;
  var its=o?(o.itens||[]).filter(function(x){return x&&x.n&&!x.b}):[];
  if(o&&!its.length)its=(o.itens||[]).filter(function(x){return x&&x.n});
  if(its.length){
   var w=its.map(function(x){return x.b?0:itFin(x)}),cb=divide(valorInt(o),w),rc=divide(v,w),lc=divide(lq,w);
   it=its.map(function(x,i){return {i:i,n:x.n,q:+x.q||1,tab:U.n2(itBr(x)),cob:cb[i],rec:rc[i],liq:lc[i],t:tipoDe(x.n)}});
  }else it=[{i:0,n:f.orc?'Serviço sem detalhe':(f.desc||f.cat||'Entrada'),q:1,tab:v,cob:v,rec:v,liq:lq,t:f.orc?'Outros':'Avulso'}];
  return {f:f,o:o,k:o?'o:'+o.id:'f:'+f.id,dt:f.dt,v:v,liq:lq,it:it,nome:o?(o.cli||'Sem nome'):(f.desc||f.cat||'Entrada'),
   or:(o?origemOrc(o):(f.origem||''))||SEM,uber:!f.orc&&f.cat==='Uber'};
 });
}
/* o que falta entrar: serviço feito e não pago, serviço marcado de hoje pra frente e entrada "A receber".
   Orçamento solto, cancelado ou com data passada sem reagendar fica fora, igual ao Painel. */
var PREV=['Agendado','Confirmado','Em execução'];
function pendentes(){
 var h=iso(Date.now()),l=[];
 ORC.forEach(function(o){
  var d=o.agd||'',fim=o.agf&&o.agf>d?o.agf:d,ex=o.status==='Executado';
  if(!ex&&(PREV.indexOf(o.status)<0||!d||fim<h))return;
  var v=U.n2(cobraTZ(o)-U.recOrc(o.id));if(v<.01)return;
  var its=(o.itens||[]).filter(function(x){return x&&x.n&&!x.b});if(!its.length)its=(o.itens||[]).filter(function(x){return x&&x.n});
  var p=its.length?divide(v,its.map(function(x){return x.b?0:itFin(x)})):[v];if(!its.length)its=[{n:'Serviço sem detalhe'}];
  l.push({k:'o:'+o.id,o:o,dt:d||o.dt||'',v:v,nome:o.cli||'Sem nome',or:origemOrc(o)||SEM,st:ex?'feito, falta pagar':o.status==='Em execução'?'em execução':'agendado',it:its.map(function(x,i){return {n:x.n,rec:p[i],t:tipoDe(x.n)}})})});
 (G.fin||[]).forEach(function(f){if(f.k!=='r'||f.pago!==false||f.orc||f.cat==='Uber'||!(+f.valor>0))return;
  l.push({k:'f:'+f.id,f:f,dt:f.venc||f.dt||'',v:U.n2(f.valor),nome:f.desc||f.cat||'Entrada',or:f.origem||SEM,st:'a receber',av:1,it:[{n:f.desc||f.cat||'Entrada',rec:U.n2(f.valor),t:'Avulso'}]})});
 return l.sort(function(a,b){return a.dt<b.dt?-1:1});
}
function inicio(){return (G.cfg&&G.cfg.trfIni)||TRF0}
function periodo(){
 var t=new Date(),h=iso(Date.now()),m=function(n){return iso(new Date(t.getFullYear(),t.getMonth()+n,1))};
 if(R.p==='trf')return {de:inicio(),ate:h};
 if(R.p==='mes')return {de:m(0),ate:iso(new Date(t.getFullYear(),t.getMonth()+1,0))};
 if(R.p==='mesp')return {de:m(-1),ate:iso(new Date(t.getFullYear(),t.getMonth(),0))};
 if(R.p==='30')return {de:iso(Date.now()-29*864e5),ate:h};
 if(R.p==='ano')return {de:t.getFullYear()+'-01-01',ate:t.getFullYear()+'-12-31'};
 if(R.p==='pers')return {de:R.de||m(0),ate:R.ate||h};
 return {de:'2000-01-01',ate:'2099-12-31'};
}
function serve(x){return !R.s||(R.s.slice(0,2)==='t:'?x.t===R.s.slice(2):sn(x.n)===R.s.slice(2))}
function calcular(){
 var P=periodo(),tds=recebimentos(),uv=0,un=0,base=tds.filter(function(r){if(r.dt<P.de||r.dt>P.ate)return false;if(r.uber){uv+=r.v;un++;return R.uber}return true});
 var ls=base.filter(function(r){return !R.o||r.or===R.o}).map(function(r){var it=r.it.filter(serve);return Object.assign({},r,{sel:it,vs:U.n2(it.reduce(function(a,x){return a+x.rec},0)),ls:U.n2(it.reduce(function(a,x){return a+x.liq},0))})}).filter(function(r){return r.sel.length&&r.vs>0});
 ls.sort(function(a,b){return a.dt<b.dt?1:a.dt>b.dt?-1:(b.f.criado||0)-(a.f.criado||0)});
 var tot=0,lq=0,at={},sv={},og={},ms={};
 ls.forEach(function(r){tot+=r.vs;lq+=r.ls;at[r.k]=1;ms[r.dt.slice(0,7)]=(ms[r.dt.slice(0,7)]||0)+r.vs;
  var g=og[r.or]||(og[r.or]={n:r.or,v:0,q:{}});g.v+=r.vs;g.q[r.k]=1;
  r.sel.forEach(function(x){var k=sn(x.n),s=sv[k]||(sv[k]={n:x.n,k:k,v:0,q:0,cob:0,vis:{}});s.v+=x.rec;var vk=r.k+'|'+x.i;if(!s.vis[vk]){s.vis[vk]=1;s.q+=x.q;s.cob+=x.cob}})});
 var n=Object.keys(at).length,ord=function(m){return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return b.v-a.v})};
 var gasto=(G.fin||[]).filter(function(f){return f.k==='d'&&f.cat==='Tráfego pago'&&f.pago!==false&&!f.disp&&f.dt>=P.de&&f.dt<=P.ate}).reduce(function(a,f){return a+(+f.valor||0)},0);
 var prim=tds.reduce(function(a,r){return !r.uber&&(!a||r.dt<a)?r.dt:a},'');
 var pt=pendentes(),pd=pt.filter(function(x){return !R.o||x.or===R.o}).map(function(x){return Object.assign({},x,{vs:U.n2(x.it.filter(serve).reduce(function(a,i){return a+i.rec},0))})}).filter(function(x){return x.vs>0}),ar=U.n2(pd.reduce(function(a,x){return a+x.vs},0));
 return {pt:pt,pd:pd,ar:ar,P:P,base:base,ls:ls,tot:U.n2(tot),liq:U.n2(lq),tx:U.n2(tot-lq),n:n,tick:n?U.n2(tot/n):0,sv:ord(sv),og:ord(og),ms:ms,gasto:U.n2(gasto),uv:U.n2(uv),un:un,prim:prim};
}
window.tzRecebidos=function(e){if(e)Object.assign(R,e);return calcular()};
/* ---- tela ---- */
var PS=[['trf','Desde o tráfego pago'],['mes','Este mês'],['mesp','Mês passado'],['30','30 dias'],['ano','Este ano'],['tudo','Tudo'],['pers','Escolher datas']];
function barras(l,a,sub){var mx=l.length?l[0].v:1;return '<div class="rb-br">'+l.map(function(x){return '<button type="button" data-a="'+a+'" data-id="'+esc(x.id)+'"><span class="l"><b>'+esc(x.n)+'</b><span>'+br(x.v)+'</span></span><span class="t'+(x.fr?' s':'')+'" style="display:block"><i style="width:'+Math.max(2,x.v/mx*100).toFixed(1)+'%"></i></span><small>'+sub(x)+'</small></button>'}).join('')+'</div>'}
function opcoes(k,at){return '<div class="rb-op">'+ORIG.map(function(x){return '<button type="button" data-a="rb-or" data-id="'+esc(k)+'" data-v="'+esc(x)+'"'+(x===at?' class="on"':x===PAGA?' class="ad"':'')+'>'+esc(x)+'</button>'}).join('')+(at&&at!==SEM?'<button type="button" data-a="rb-or" data-id="'+esc(k)+'" data-v="">Tirar</button>':'')+'</div>'}
function forma(f){var n={pix:'Pix',dinheiro:'Dinheiro',debito:'Débito',credito:'Crédito'}[f.forma]||'';return n+(f.forma==='credito'&&+f.parc>1?' '+f.parc+'x':'')}
function quem(r){return R.nomes?r.nome:(r.o?'Cliente':r.f.cat||'Entrada')}
function carro(r){return r.o&&r.o.vei?r.o.vei:''}
function linha(r){
 var tx=U.n2(r.v-r.liq),h='<div class="rb-it"><div class="h"><div><b>'+esc(quem(r))+'</b><small>'+fd(r.dt)+(r.o&&R.nomes?' · Nº '+esc(r.o.num||''):'')+(carro(r)?' · '+esc(carro(r)):'')+(forma(r.f)?' · '+forma(r.f):'')+'</small></div><div class="v">'+br(r.v)+(tx>=.01?'<small>líquido '+br(r.liq)+'</small>':'')+'</div></div>';
 if(r.o)h+='<div class="rb-sv">'+r.it.map(function(x){return '<div'+(serve(x)?'':' class="off"')+'><span>'+esc(x.n)+(x.q!==1?' × '+String(x.q).replace('.',','):'')+'</span><span>'+(x.tab-x.cob>.009?'<s>'+br(x.tab)+'</s>':'')+br(x.cob)+'</span></div>'}).join('')+'</div>'+(Math.abs(valorInt(r.o)-r.v)>.009?'<small style="display:block;color:var(--muted);font-size:.76rem;margin-top:6px">Pagamento de '+br(r.v)+' num serviço de '+br(valorInt(r.o))+'</small>':'');
 if(!r.uber)h+=R.ed===r.f.id?opcoes(r.k,r.or):'<button type="button" class="rb-tag'+(r.or===PAGA?' ad':r.or===SEM?' no':'')+'" data-a="rb-ed" data-id="'+esc(r.f.id)+'">'+(r.or===SEM?'De onde veio?':esc(r.or))+'</button>';
 return h+'</div>';
}
function semOrigem(b){var v={};return b.filter(function(r){if(r.or!==SEM||r.uber||v[r.k])return false;v[r.k]=1;return true})}
/* marcar vários de uma vez: recebidos do período e a receber que ainda não têm origem */
function candidatos(c){
 var m={},l=[],av=function(o,f){return !o&&f&&f.cat!=='Serviço'};
 semOrigem(c.base).forEach(function(r){var x={k:r.k,nome:r.nome,dt:r.dt,rec:0,pen:0,car:carro(r),sv:r.o?r.it.map(function(i){return i.n}).join(' + '):(r.f.cat||''),av:av(r.o,r.f)};m[r.k]=x;l.push(x)});
 c.base.forEach(function(r){if(m[r.k])m[r.k].rec+=r.v});
 c.pt.forEach(function(p){if(p.or!==SEM)return;var x=m[p.k];if(!x){x=m[p.k]={k:p.k,nome:p.nome,dt:p.dt,rec:0,pen:0,car:p.o&&p.o.vei||'',sv:p.o?p.it.map(function(i){return i.n}).join(' + '):(p.f.cat||''),av:av(p.o,p.f)};l.push(x)}x.pen+=p.v;x.st=p.st});
 return l;
}
/* diária, prestação de serviço e outras entradas sem orçamento começam desmarcadas */
function vai(x){return R.fora[x.k]===undefined?!x.av:!R.fora[x.k]}
function loteItem(x){var on=vai(x);
 return '<button type="button" class="rb-ck'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-a="rb-lc" data-id="'+esc(x.k)+'"><i aria-hidden="true"></i><span class="tx"><b>'+esc(R.nomes?x.nome:x.av?x.sv||'Entrada':'Cliente')+'</b><small>'+(x.dt?fd(x.dt):'sem data')+(x.car?' · '+esc(x.car):'')+(x.sv&&(R.nomes||!x.av)?' · '+esc(x.sv):'')+'</small></span><span class="v">'+(x.rec>0?'<b>'+br(x.rec)+'</b><small>recebido</small>':'')+(x.pen>0?'<b class="p">'+br(x.pen)+'</b><small>'+esc(x.st)+'</small>':'')+'</span></button>'}
function loteHtml(l){
 var a=l.filter(function(x){return !x.av}),b=l.filter(function(x){return x.av}),s=l.filter(vai),sr=0,sp=0;s.forEach(function(x){sr+=x.rec;sp+=x.pen});
 return '<div class="rb-lt"><b class="t">Quem veio do anúncio?</b><div class="note" style="text-align:left;margin-top:2px">Desmarca quem chegou de outro jeito. Quem já tem origem não muda.</div>'+a.map(loteItem).join('')+
  (b.length?'<div class="note" style="text-align:left;margin:14px 0 0">Entradas sem orçamento, como diária e prestação de serviço. Marca só se vieram do anúncio.</div>'+b.map(loteItem).join(''):'')+
  '<div class="rb-sm"><div><span>Já recebido</span><b>'+br(sr)+'</b></div><div><span>A receber</span><b>'+br(sp)+'</b></div><div class="so"><span>Soma</span><b>'+br(sr+sp)+'</b></div></div><button type="button" class="cta" data-a="rb-ls"'+(s.length?'':' disabled')+'>'+(s.length?'Salvar '+pl(s.length,'marcado','marcados'):'Marca pelo menos um')+'</button><button type="button" class="sec" data-a="rb-lx" style="margin-top:8px">Cancelar</button></div>';
}
function desfazerHtml(){return R.desf?'<div class="rb-av" style="margin:12px 0 0" role="status">'+pl(R.desf.length,'atendimento marcado','atendimentos marcados')+' como anúncio.<br><button type="button" class="btn sm" data-a="rb-ld">Desfazer</button></div>':''}
/* só mexe em quem está com a origem "de"; assim o Desfazer não apaga uma troca feita depois */
function lote(ks,de,para){
 var agora=function(k){var id=k.slice(2),x=k.slice(0,2)==='f:'?(G.fin||[]).filter(function(f){return f.id===id})[0]:find(id);return x?(x.origem||''):null};
 var l=ks.filter(function(k){return agora(k)===de}),f=0;
 return Promise.all(l.map(function(k){return marcar(k,para,true).then(function(ok){if(ok===false)f++})})).then(function(){if(f)U.toast(pl(f,'não salvou','não salvaram')+'. Confere a internet e tenta de novo.');return l});
}
gesV.rec=function(){
 var c=calcular(),so=semOrigem(c.base),h='',trf=R.p==='trf';
 h+='<div class="rb-per" role="group" aria-label="Período">'+PS.map(function(x){return '<button type="button" data-a="rb-p" data-id="'+x[0]+'"'+(R.p===x[0]?' class="on" aria-pressed="true"':'')+'>'+x[1]+'</button>'}).join('')+'</div>';
 if(trf)h+=R.mudar?'<div class="rb-dt"><input type="date" id="rb-ini" aria-label="Primeiro dia do tráfego pago" value="'+inicio()+'"><button type="button" class="btn" data-a="rb-is">Salvar</button></div>':'<div class="rb-ini"><span>Conta a partir de '+fd(inicio())+'</span><button type="button" data-a="rb-im">Mudar a data</button></div>';
 if(R.p==='pers')h+='<div class="g2" style="margin-bottom:10px"><div><label for="rb-de">De</label><input type="date" id="rb-de" value="'+c.P.de+'"></div><div><label for="rb-ate">Até</label><input type="date" id="rb-ate" value="'+c.P.ate+'"></div></div>';
 var tp={},nm={};c.base.forEach(function(r){r.it.forEach(function(x){tp[x.t]=1;nm[sn(x.n)]=x.n})});if(R.s.slice(0,2)==='t:')tp[R.s.slice(2)]=1;
 var oS=function(v,t){return '<option value="'+esc(v)+'"'+(R.s===v?' selected':'')+'>'+esc(t)+'</option>'};
 h+='<div class="rb-f"><div><label for="rb-o">De onde veio</label><select id="rb-o"><option value="">Todos</option>'+U.opt(ORIG.concat([SEM]),R.o)+'</select></div><div><label for="rb-s">Serviço</label><select id="rb-s"><option value="">Todos</option><optgroup label="Tipo">'+Object.keys(tp).sort().map(function(t){return oS('t:'+t,t)}).join('')+'</optgroup><optgroup label="Um serviço só">'+Object.keys(nm).sort().map(function(k){return oS('n:'+k,nm[k])}).join('')+(R.s.slice(0,2)==='n:'&&!nm[R.s.slice(2)]?oS(R.s,R.s.slice(2)):'')+'</optgroup></select></div></div>';
 h+='<div class="rb-top"><small>'+(trf?'Já recebido desde que o tráfego pago começou':'Já recebido no período')+'</small><b>'+br(c.tot)+'</b><span>'+pl(c.n,'atendimento pago','atendimentos pagos')+(R.o||R.s?' com esse filtro':'')+'</span><div class="rb-3"><div><small>Líquido</small><b>'+br(c.liq)+'</b></div><div><small>Taxa do cartão</small><b>'+br(c.tx)+'</b></div><div><small>Ticket médio</small><b>'+br(c.tick)+'</b></div></div><div class="rb-ar"><div><span>A receber</span><small>'+(c.pd.length?pl(c.pd.length,'serviço agendado ou sem pagar','serviços agendados ou sem pagar'):'nada em aberto')+'</small></div><b>'+br(c.ar)+'</b></div>'+(c.ar>0?'<div class="rb-ar tt"><div><span>Soma dos dois</span></div><b>'+br(c.tot+c.ar)+'</b></div>':'')+'</div>';
 if(R.o||R.s)h+='<button type="button" class="rb-lk" data-a="rb-lf">Limpar filtros</button>';
 if(c.prim&&R.p!=='tudo'&&(Date.parse(c.prim)-Date.parse(c.P.de))/864e5>31)h+='<div class="rb-av">O primeiro recebimento lançado no painel é de '+fd(c.prim)+'. O que entrou entre '+fd(c.P.de)+' e essa data não está nesta conta.<br><button type="button" class="btn sm" data-a="nsa">Lançar serviço antigo</button></div>';
 if(c.un)h+='<div class="rb-ini"><span>Uber '+(R.uber?'está na conta':'ficou de fora')+': '+br(c.uv)+'</span><button type="button" data-a="rb-ub">'+(R.uber?'Tirar':'Incluir')+'</button></div>';
 /* anúncio */
 if(!R.o&&!R.s){
  var ad=c.og.filter(function(x){return x.n===PAGA})[0],av=ad?U.n2(ad.v):0,an=ad?Object.keys(ad.q).length:0,sv=so.length,ap=U.n2(c.pt.filter(function(x){return x.or===PAGA}).reduce(function(a,x){return a+x.v},0)),lt=candidatos(c);
  h+='<h2>Anúncio e retorno</h2><div class="card"><div class="rb-ads"><div><small>Já recebido do anúncio</small><b>'+br(av)+'</b></div><div><small>A receber do anúncio</small><b>'+br(ap)+'</b></div><div class="tt so"><small>Soma do anúncio</small><b>'+br(av+ap)+'</b></div><div><small>Gasto com anúncio</small><b>'+br(c.gasto)+'</b></div><div><small>Cada R$ 1 já trouxe</small><b>'+(c.gasto>0&&av>0?br(av/c.gasto):'sem dado')+'</b></div></div><div class="note" style="text-align:left">O gasto é o que foi lançado como despesa de Tráfego pago. Só entra na soma do anúncio quem está marcado como "Anúncio pago"'+(an?', hoje '+pl(an,'atendimento pago','atendimentos pagos'):'')+'.'+(sv?' '+(sv===1?'Falta marcar 1 atendimento':'Faltam marcar '+sv+' atendimentos')+'.':' Todos os atendimentos do período estão marcados.')+'</div>'+desfazerHtml()+(R.lote?loteHtml(lt):(lt.length?'<button type="button" class="cta" data-a="rb-lt" style="margin-top:12px">Todos vieram do anúncio</button><div class="note" style="text-align:left">Abre a lista pra tu conferir antes de salvar.</div>':'')+(sv?'<button type="button" class="sec" data-a="rb-mk" style="margin-top:10px">'+(R.marcar?'Fechar':'Marcar um por um')+'</button>':''));
  if(R.marcar&&sv&&!R.lote)h+='<div style="margin-top:12px">'+so.map(function(r){return '<div class="rb-it"><div class="h"><div><b>'+esc(quem(r))+'</b><small>'+fd(r.dt)+(carro(r)?' · '+esc(carro(r)):'')+' · '+esc(r.it.map(function(x){return x.n}).join(' + '))+'</small></div><div class="v">'+br(r.v)+'</div></div>'+opcoes(r.k,'')+'</div>'}).join('')+'</div>';
  h+='</div>';
 }
 if(c.pd.length)h+='<h2>A receber</h2><div class="card"><div class="rb-sv" style="border:0;margin:0;padding:0;gap:12px">'+c.pd.map(function(x){return '<div><span>'+esc(R.nomes?x.nome:x.o?'Cliente':x.f.cat||'Entrada')+'<small class="rb-s2">'+(x.dt?fd(x.dt)+' · ':'')+esc(x.st)+' · '+esc(x.it.filter(serve).map(function(i){return i.n}).join(' + '))+(x.or===SEM?'':' · '+esc(x.or))+'</small></span><span style="color:var(--g2);font-weight:600">'+br(x.vs)+'</span></div>'}).join('')+'</div><div class="note" style="text-align:left">Tudo que está em aberto hoje, qualquer que seja o período escolhido em cima.</div></div>';
 if(!c.ls.length)return h+'<div class="card" style="margin-top:12px"><div class="gsemp">Nada recebido com esse filtro.</div></div>';
 h+='<div class="rb-cols"><div><h2>Por serviço</h2><div class="card">'+barras(c.sv.map(function(s){return {id:'n:'+s.k,n:s.n,v:s.v,q:s.q,m:s.q?s.cob/s.q:0}}),'rb-fs',function(x){return pl(x.q,'vez','vezes').replace('.',',')+' · preço médio '+br(x.m)})+'</div></div>';
 h+='<div><h2>De onde veio</h2><div class="card">'+barras(c.og.map(function(g){return {id:g.n,n:g.n,v:g.v,q:Object.keys(g.q).length,fr:g.n===SEM}}),'rb-fo',function(x){return pl(x.q,'atendimento','atendimentos')+' · '+Math.round(x.v/c.tot*100)+'% do que entrou'})+'</div></div></div>';
 var mk=Object.keys(c.ms).sort();
 if(mk.length>1){var mx=Math.max.apply(null,mk.map(function(k){return c.ms[k]}));h+='<h2>Mês a mês</h2><div class="card"><div class="rb-br">'+mk.reverse().map(function(k){return '<div><span class="l"><b>'+U.MES[+k.slice(5)-1]+' '+k.slice(0,4)+'</b><span>'+br(c.ms[k])+'</span></span><div class="t"><i style="width:'+Math.max(2,c.ms[k]/mx*100).toFixed(1)+'%"></i></div></div>'}).join('')+'</div></div>'}
 h+='<div class="rb-h"><h2>Cada recebimento</h2><button type="button" class="rb-lk" data-a="rb-nm">'+(R.nomes?'Esconder nomes':'Mostrar nomes')+'</button></div>'+c.ls.slice(0,R.lim).map(linha).join('');
 if(c.ls.length>R.lim)h+='<button type="button" class="sec" data-a="rb-mais">Ver mais '+(c.ls.length-R.lim)+'</button>';
 h+='<button type="button" class="sec" data-a="rb-cp" style="margin-top:8px">Copiar resumo sem nomes</button><div class="note" style="text-align:left">O preço riscado é o da tabela. O outro é o que foi cobrado, já com o desconto dividido entre os serviços.</div>';
 return h;
};
function resumo(){
 var c=calcular(),l=['TZ Auto Wash, recebimentos',(R.p==='tudo'?'Tudo que está no painel':'De '+fd(c.P.de)+' a '+fd(c.P.ate))+(R.o?', origem '+R.o:'')+(R.s?', '+R.s.slice(2):''),'','Entrou: '+br(c.tot),'Líquido: '+br(c.liq),'Atendimentos pagos: '+c.n,'Ticket médio: '+br(c.tick),'A receber: '+br(c.ar)];
 if(!R.o&&!R.s){var a=c.og.filter(function(x){return x.n===PAGA})[0],s=semOrigem(c.base).length;l.push('Gasto com anúncio: '+br(c.gasto),'Marcado como vindo do anúncio: '+br(a?a.v:0)+', a receber '+br(c.pt.filter(function(x){return x.or===PAGA}).reduce(function(z,x){return z+x.v},0))+(s?' (faltam marcar '+s+')':''))}
 l.push('','Por serviço:');c.sv.forEach(function(x){l.push('- '+x.n+': '+String(x.q).replace('.',',')+'x, '+br(x.v))});
 if(c.prim&&c.prim>c.P.de&&R.p!=='tudo')l.push('','Primeiro recebimento lançado no painel: '+fd(c.prim));
 return l.join('\n');
}
/* grava só o campo origem, no orçamento ou na entrada avulsa */
function marcar(k,v,quieto){
 var id=k.slice(2);R.ed='';
 if(k.slice(0,2)==='f:'){var f=(G.fin||[]).filter(function(x){return x.id===id})[0];return f?U.put(Object.assign({},f,{origem:v})):Promise.resolve()}
 var o=find(id);if(!o)return Promise.resolve();var ant=o.origem||'',up={origem:v,atualizado:Date.now()},p;o.origem=v;
 if(typeof CUR!=='undefined'&&CUR&&CUR.id===id&&el('rb-orc'))el('rb-orc').value=v;
 if(!quieto)U.render();
 try{if(COL)p=COL.doc(id).update(up);else{var a=lsGet();a.forEach(function(x){if(x.id===id)Object.assign(x,up)});p=lsSet(a)?Promise.resolve():Promise.reject(new Error('sem espaço no navegador'))}}catch(e){p=Promise.reject(e)}
 return p.catch(function(e){if(o.origem===v)o.origem=ant;U.render();if(quieto)return false;U.toast('Não salvou a origem: '+((e&&(e.code||e.message))||e))});
}
var _gc=window.gesClique;
window.gesClique=function(a,id,b){
 if(String(a).slice(0,3)!=='rb-')return _gc&&_gc(a,id,b);
 if(a==='rb-p'){R.p=id;R.lim=15;R.mudar=false}
 else if(a==='rb-im')R.mudar=true;
 else if(a==='rb-is'){var v=el('rb-ini').value;if(!v)return;R.mudar=false;U.put(Object.assign({},gesCfg(),{tipo:'cfg',id:'config',trfIni:v})).then(function(){U.toast('Data salva.')});return}
 else if(a==='rb-lf'){R.o='';R.s=''}
 else if(a==='rb-ub')R.uber=!R.uber;
 else if(a==='rb-mk')R.marcar=!R.marcar;
 else if(a==='rb-lt'){R.lote=true;R.fora={};R.marcar=false;R.desf=null}
 else if(a==='rb-lx')R.lote=false;
 else if(a==='rb-lc'){var ci=candidatos(calcular()).filter(function(x){return x.k===id})[0];if(!ci)return;R.fora[id]=vai(ci)}
 else if(a==='rb-ls'){var ks=candidatos(calcular()).filter(vai).map(function(x){return x.k});if(!ks.length)return;R.lote=false;R.desf=ks;lote(ks,'',PAGA)}
 else if(a==='rb-ld'){var kd=R.desf||[];R.desf=null;lote(kd,PAGA,'').then(function(l){U.toast(pl(l.length,'voltou','voltaram')+' a ficar sem origem.')})}
 else if(a==='rb-fs')R.s=R.s===id?'':id;
 else if(a==='rb-fo')R.o=R.o===id?'':id;
 else if(a==='rb-ed')R.ed=R.ed===id?'':id;
 else if(a==='rb-nm')R.nomes=!R.nomes;
 else if(a==='rb-mais')R.lim+=30;
 else if(a==='rb-or'){marcar(id,b.dataset.v);return}
 else if(a==='rb-cp'){copiarTxt(resumo(),b);return}
 U.render();
};
function copiarTxt(t,b){
 var ok=function(){b.textContent='Resumo copiado'},f=function(){var x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();var r=false;try{r=document.execCommand('copy')}catch(e){}x.remove();if(r)ok();else b.textContent='Não consegui copiar. Tenta de novo'};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,f);else f();
}
document.addEventListener('change',function(e){var i=e.target&&e.target.id;
 if(i==='rb-o')R.o=e.target.value;else if(i==='rb-s')R.s=e.target.value;else if(i==='rb-de'||i==='rb-ate'){R.de=el('rb-de').value;R.ate=el('rb-ate').value}else return;
 R.lim=15;U.render()});
/* atalho no Painel da Gestão */
var _dx=window.gesDashExtra;
window.gesDashExtra=function(){var h=_dx?_dx.apply(this,arguments):'';try{var s=R;R=Object.assign({},s,{p:'trf',o:'',s:'',uber:false});var c=calcular();R=s;
 h+='<h2>Desde o tráfego pago</h2><div class="card"><div class="gsk">'+U.kpi('Entrou',br(c.tot),'pos',pl(c.n,'atendimento pago','atendimentos pagos'))+U.kpi('A receber',br(c.ar),'',c.pd.length?'agendado ou sem pagar':'nada em aberto')+'</div><button type="button" class="sec" data-a="rb-ir" style="margin-top:10px">Ver tudo detalhado</button></div>'}catch(e){R=s||R}return h};
var _g2=window.gesClique;window.gesClique=function(a,id,b){if(a==='rb-ir'){R.p='trf';U.ir('rec');window.scrollTo(0,0);return}return _g2(a,id,b)};
/* campo no orçamento: como o cliente chegou */
(function(){
 var ref=el('aglw')||(el('agh')&&el('agh').closest('.g2'));if(!ref)return;
 var w=document.createElement('div');w.className='f';w.innerHTML='<label for="rb-orc">Como o cliente chegou</label><select id="rb-orc"><option value="">Não sei</option>'+U.opt(ORIG,'')+'</select>';
 ref.parentNode.insertBefore(w,ref.nextSibling);var s=el('rb-orc');
 function por(v,tel){var c=v?null:fichaDe(tel);s.options[0].textContent=c&&c.origem?'Da ficha: '+c.origem:'Não sei';s.value=ORIG.indexOf(v)>-1?v:''}
 var _c=coletar;coletar=function(){var o=_c.apply(this,arguments);o.origem=s.value;return o};
 var _a=abrir;abrir=function(id){var o=find(id);_a.apply(this,arguments);por(o&&o.origem,o&&o.tel)};
 var _l=limpar;limpar=function(){_l.apply(this,arguments);por('','')};
 el('tel').addEventListener('change',function(){if(!s.value)por('',this.value)});
 s.addEventListener('change',function(){try{rascunho()}catch(e){}});
 try{var r=JSON.parse(localStorage.getItem('orc_rasc')||'null');if(r&&r.o)por(r.o.origem,r.o.tel)}catch(e){}
})();
U.render();
})();
