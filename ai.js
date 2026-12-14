'use strict';
/* ============================================================
   IA DOS ADVERSÁRIOS — perfis de dificuldade (DP), personalidades e decisões de lance.
   Os bots jogam com as mesmas regras do usuário (mesmo saldo, mesmas vagas) e sorteiam tudo pelo
   fluxo G.rng.ai, então a mesma semente + as mesmas jogadas dão a mesma partida.
   ============================================================ */
const rand=()=>G.rng.ai();

/* Perfis de dificuldade: mudam o COMPORTAMENTO dos bots, não só quanto pagam.
   noise  erro de avaliação sorteado a cada leilão     hes    hesitação antes de agir
   aband  desistência aleatória                        plan   peso do planejamento (escassez, setor fraco, vagas)
   react  velocidade de reação (menor = mais rápido)   pay    disposição geral de pagar
   spend  pressão para gastar saldo que sobra          deny   sabotagem quando VOCÊ lidera um jogador de que precisa
   fold   chance de desistir ao levar um lance alto    stretch teto extra para contra-atacar lance alto
   snipe  chance de esperar o fim do cronômetro para dar o lance
   cap/capU  teto de preço em múltiplos da referência (normal / quando a vaga é urgente): disciplina de valor
   star   superestima jogadores de nota alta (cada ponto acima de 80 soma esse percentual ao valor): erro típico de bot fraco */
const DP={
 facil:{noise:.26,hes:.20,aband:.06,plan:.45,react:1.3,pay:1.12,spend:0,deny:0,fold:.45,stretch:1,snipe:0,cap:9,capU:9,star:.04},
 normal:{noise:.09,hes:.17,aband:.065,plan:1,react:1,pay:1,spend:.12,deny:0,fold:0,stretch:1.04,snipe:.08,cap:1.15,capU:1.28,star:0},
 dificil:{noise:.03,hes:.06,aband:.015,plan:1.25,react:.75,pay:1,spend:.25,deny:.07,fold:0,stretch:1.10,snipe:.4,cap:.88,capU:1.0,star:0}};

/* ---------- IA (regras + personalidade + dificuldade; sem trapacear) ---------- */
/* Os bots NÃO agem na hora: cada um recebe um tempo de reação (c.q) que só começa
   a contar depois do último lance. Só UM bot age por vez, então dá para acompanhar. */
const dp=()=>DP[G.rules.diff]||DP.normal;
function reactDelay(a,first){
  const d=dp(),c=G.cur;
  const base=1100*PACES[G.rules.pace][1]*d.react*({'Agressivo':.75,'Econômico':1.15,'Sabotador':.85}[a.pers]||1);
  let ms=base*(.7+rand()*.7)*(first?1.3:1);
  // Sniper (e, às vezes, bots difíceis): esperam o cronômetro chegar perto do fim. O lance recarrega o tempo, então você ainda reage.
  if(c&&G.phase==='bid'&&c.t>3&&(a.pers==='Sniper'||rand()<d.snipe))ms=Math.max(ms,(c.t-2.2-rand()*.5)*1000);
  return ms}
function arm(first){const c=G.cur;c.q={};elig().filter(a=>a.ai).forEach(a=>c.q[a.id]=reactDelay(a,first))}
function nextActor(){const c=G.cur;if(!c||G.phase!=='bid'||!c.q)return null;let b=null;for(const id in c.q)if(b===null||c.q[id]<c.q[b])b=id;return b}

/* Planejamento dinâmico do elenco: cada vaga recebe uma prioridade conforme
   qualidade atual, força do setor, vagas abertas e oferta restante no mercado. */
function aiSectorForRole(role){return Object.keys(SECT).find(k=>SECT[k].includes(role))||'MID'}
function aiSectorStats(a,sector){
  const R_=roles(),indexes=R_.map((r,i)=>SECT[sector].includes(r)?i:-1).filter(i=>i>=0);
  const grades=indexes.map(i=>{const s=a.squad[a.sl[i]];return s?effOvr(s.p,R_[i]):42});
  const filled=indexes.filter(i=>a.sl[i]>=0).length;
  return{indexes,grades,filled,total:indexes.length,open:indexes.length-filled,
    avg:grades.length?grades.reduce((x,y)=>x+y,0)/grades.length:42};
}
function aiSectorBudget(a,sector){
  const R_=roles(),counts={GK:0,DEF:0,MID:0,ATT:0},spent={GK:0,DEF:0,MID:0,ATT:0},open={GK:0,DEF:0,MID:0,ATT:0};
  R_.forEach((role,i)=>{const sec=aiSectorForRole(role);counts[sec]++;if(a.sl[i]<0)open[sec]++;else{const bought=a.squad[a.sl[i]];if(bought)spent[sec]+=bought.price}});
  const weights={GK:.92,DEF:1.02,MID:1.04,ATT:1.02};
  const totalWeight=Object.keys(counts).reduce((v,k)=>v+counts[k]*weights[k],0)||11;
  const allocation=a.budget*(counts[sector]*weights[sector]/totalWeight);
  const sectorLeft=Math.max(0,allocation-spent[sector]);
  // Dinheiro reservado para setores que ainda têm vagas não pode ser consumido livremente.
  const reservedOthers=Object.keys(counts).filter(k=>k!==sector&&open[k]>0)
    .reduce((v,k)=>v+Math.max(0,a.budget*(counts[k]*weights[k]/totalWeight)-spent[k]),0);
  const flexible=Math.max(0,rem(a)-reservedOthers);
  return{allocation,spent:spent[sector],remaining:sectorLeft,cap:Math.min(rem(a),sectorLeft+flexible),open:open[sector]};
}
/* Oferta restante por função (jogadores que ainda vão aparecer + reserva da rodada final: os bots sabem que ela existe).
   Fica em cache por leilão, porque a base pode ter centenas de jogadores. */
let SUP=null;
function supplyOf(role){
  const key=G.idx+'|'+(G.fin?1:0);
  if(!SUP||SUP.g!==G||SUP.key!==key)SUP={g:G,key,m:{},pool:G.queue.slice(Math.max(0,G.idx+1)).concat(G.fin?[]:G.reserve)};
  if(SUP.m[role]===undefined)SUP.m[role]=SUP.pool.filter(p=>fit(p,role)>0).length;
  return SUP.m[role]}
function aiScarcity(a,role){
  const R_=roles(),supply=supplyOf(role);
  const demand=G.parts.reduce((n,team)=>n+R_.filter((r,i)=>r===role&&team.sl[i]<0).length,0);
  if(!demand)return 0;
  return cl((demand*1.6-supply)/(demand*1.6),0,1);
}
function aiPlanning(a,p){
  const R_=roles(),d=dp();let best=null;
  R_.forEach((role,i)=>{
    if(a.sl[i]>=0)return;
    const compatibility=fit(p,role);if(compatibility<=0)return;
    const sector=aiSectorForRole(role),stats=aiSectorStats(a,sector),budget=aiSectorBudget(a,sector);
    const grade=stats.grades[stats.indexes.indexOf(i)]??42;
    const qualityGap=cl((78-grade)/36,0,1);
    const sectorWeakness=cl((76-stats.avg)/42,0,1);
    const vacancy=stats.open/Math.max(1,stats.total);
    const scarcity=aiScarcity(a,role);
    // d.plan: bots fáceis quase não enxergam escassez/lacunas; bots difíceis dão mais peso a elas.
    const priority=(1+(qualityGap*.22+sectorWeakness*.16+vacancy*.14+scarcity*.28)*d.plan)*compatibility;
    if(!best||priority>best.priority)best={slot:i,role,sector,compatibility,priority,qualityGap,sectorWeakness,vacancy,scarcity,budget};
  });
  return best;
}
/* O quanto o jogador (você) precisa/pode aproveitar este jogador: 0 a 1. Usado pelos bots que sabotam. */
function userWants(p){
  const u=G.parts[0];if(!u||full(u))return 0;
  const fs=freeSlot(u,p);if(fs<0)return 0;
  const gain=cl((effOvr(p,roles()[fs])-74)/14,0,1),money=cl(maxAff(u)/Math.max(1,p.ref),0,1.5)/1.5;
  return gain*.65+money*.35}
function maxPay(a,p){
  const d=dp(),c=G.cur;
  // Erro de avaliação: cada bot "enxerga" o valor do jogador com um desvio sorteado (grande no Fácil, quase nulo no Difícil).
  const base=a.pers==='Imprevisível'?.68+rand()*.68:.94+rand()*.12;
  const bias=c.bias[a.id]||(c.bias[a.id]=base*(1+(rand()*2-1)*d.noise));
  const plan=aiPlanning(a,p),fitNow=plan?plan.compatibility:0;
  if(!plan||fitNow<=0)return 0;
  const personality={'Econômico':.76,'Agressivo':1.24,'Tático':1.06,'Equilibrado':.94,'Imprevisível':.98,'Sabotador':.96,'Sniper':1.0}[a.pers]||.96;
  const need=plan.priority;
  const avgBudget=rem(a)/Math.max(1,left(a));
  const strategicCap=avgBudget*({facil:4.6,normal:2.85,dificil:3.35}[G.rules.diff]||2.85);
  const positionalFit=cl(fitNow,.65,1);
  const qualityFactor=cl(.72+(p.ovr-72)/90,.72,1.12);
  // Saldo sobrando em relação ao preço do jogador: bots espertos gastam em vez de deixar dinheiro parado (e apertam quando está curto).
  const press=1+cl((avgBudget/Math.max(1,p.ref)-1)*d.spend,-.10,.18);
  // Sabotagem: quando VOCÊ lidera um jogador de que precisa, bots difíceis (pouco) e o Sabotador (muito) sobem o teto.
  const sab=(d.deny+(a.pers==='Sabotador'?.14:0))*(c.bid&&c.bid.leader==='u'?userWants(p):0);
  // O setor tem uma verba-alvo; uma parcela flexível só é liberada quando
  // os demais setores já possuem reserva suficiente para suas vagas abertas.
  const sectorCap=d.plan<.6?rem(a):plan.budget.cap;   // bots fáceis ignoram a verba por setor: gastam cedo e sobram só jogadores fracos no fim
  const star=1+Math.max(0,p.ovr-80)*d.star;
  const urgent=plan.scarcity>.55||plan.qualityGap>.7;
  // Teto de valor: bots difíceis não pagam muito acima da referência (salvo vaga urgente ou sabotagem); bots fáceis não têm teto.
  const ceiling=p.ref*(urgent?d.capU:d.cap)*(1+sab);
  const willingness=p.ref*personality*d.pay*need*bias*positionalFit*qualityFactor*press*star*(1+sab);
  return Math.max(0,Math.min(willingness,ceiling,strategicCap,sectorCap,maxAff(a)));
}
function aiPass(a){const c=G.cur;c.passed.push(a.id);log('pass',a.name+' desistiu',a.id);EV.push({k:'pass',id:a.id});touch()}
/* A IA decide com base em necessidade, qualidade, saldo, personalidade e dificuldade (ver DP). */
function aiAct(a){
  if(!a)return;
  const c=G.cur,inc=G.rules.inc,d=dp(),diff=G.rules.diff||'normal';delete c.q[a.id];
  if(full(a)||c.passed.includes(a.id)||(c.bid&&c.bid.leader===a.id))return;
  const plan=aiPlanning(a,c.p),min=nextMin();let lim=maxPay(a,c.p);
  if(!plan||maxAff(a)<min-1e-9)return aiPass(a);
  const urgency=plan.scarcity>.55||plan.qualityGap>.7;
  // Lance alto seu (3+ incrementos acima do mínimo): bots fracos se assustam; bots fortes contra-atacam com um teto extra.
  if(c.bid&&c.bid.leader==='u'&&(c.bid.jump||0)>=3){
    if(!urgency&&rand()<d.fold)return aiPass(a);
    if(d.stretch>1&&plan.priority>=1.1)lim=Math.min(lim*d.stretch,plan.budget.cap,maxAff(a))}
  if(min>lim+1e-9)return aiPass(a);
  const personaHesitation={'Econômico':.12,'Agressivo':-.05,'Tático':.02,'Equilibrado':0,'Imprevisível':.08,'Sabotador':-.04,'Sniper':0}[a.pers]||0;
  if(rand()<cl(d.hes+personaHesitation,0,.55)){c.q[a.id]=reactDelay(a)*1.12;return}
  const userLeads=!!(c.bid&&c.bid.leader==='u');
  if(a.pers==='Econômico'&&min>c.p.ref*.82&&!urgency)return aiPass(a);
  if(rand()<d.aband&&!urgency&&plan.priority<1.12&&!(a.pers==='Sabotador'&&userLeads))return aiPass(a);
  let steps=1;
  const style=a.pers;
  if(style==='Agressivo'&&min+inc*2<=lim+1e-9)steps=3;
  else if(style==='Tático'&&urgency&&min+inc*2<=lim+1e-9)steps=3;
  else if(style==='Econômico')steps=1;
  else if(style==='Imprevisível'&&rand()<.38&&min+inc*2<=lim+1e-9)steps=3;
  else if(style==='Sabotador'&&userLeads&&min+inc<=lim+1e-9)steps=2;        // encarece o que você está levando
  else if(diff==='dificil'&&urgency&&min+inc<=lim+1e-9)steps=2;
  else if(diff!=='facil'&&rand()<.18&&min+inc<=lim+1e-9)steps=2;
  // O lance sempre cai na grade de incrementos, sem ultrapassar o limite (antes o arredondamento podia estourar
  // o teto/saldo e a IA desistia mesmo podendo cobrir o lance mínimo).
  const top=Math.min(lim,min+(steps-1)*inc),k=Math.max(0,Math.floor((top-min+1e-9)/inc)),amt=+(min+k*inc).toFixed(4);
  if(bid(a.id,amt))aiPass(a)}
