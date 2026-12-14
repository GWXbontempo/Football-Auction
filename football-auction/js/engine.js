'use strict';
/* ============================================================
   MOTOR DO LEILÃO — regras e estado da partida. Não toca no DOM: fala com a tela só por
   EV (fila de eventos: sons, avisos, fim de jogo) e pela flag `dirty` (a tela precisa redesenhar).
   Tudo que é aleatório vem de G.rng (com semente); tudo que é regra vem de G.rules.
   ============================================================ */

/* ---------- ESTADO ---------- */
let G=null,dirty=true;
const EV=[];                       // eventos do motor → interface (sons, animações, avisos)
const part=id=>G.parts.find(x=>x.id===id);
const touch=()=>{dirty=true};
const left=pt=>pt.sl.filter(x=>x<0).length,full=pt=>left(pt)<=0,rem=pt=>pt.budget-pt.spent;

/* Cria uma partida nova a partir das regras (sem tocar na tela). Mesmas regras + mesma semente = mesma fila e mesmos bots. */
function newGame(input){
  const rules=normalizeRules(input),seed=rules.seed!=null?rules.seed:randomSeed(),rng=makeStreams(seed);
  const {main,reserve}=buildQueue(CAT.list,rules,rng.queue);
  const slots=FORM[rules.form].flat().length,cols=AICOL.filter(x=>x!==rules.color);
  const mk=(id,name,ai,crest,col,pers)=>({id,name,ai,crest,col,pers,budget:rules.budget,spent:0,squad:[],sl:Array(slots).fill(-1)});
  const parts=[mk('u',rules.name,0,rules.crest,rules.color)];
  const names=shuffle(AIS,rng.queue);
  const chosen=(rules.personalities||[]).slice(0,rules.bots);
  const per=chosen.concat(shuffle(PERS.filter(x=>!chosen.includes(x)),rng.queue));
  for(let i=0;i<rules.bots;i++)parts.push(mk('a'+i,names[i][0],1,names[i][1],cols[i%cols.length],per[i]));
  return{v:SAVE_V,rules,seed,rng,parts,queue:main,reserve,fin:false,finStart:0,idx:-1,hist:[],phase:'idle',cur:null,done:false,paused:false}}

/* ---------- PREÇOS E SALDO ---------- */
/* Preço inicial = regra startFrac (25%) da referência, arredondado para cima ao incremento.
   Aceita o número da referência ou o jogador. */
const startP=x=>{
  const inc=Math.max(0.5,Number(G.rules.inc)||1),r=typeof x==='number'?x:Number(x&&x.ref),ref=Math.max(inc,r||inc);
  return Math.max(inc,Math.ceil((ref*G.rules.startFrac-1e-9)/inc)*inc)};
/* Menor preço inicial ainda disponível, por função da formação, entre os jogadores que podem aparecer daqui para frente
   (resto da fila + reserva da rodada final + não vendidos até agora). Em cache: só recalcula quando o leilão avança. */
let FM=null;
function futureMins(){
  const key=G.idx+'|'+(G.fin?1:0)+'|'+G.parts.reduce((n,pt)=>n+pt.squad.length,0)+'|'+G.rules.form+'|'+G.rules.inc;
  if(FM&&FM.g===G&&FM.key===key)return FM.v;
  const owned=new Set();G.parts.forEach(pt=>pt.squad.forEach(s=>owned.add(s.p.id)));
  let pool=G.queue.slice(G.idx+1);
  if(!G.fin)pool=pool.concat(G.reserve||[],G.queue.slice(0,Math.max(0,G.idx)));
  pool=pool.filter(p=>!owned.has(p.id));
  const v={};
  new Set(roles()).forEach(r=>{let m=Infinity;for(const p of pool){if(fit(p,r)>0){const s=startP(p.ref);if(s<m)m=s}}v[r]=m});
  FM={g:G,key,v};return v}
/* Maior lance possível: o saldo menos o MENOR PREÇO INICIAL REAL que ainda será preciso pagar em cada outra vaga aberta.
   A vaga que o jogador em leilão ocuparia não entra na reserva. Função sem oferta futura não reserva nada. */
const maxAff=pt=>{
  const inc=Math.max(0.5,Number(G.rules.inc)||1),saldo=Math.max(0,rem(pt));
  if(full(pt)||left(pt)<=0)return 0;
  const fm=futureMins(),R_=roles(),open=[];
  R_.forEach((r,i)=>{if(pt.sl[i]<0)open.push({i,c:isFinite(fm[r])?fm[r]:0})});
  let reserva=open.reduce((s,o)=>s+o.c,0);
  const fs=(G.cur&&G.phase==='bid')?freeSlot(pt,G.cur.p):-1,sk=fs>=0?open.find(o=>o.i===fs):null;
  reserva-=sk?sk.c:Math.max(0,...open.map(o=>o.c));
  const disponivel=saldo-Math.max(0,reserva);
  return Math.max(0,Math.floor((disponivel+1e-9)/inc)*inc);
};
const nextMin=()=>G.cur.bid?G.cur.bid.amt+G.rules.inc:startP(G.cur.p.ref);
const roles=()=>FORM[G.rules.form].flat();
/* Melhor vaga livre para o jogador: a de maior encaixe (posição principal > secundária > híbrida). */
function freeSlot(pt,p){const R_=roles();let b=-1,bf=0;R_.forEach((r,k)=>{if(pt.sl[k]>=0)return;const f=fit(p,r);if(f>bf){bf=f;b=k}});return b}

function log(k,t,pid){G.hist.unshift({k,t,p:pid||null});G.hist.length=Math.min(G.hist.length,60)}

/* Dá um lance. Retorna '' se aceito, ou o motivo da recusa. */
function bid(id,amt){
  const c=G.cur,pt=part(id),inc=G.rules.inc;
  if(G.phase!=='bid')return'O leilão não está recebendo lances.';
  if(full(pt))return'Elenco completo.';
  if(freeSlot(pt,c.p)<0)return'Sem vaga livre para '+POSN[c.p.pos]+' na formação.';
  if(c.passed.includes(id))return'Você já desistiu deste jogador.';
  if(c.bid&&c.bid.leader===id)return'Você já lidera este leilão.';
  if(!isFinite(amt))return'Digite um valor válido.';
  amt=+(Math.round(amt/inc)*inc).toFixed(4);
  if(!(amt>=nextMin()-1e-9))return'Lance mínimo: '+fmt(nextMin());
  if(amt>maxAff(pt)+1e-9)return'Saldo insuficiente (máx. '+fmt(maxAff(pt))+', reservando as vagas restantes).';
  const jump=Math.max(0,Math.round((amt-nextMin())/inc));   // incrementos acima do mínimo (lance alto = salto grande)
  c.bid={amt,leader:id,jump};c.nb=(c.nb||0)+1;
  c.t=Math.max(c.t,Math.min(G.rules.dur,6));
  log('bid',pt.name+' deu lance de '+fmt(amt),id);
  EV.push({k:'bid',id,amt});
  arm();touch();save();return''}

/* Fecha o leilão: o líder paga e leva o jogador (ou ninguém leva). */
function close(){
  const c=G.cur;
  if(c.bid&&freeSlot(part(c.bid.leader),c.p)<0){log('info','Sem vaga para '+c.p.name+'; lance cancelado');c.bid=null}
  if(c.bid){const pt=part(c.bid.leader),fs=freeSlot(pt,c.p);
    pt.squad.push({p:c.p,price:c.bid.amt});pt.sl[fs]=pt.squad.length-1;pt.spent+=c.bid.amt;
    log('sold',c.p.name+' vendido a '+pt.name+' por '+fmt(c.bid.amt),pt.id);
    c.res=pt.name+' contrata por '+fmt(c.bid.amt);c.sale={who:pt.id,price:c.bid.amt};
    EV.push({k:'sold',who:pt.id,price:c.bid.amt})}
  else{log('unsold',c.p.name+' não vendido');c.res='Não vendido';c.sale=null;EV.push({k:'unsold'})}
  G.phase='sold';c.pause=3.4;c.q={};touch();save()}


/* ---------- FLUXO: próximo jogador, rodada final, fim ---------- */
function next(){
  if(!G||G.done||G.phase!=='sold'&&G.idx>=0&&G.phase!=='idle')return;
  G.idx++;EV.push({k:'next'});
  for(;;){
    if(G.parts.every(full))return finish();
    if(G.idx>=G.queue.length&&(G.fin||!startFinal()))return finish();
    // Na rodada final, pula quem já não serve a nenhuma vaga aberta (o elenco de alguém pode ter fechado nesse meio-tempo).
    const p=G.queue[G.idx];
    if(G.fin&&!G.parts.some(pt=>!full(pt)&&freeSlot(pt,p)>=0)){G.idx++;continue}
    break}
  G.cur={p:G.queue[G.idx],bid:null,t:G.rules.dur,passed:[],bias:{},q:{},nb:0,sale:null};
  G.phase='bid';arm(true);touch();save()}

/* Rodada final: acabou a fila e ainda há vagas abertas. Voltam ao leilão os jogadores não vendidos e os que ficaram de
   fora da fila principal, mas SÓ os que servem a alguma vaga ainda aberta de algum time. (Regra finalRound.) */
function startFinal(){
  if(!G.rules.finalRound)return false;
  const sold=new Set();G.parts.forEach(pt=>pt.squad.forEach(s=>sold.add(s.p.id)));
  const seen=new Set(),pool=[];
  [...G.queue,...G.reserve].forEach(p=>{if(!sold.has(p.id)&&!seen.has(p.id)){seen.add(p.id);pool.push(p)}});
  const useful=pool.filter(p=>G.parts.some(pt=>!full(pt)&&freeSlot(pt,p)>=0));
  if(!useful.length)return false;
  const R_=roles(),faltam=new Set();
  G.parts.forEach(pt=>R_.forEach((r,i)=>{if(pt.sl[i]<0)faltam.add(POSN[r])}));
  G.fin=true;G.finStart=G.queue.length;
  G.queue=G.queue.concat(shuffle(useful,G.rng.queue));
  log('info','Rodada final: '+useful.length+' jogadores para '+[...faltam].join(', '));
  EV.push({k:'final',n:useful.length});
  return true}

function finish(){
  G.done=true;G.phase='end';
  const res=G.parts.map(pt=>({n:pt.name,s:score(pt).sc,u:pt.id==='u'})).sort((a,b)=>b.s-a.s);
  addHistory({d:new Date().toLocaleString('pt-BR'),r:res.map(x=>x.n+' '+x.s.toFixed(1)),me:res.findIndex(x=>x.u)+1,f:G.rules.form,s:G.seed});
  flushSave();EV.push({k:'done'})}

/* Quem ainda pode dar lance neste leilão. */
function elig(){const c=G.cur;return G.parts.filter(pt=>!full(pt)&&freeSlot(pt,c.p)>=0&&!c.passed.includes(pt.id)&&(!c.bid||c.bid.leader!==pt.id)&&maxAff(pt)>=nextMin()-1e-9)}

/* Por que o usuário não pode dar lance agora? ('' = pode; 'lead'/'phase' = sem mensagem de erro) */
function userBlock(){
  const c=G.cur,u=G.parts[0];
  if(G.phase!=='bid')return'phase';
  if(c.passed.includes('u'))return'Você desistiu deste jogador.';
  if(full(u))return'Seu elenco está completo.';
  if(freeSlot(u,c.p)<0)return'Você não tem vaga livre para '+POSN[c.p.pos]+'.';
  if(c.bid&&c.bid.leader==='u')return'lead';
  if(maxAff(u)<nextMin()-1e-9)return'Saldo insuficiente para cobrir o lance atual.';
  return''}

/* Avança o jogo em `ms` milissegundos (usado pelo loop da tela e pelos testes; a tela chama com passo fixo). */
function step(ms){
  if(!G||G.done||G.paused||!G.cur)return;
  const c=G.cur,b=userBlock();
  const out=G.phase==='bid'&&b!==''&&b!=='lead'&&b!=='phase';
  const dt=ms*(P.fast&&out?2.2:1);                    // acelera quando você já está fora do leilão
  if(G.phase==='sold'){if(c.pause==null)c.pause=3.4;c.pause-=dt/1000;if(c.pause<=0)next();return}
  if(G.phase!=='bid')return;
  c.t-=dt/1000;
  let rdy=null;
  for(const id in c.q){c.q[id]-=dt;if(c.q[id]<=0&&(rdy===null||c.q[id]<c.q[rdy]))rdy=id}
  if(rdy!==null)aiAct(part(rdy));
  if(G.phase==='bid'){
    if(!elig().length)c.t=c.bid?Math.min(c.t,.8):0;
    if(c.t<=0)close()}}


/* ---------- FILA DO LEILÃO ---------- */
/* Monta a fila do leilão principal e a reserva da rodada final.
   Cada posição recebe: vagas totais da partida + uma reserva de 3 a 4 atletas, mais jogadores extras para variedade.
   Depois, a fila é enxugada em ~12,5% (regra mainCut), tirando primeiro quem sobra: os cortados vão para a reserva
   e só voltam na rodada final, se alguém ainda precisar da posição deles. */
/* `c` são as regras; `r` é o gerador aleatório da fila. */
function buildQueue(pool,c,r){
  const teams=cl((Number(c.bots)||1)+1,2,MAX_BOTS+1),need={};
  roles0(c.form).forEach(pos=>need[pos]=(need[pos]||0)+teams);
  const reserve=Math.max(3,teams);
  const quotas=Object.entries(need).map(([pos,slots])=>[pos,slots+reserve]);
  const extras=Math.max(8,teams*2);
  const target=Math.min(pool.length,quotas.reduce((sum,[,qty])=>sum+qty,0)+extras);
  const sh=shuffle(pool,r),pick=[],used=new Set();
  // Primeiro garante a quantidade mínima de cada posição exigida pela formação.
  for(const [pos,minimum] of quotas){
    const candidates=sh.filter(p=>p.pos===pos&&!used.has(p.id));
    candidates.slice(0,minimum).forEach(p=>{pick.push(p);used.add(p.id)});
  }
  // Em seguida, inclui opções secundárias/híbridas e alternativas para dar variedade ao leilão.
  for(const p of sh){
    if(pick.length>=target)break;
    if(!used.has(p.id)){pick.push(p);used.add(p.id)}
  }
  // Enxugamento: só remove um jogador se, para TODAS as funções que ele pode ocupar, a oferta que sobra
  // ainda cobre a demanda (vagas x times) com folga; a folga vai relaxando (2, 1, 0) até atingir o corte.
  const demand={};FORM[c.form].flat().forEach(rl=>demand[rl]=(demand[rl]||0)+teams);
  const rls=Object.keys(demand),supply=rl=>pick.filter(p=>fit(p,rl)>0).length;
  // Sem rodada final não há para onde mandar os cortados: a fila fica inteira.
  let cut=Math.round(pick.length*(c.finalRound?c.mainCut:0));
  for(const margin of [2,1,0]){
    for(let i=pick.length-1;i>=0&&cut>0;i--){
      const p=pick[i];
      if(rls.filter(rl=>fit(p,rl)>0).every(rl=>supply(rl)-1>=demand[rl]+margin)){pick.splice(i,1);cut--}}}
  const inMain=new Set(pick.map(p=>p.id));
  return{main:shuffle(pick,r),reserve:pool.filter(p=>!inMain.has(p.id))};
}
const roles0=f=>FORM[f].flat().map(r=>r==='AE'?'LE':r==='AD'?'LD':r==='SA'?'ATA':r);

