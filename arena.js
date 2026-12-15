'use strict';
/* ============================================================
   ARENA — a tela do leilão (jogador em disputa, relógio, lances, elenco, log) e o resultado final.
   Lê o estado do motor (G) e transforma eventos (EV) em sons/animações; as ações do usuário chamam o motor.
   ============================================================ */
/* ----- Arena ----- */
function vArena(){return`
<div class="topbar">
  <div class="brand">${BALL}<span>Football Auction</span></div>${languagePicker()}${languagePicker()}
  <span class="chip" id="prog"></span><span class="chip ok" id="bal"></span><span class="grow"></span>
  <button class="ib" id="bsnd" onclick="togSound()" aria-label="Som" title="Som (M)"></button>
  <button class="ib" onclick="setPause(true)" aria-label="Pausar" title="Pausar (Espaço)">⏸</button>
  <button class="btn sm" onclick="toMenu()">Menu</button>
</div>
<div class="arena">
 <div class="col-l">
  <section class="card stage" id="stage"></section>
  <section class="card live" id="live">
    <div class="clockrow"><span class="caps" id="phase">Tempo</span><b class="clock" id="clock"></b></div>
    <div class="tbar" id="tbar"><i id="tfill"></i></div>
    <div id="livebody"></div>
    <div id="sale"></div>
  </section>
  <section class="card actions" id="actions">
    <div id="bidpane">
      <div class="quick">
        <button class="btn pri qb" id="q1" onclick="ub(1)"></button>
        <button class="btn qb" id="q5" onclick="ub(5)"></button>
        <button class="btn qb" id="q10" onclick="ub(10)"></button>
      </div>
      <div class="custom">
        <input id="amt" class="in" inputmode="decimal" placeholder="Outro valor (M$)" autocomplete="off" onkeydown="if(event.key==='Enter'){event.preventDefault();ubc()}">
        <button class="btn" id="bgo" onclick="ubc()">Dar lance</button>
        <button class="btn dng" id="bpass" onclick="pass()">Passar <kbd class="k">P</kbd></button>
      </div>
      <div class="hint" id="msg"></div>
    </div>
    <div id="nextpane" hidden>
      <button class="btn pri lg" style="width:100%" onclick="next()">Próximo jogador ▶ <kbd class="k">Espaço</kbd></button>
      <div class="tbar" style="margin:10px 0 0;height:6px"><i id="nfill"></i></div>
    </div>
  </section>
 </div>
 <div class="col-r" id="side"></div>
</div>
<div class="pause" id="pause" hidden><div class="box"><h2>⏸ Pausado</h2><p class="mu" id="pausetxt">O cronômetro está parado.</p>
  <button class="btn pri lg" style="width:100%" onclick="setPause(false)">Continuar <kbd class="k">Espaço</kbd></button>
  <button class="btn" onclick="toMenu()">Sair para o menu</button></div></div>`}

let msgTxt='',msgKind='',msgUntil=0,popPrice=false,lastSec=-1;
function mountArena(){
  Object.assign(R,{lastClock:'',stage:$('#stage'),live:$('#live'),clock:$('#clock'),tfill:$('#tfill'),tbar:$('#tbar'),body:$('#livebody'),sale:$('#sale'),side:$('#side'),nfill:$('#nfill'),idx:-1,na:null,ph:''});
  $('#pause').hidden=!G.paused;if(G.paused)$('#pausetxt').textContent=G.cur&&G.cur.bid?'Partida carregada. O cronômetro está parado.':'Partida carregada.';
  dirty=true;lastSec=-1;upd()}

function stageHTML(p){return`<div class="ph t-${tier(p.ovr)}">
  <div class="ovr"><b>${p.ovr}</b><span class="pos">${POSS[p.pos]}</span><span class="fl">${fl(p.nat)}</span></div>
  <div class="pi"><h2>${esc(p.name)}</h2><div><span class="tag pri">${POSN[p.pos]}</span>${p.sec?`<span class="tag">${POSN[p.sec]}</span>`:''}</div>
   <div class="mu sm" style="margin-top:6px">${esc(p.club)} · ${esc(p.nat)} · ${p.age} anos</div></div>
  ${av(p.name)}</div>
  <div class="attrs">${(p.pos==='GK'?ATG:AT).map((n,k)=>`<div class="at ${p.a[k]>=80?'':p.a[k]>=60?'mid':'lo'}"><div class="t"><span>${n}</span><b>${p.a[k]}</b></div><div class="bar"><i style="width:${p.a[k]}%"></i></div></div>`).join('')}</div>`}

function liveHTML(){
  const c=G.cur,p=c.p,u=G.parts[0],ld=c.bid?part(c.bid.leader):null,fs=freeSlot(u,p);
  let cmp=`<span class="chip">Referência ${fmt(p.ref)}</span>`;
  if(c.bid){const d=Math.round((c.bid.amt/p.ref-1)*100);cmp=`<span class="chip ${d<=-15?'ok':d>=25?'bad':''}">${d>0?'+':''}${d}% da referência</span>`}
  const slot=full(u)?'':fs>=0?`<span class="chip ok">✔ Vaga livre: ${POSN[roles()[fs]]}${fit(p,roles()[fs])<1?' ('+pct(fit(p,roles()[fs]))+')':''}</span>`:`<span class="chip bad">✖ Sem vaga para ${POSN[p.pos]}</span>`;
  const up=G.queue.slice(G.idx+1,G.idx+4);
  return`<div class="pricebox"><div class="caps">${c.bid?'Maior lance':'Preço inicial'}</div>
   <div class="price" id="price">${fmt(c.bid?c.bid.amt:startP(p.ref))}</div><br>
   ${ld?`<span class="leadchip" style="--pc:${ld.col}"><span class="crest" style="--pc:${ld.col}">${ld.crest}</span>${esc(ld.name)}${ld.id==='u'?' (você)':''}</span>`:'<span class="mu sm">Aguardando o primeiro lance…</span>'}</div>
  <div class="facts">${cmp}${slot}<span class="chip">Próximo mínimo ${fmt(nextMin())}</span>${c.nb?`<span class="chip">${c.nb} lance${c.nb>1?'s':''}</span>`:''}</div>
  ${up.length?`<div class="next"><span class="caps">A seguir</span>${up.map(x=>`<span class="chip">${POSS[x.pos]} ${x.ovr}</span>`).join('')}</div>`:''}`}

function saleHTML(){
  const c=G.cur,s=c.sale;
  if(G.phase!=='sold')return'';
  if(s===undefined)return`<div class="sale"><div class="stamp">${esc(c.res||'')}</div></div>`;
  if(!s)return`<div class="sale" style="--pc:#8da1bc"><div class="stamp">SEM COMPRADOR</div><div class="mu">Ninguém deu lance por ${esc(c.p.name)}.</div></div>`;
  const w=part(s.who),d=Math.round((s.price/c.p.ref-1)*100);
  return`<div class="sale" style="--pc:${w.col}"><div class="stamp">VENDIDO</div>
   <div class="who"><span class="crest" style="--pc:${w.col}">${w.crest}</span>${esc(w.name)}${w.id==='u'?' (você)':''}</div>
   <div class="amt">${fmt(s.price)}</div><div class="mu xs">${d<=0?Math.abs(d)+'% abaixo':d+'% acima'} da referência (${fmt(c.p.ref)})</div></div>`}

function needList(u){const n={};roles().forEach((r,i)=>{if(u.sl[i]<0)n[r]=(n[r]||0)+1});return Object.entries(n)}
function status(a){
  const c=G.cur;if(G.phase!=='bid')return c.sale&&c.sale.who===a.id?['🏆 levou','lead']:['',''];
  if(c.bid&&c.bid.leader===a.id)return['👑 líder','lead'];
  if(c.passed.includes(a.id))return['saiu','out'];
  if(full(a))return['completo','out'];
  if(freeSlot(a,c.p)<0)return['sem vaga','out'];
  if(maxAff(a)<nextMin()-1e-9)return['sem verba','out'];
  if(a.pers==='Sniper')return['à espreita','on'];
  return R.na===a.id?['pensando','think']:['na disputa','on']}
const dots=a=>Array.from({length:roles().length},(_,i)=>`<i class="${i<a.squad.length?'on':''}"></i>`).join('');
function histRow(h){
  if(typeof h==='string')return`<div class="lg">${esc(h)}</div>`;
  const ic={bid:'🔨',pass:'🚪',sold:'✅',unsold:'❌',info:'⚠️'}[h.k]||'•',p=h.p?part(h.p):null;
  return`<div class="lg ${h.k}" ${p?`style="--pc:${p.col}"`:''}><span>${ic}</span><span>${esc(h.t)}</span></div>`}

function sideHTML(){
  const u=G.parts[0],pct=u.spent/u.budget*100,nd=needList(u);
  return`<section class="card"><h3>Seu orçamento</h3>
   <div class="big">${fmt(rem(u))}</div><div class="bar" style="margin-top:10px"><i style="width:${pct}%"></i></div>
   <div class="stats"><div class="stat"><span class="mu xs">Gasto</span><b>${fmt(u.spent)}</b></div><div class="stat"><span class="mu xs">Vagas</span><b>${left(u)} de ${roles().length}</b></div><div class="stat"><span class="mu xs">Lance máx.</span><b>${fmt(maxAff(u))}</b></div></div>
   ${nd.length?`<div class="needs"><span class="caps" style="align-self:center">Faltam</span>${nd.map(([r,n])=>`<span class="chip">${n>1?n+'× ':''}${POSN[r]}</span>`).join('')}</div>`:''}</section>
  <section class="card"><div class="hdr"><h3>Adversários</h3><div class="mini">${Object.entries(PACES).map(([k,v])=>`<button class="btn${G.rules.pace===k?' on':''}" onclick="setSpeed('${k}')" title="Ritmo dos adversários">${v[0]}</button>`).join('')}</div></div>
   ${G.parts.slice(1).map(a=>{const s=status(a);return`<div class="rv" style="--pc:${a.col}"><div class="crest">${a.crest}</div>
    <div><div class="rv-top"><b>${esc(a.name)}</b><span class="mu xs">${a.pers}</span></div><div class="bar"><i style="width:${rem(a)/a.budget*100}%"></i></div>
    <div class="rv-sub xs mu"><span class="num">${fmt(rem(a))}</span><span class="dots">${dots(a)}</span></div></div><span class="st ${s[1]}">${s[0]}</span></div>`}).join('')}</section>
  <section class="card"><h3>Seu elenco · ${G.rules.form}</h3>${pitch(u,true)}<p class="mu xs" style="margin-top:10px">Toque num jogador e depois noutra posição para movê-lo ou trocar. Fora da posição principal o jogador perde parte da nota (secundária: 95%; funções híbridas: ver regras). A bolinha já mostra a nota efetiva.</p></section>
  <section class="card"><h3>Lances e contratações</h3><div class="log">${G.hist.map(histRow).join('')||'<span class="mu sm">Sem lances ainda.</span>'}</div></section>`}

function pitch(pt,ed){
  let k=0;const R_=roles(),rows=FORM[G.rules.form].map(row=>row.map(r=>({r,i:k++})));
  const want=(ed&&G.phase==='bid'&&G.cur&&!full(pt))?freeSlot(pt,G.cur.p):-1,A=ed&&sel!==null?pt.squad[pt.sl[sel]]:null;
  return`<div class="pitch">${rows.slice().reverse().map(row=>`<div class="line">${row.map(({r,i})=>{
    const s=pt.squad[pt.sl[i]],can=A&&i!==sel&&canFill(A.p,r)&&(!s||canFill(s.p,R_[sel]));
    const cls=['slot',s?'':'empty',ed&&sel===i?'sel':'',can?'can':'',want===i?'want':''].join(' ');
    return`<div class="${cls}" ${ed?`onclick="pick(${i})"`:''} title="${s?esc(s.p.name)+' · '+effOvr(s.p,r)+(fit(s.p,r)<1?' ('+pct(fit(s.p,r))+' de '+s.p.ovr+')':'')+' · '+fmt(s.price):POSN[r]}">
     <div class="pc ${s?'t-'+tier(effOvr(s.p,r)):''}">${s?effOvr(s.p,r):POSS[r]}</div>
     <div class="nm">${s?esc(lastName(s.p.name)):r==='SA'?'Seg. atac.':POSN[r]}</div><div class="pr">${s?fmt(s.price):'vago'}</div></div>`}).join('')}</div>`).join('')}</div>`}

function pick(i){
  const pt=G.parts[0],R_=roles(),A=sel;
  if(A===null){if(pt.sl[i]>=0)sel=i;return touch()}
  if(A===i){sel=null;return touch()}
  const a=pt.squad[pt.sl[A]],b=pt.squad[pt.sl[i]];
  if(!canFill(a.p,R_[i])||(b&&!canFill(b.p,R_[A]))){say('Esse jogador não pode atuar nessa posição.');sfx.err();sel=null;return touch()}
  [pt.sl[A],pt.sl[i]]=[pt.sl[i],pt.sl[A]];sel=null;save();touch()}

/* Ações do usuário */
function say(t,kind){if(innerHeight<=520)toast(t,'bad');msgTxt=t;msgKind=kind||'bad';msgUntil=Date.now()+2800;paintMsg();setTimeout(paintMsg,2900)}
function paintMsg(){
  const el=$('#msg');if(!el||!G||!G.cur)return;let t=msgTxt,k=msgKind;
  if(Date.now()>msgUntil){const b=userBlock();t=(b==='phase'||!b)?'':b==='lead'?'Você lidera este leilão. Aguarde os rivais.':b;k=b==='lead'?'ok':'warn'}
  el.textContent=t;el.className='hint '+k}
function ub(n){if(!G||G.phase!=='bid')return;const c=G.cur,base=c.bid?c.bid.amt:nextMin()-G.rules.inc,e=bid('u',base+n*G.rules.inc);if(e){say(e);sfx.err()}else $('#amt').value=''}
function ubc(){if(!G||G.phase!=='bid')return;const v=parseFloat($('#amt').value.replace(',','.')),e=bid('u',v);if(e){say(e);sfx.err()}else $('#amt').value=''}
function pass(){
  const c=G&&G.cur;if(!c||G.phase!=='bid'||c.passed.includes('u'))return;
  if(c.bid&&c.bid.leader==='u')return say('Você lidera este leilão, não pode passar.');
  c.passed.push('u');log('pass','Você desistiu',  'u');EV.push({k:'pass',id:'u'});touch();save()}
function setSpeed(k){P.rules.pace=k;savePrefs();if(G){G.rules.pace=k;if(G.phase==='bid')arm()}touch()}
function togSound(){P.sound=!P.sound;savePrefs();touch();if(P.sound)sfx.bid()}
function setPause(v){if(!G||G.done)return;G.paused=v;const e=$('#pause');if(e){e.hidden=!v;$('#pausetxt').textContent='O cronômetro está parado.'}save(true)}
function toMenu(){if(G&&!G.done)save(true);go('menu')}

/* Atualização da arena: eventos → sons/animações; HTML só quando algo mudou */
function upd(){
  if(scr!=='arena'||!G||!G.cur||!R.stage){EV.length=0;return}
  while(EV.length){const e=EV.shift();
    if(e.k==='bid'){e.id==='u'?sfx.bid():sfx.rival();popPrice=true}
    else if(e.k==='pass'){if(e.id!=='u')sfx.pass()}
    else if(e.k==='sold'){sfx.sold();if(e.who==='u')confetti()}
    else if(e.k==='unsold')sfx.unsold()
    else if(e.k==='next')sel=null
    else if(e.k==='final')toast('Rodada final! Só jogadores das posições que ainda faltam.','warn')
    else if(e.k==='done'){go('final');return}}
  const na=nextActor();if(na!==R.na){R.na=na;dirty=true}
  if(dirty){dirty=false;paint()}
  clock()}
function paint(){
  const c=G.cur;
  if(R.idx!==G.idx){R.idx=G.idx;R.stage.innerHTML=stageHTML(c.p);R.stage.className='card stage t-'+tier(c.p.ovr);void R.stage.offsetWidth;if(P.motion)R.stage.classList.add('enter');msgUntil=0}
  $('#prog').textContent=G.fin?`Rodada final ${G.idx-G.finStart+1}/${G.queue.length-G.finStart}`:`Jogador ${G.idx+1}/${G.queue.length}`;
  $('#bsnd').textContent=P.sound?'🔊':'🔇';$('#bal').textContent='💰 '+fmt(rem(G.parts[0]));
  R.body.innerHTML=liveHTML();R.sale.innerHTML=saleHTML();R.side.innerHTML=sideHTML();
  const sold=G.phase==='sold';$('#bidpane').hidden=sold;$('#nextpane').hidden=!sold;
  $('#phase').textContent=sold?'Leilão encerrado':'Tempo restante';
  const blk=userBlock(),inc=G.rules.inc,base=c.bid?c.bid.amt:nextMin()-inc,mx=maxAff(G.parts[0]);
  [[1,'q1','Lance mínimo','1'],[5,'q5','+5 incrementos','2'],[10,'q10','+10 incrementos','3']].forEach(([n,id,lab,key])=>{
    const amt=+(base+n*inc).toFixed(4),el=$('#'+id);
    el.innerHTML=`<b>${fmt(amt)}</b><small>${lab} <kbd class="k">${key}</kbd></small>`;el.disabled=!!blk||amt>mx+1e-9});
  $('#amt').disabled=!!blk;$('#bgo').disabled=!!blk;$('#bpass').disabled=!!blk;
  if(popPrice&&P.motion){const pe=$('#price');if(pe)pe.classList.add('pop')}popPrice=false;
  paintMsg()}
function clock(){
  const c=G.cur;
  if(G.phase==='bid'){
    const s=Math.max(0,c.t),cls=s<=3?'crit':s<=6?'warn':'';
    // só mexe no DOM quando o valor mostrado muda (o loop roda ~25x por segundo)
    const txt=s.toFixed(1)+'s';
    if(R.lastClock!==txt){R.lastClock=txt;R.clock.textContent=txt;R.clock.className='clock '+cls;R.tbar.className='tbar '+cls;
      R.tfill.style.width=Math.min(100,s/G.rules.dur*100)+'%'}
    const w=Math.ceil(s);if(w!==lastSec){lastSec=w;if(w<=3&&w>0&&!G.paused)sfx.tick()}}
  else if(G.phase==='sold'){R.clock.textContent='—';R.clock.className='clock';R.tfill.style.width='0%';R.nfill.style.width=Math.max(0,c.pause/3.4*100)+'%'}}

/* ----- Resultado final ----- */
function vFinal(){
  const r=G.parts.map(pt=>({pt,...score(pt)})).sort((a,b)=>b.sc-a.sc),me=r.findIndex(x=>x.pt.id==='u')+1;
  const medal=['🥇','🥈','🥉'],ord=r.length>=3?[1,0,2]:r.length===2?[1,0]:[0];
  return`<div class="topbar"><div class="brand">${BALL}<span>Football Auction</span></div>${languagePicker()}<span class="grow"></span><button class="btn sm" onclick="go('menu')">Menu</button></div>
  <div class="headline"><div class="caps">Resultado final · ${G.rules.form}</div><h2>${me===1?'🏆 Você venceu!':'Você ficou em '+me+'º lugar'}</h2><div class="mu xs" style="margin-top:6px">Semente <b>${G.seed}</b> · digite-a em Nova partida → Avançado para repetir esta fila e estes adversários</div></div>
  <div class="podium">${ord.map(i=>{const x=r[i];return`<div class="pod p${i+1}${x.pt.id==='u'?' me':''}" style="--pc:${x.pt.col}"><div class="medal">${medal[i]}</div><div class="crest">${x.pt.crest}</div><b>${esc(x.pt.name)}</b><div class="sc">${x.sc.toFixed(1)}</div></div>`}).join('')}</div>
  <div class="row" style="margin-bottom:16px"><button class="btn pri" style="flex:1" onclick="replay()">🔁 Jogar de novo</button><button class="btn" style="flex:1" onclick="go('setup')">Nova partida</button></div>
  <div class="resgrid">`+r.map((x,i)=>{
   const e=Object.entries(x.sec).sort((a,b)=>b[1]-a[1]),pt=x.pt;
   const buys=pt.squad.map(s=>({s,d:s.price/s.p.ref})).sort((a,b)=>a.d-b.d),best=buys[0],worst=buys[buys.length-1];
   return`<div class="card res" style="--pc:${pt.col}"><h2><span class="crest" style="width:34px;height:34px;font-size:17px">${pt.crest}</span>${i+1}º ${esc(pt.name)}${pt.id==='u'?' <span class="chip ok">você</span>':`<span class="chip">${pt.pers}</span>`}<span class="sc">${x.sc.toFixed(1)}</span></h2>
   <div class="mu sm">Gasto ${fmt(pt.spent)} de ${fmt(pt.budget)} · saldo ${fmt(rem(pt))} · ${pt.squad.length} jogadores</div>
   <div style="margin:12px 0">${POS.map(k=>`<div class="sec"><span class="mu">${SECN[k]}</span><div class="bar"><i style="width:${x.sec[k]}%"></i></div><b>${x.sec[k].toFixed(0)}</b></div>`).join('')}</div>
   <div><span class="tag">Média ${x.avg.toFixed(1)}</span><span class="tag">Equilíbrio ${x.bal.toFixed(0)}</span><span class="tag">Custo-benefício ${x.cb.toFixed(0)}/120</span></div>
   ${best?`<div class="buys"><span>👍 <b>Melhor compra:</b> ${esc(best.s.p.name)} por ${fmt(best.s.price)} <span class="mu">(ref. ${fmt(best.s.p.ref)})</span></span><span>💸 <b>Mais caro p/ o valor:</b> ${esc(worst.s.p.name)} por ${fmt(worst.s.price)} <span class="mu">(ref. ${fmt(worst.s.p.ref)})</span></span></div>`:''}
   <p class="mu sm" style="margin-bottom:12px">Setor mais forte: ${SECN[e[0][0]]} (${e[0][1].toFixed(0)}); mais fraco: ${SECN[e[3][0]]} (${e[3][1].toFixed(0)}). ${rem(pt)>pt.budget*.15?'Saldo preservado: não há punição automática por economizar.':'Boa utilização do orçamento.'} Nota = 78% qualidade + 12% equilíbrio + 10% custo-benefício.</p>${pitch(pt,false)}</div>`}).join('')+`</div>`}
function replay(){const c=Object.assign({},G.rules,{seed:null});ask('Jogar de novo?','Uma nova partida começa com as mesmas regras e uma fila de jogadores diferente.','Jogar',()=>begin(c))}

