'use strict';
/* Carrega os arquivos do jogo (na ordem do index.html) num contexto isolado do Node, com DOM de mentira.
   Cada chamada a load() devolve um jogo "zerado" (catálogo, preferências e localStorage novos). */
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.join(__dirname,'..');

function scriptList(){
  const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  return[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
}
const ENGINE_EXPORTS=`CAT,EV,P,FORM,ISO,PERS,PACES,DIFFS,MAX_BOTS,RULES_SCHEMA,newGame,next,step,bid,close,userBlock,maxAff,nextMin,startP,roles,fit,canFill,freeSlot,score,effOvr,full,left,rem,
 buildQueue,buildCatalog,normalizeRules,defaultRules,legacyRules,loadPrefs,makeRng,makeStreams,hash32,shuffle,slug,tier,fl,
 packGame,unpackGame,migrateV1,flushSave,save,readSave,clearSave,saveMeta,SK,PK,HK,SAVE_V,fmt`;
const UI_EXPORTS=`vMenu,vHow,vHist,vSettings,vSetup,vArena,vFinal,stageHTML,liveHTML,sideHTML,saleHTML,begin,upd,render,go,loadGame,startGame,setR,setRq,setP,wipe,pass,mountArena,paint,ub,ubc,pick,setPause,setSpeed,togSound,toMenu,say,replay,clearHist,ask,closeM,toast,pitch,histRow,needList,status,confetti,sfx`;

function load({ui=false,storage=null}={}){
  let files=scriptList();
  if(!ui)files=files.filter(f=>!/js\/(ui|arena|main)\.js$/.test(f));
  const store=new Map(Object.entries(storage||{}));
  const stub=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='length'?0:stub,set:()=>true,apply:()=>stub,construct:()=>stub});
  const ctx={document:stub,window:stub,navigator:stub,performance:{now:()=>0},innerHeight:800,addEventListener(){},
    setInterval:()=>0,setTimeout:()=>0,clearTimeout(){},console,
    localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}};
  vm.createContext(ctx);
  const src="'use strict';\n"+files.map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n;\n')+
   `\n;globalThis.FA={get G(){return G},set G(v){G=v},get scr(){return scr}, ${(ENGINE_EXPORTS+(ui?','+UI_EXPORTS:'')).replace(/\s+/g,'')}};`;
  new vm.Script(src,{filename:'jogo.js'}).runInContext(ctx);
  const F=ctx.FA;F.store=store;return F;
}

/* ----- jogadores de teste (o "usuário") ----- */
const strategies={
  /* só aceita preço até 95% da referência; o resto, passa */
  balanced(F){const u=F.G.parts[0],c=F.G.cur,min=F.nextMin();
    if(F.freeSlot(u,c.p)<0||c.passed.includes('u')||(c.bid&&c.bid.leader==='u'))return;
    if(min<=c.p.ref*.95&&min<=F.maxAff(u))F.bid('u',min);else c.passed.push('u')},
  /* quer estrelas: paga até 1,3x por nota >= 85 e gasta o que puder */
  greedy(F){const u=F.G.parts[0],c=F.G.cur,min=F.nextMin();
    if(F.freeSlot(u,c.p)<0||c.passed.includes('u')||(c.bid&&c.bid.leader==='u'))return;
    const lim=c.p.ovr>=85?c.p.ref*1.3:c.p.ref*.9;
    if(min<=lim&&min<=F.maxAff(u))F.bid('u',min);else c.passed.push('u')}
};
/* Joga até o fim (ou até `until(G)`), em passos fixos de 50 ms, como o loop da tela. */
function play(F,strat=strategies.balanced,until=null){
  let guard=0;
  while(!F.G.done&&guard++<4e6){
    if(until&&until(F.G))break;
    if(F.G.phase==='bid'&&F.userBlock()==='')strat(F);
    F.step(50);F.EV.length=0}
  if(guard>=4e6)throw new Error('partida não terminou (loop)');
  return guard}
function start(F,rules){F.G=F.newGame(rules);F.next();return F.G}
/* Assinatura do resultado: quem comprou quem e por quanto. Igual ⇔ mesma partida. */
const signature=F=>JSON.stringify(F.G.parts.map(p=>[p.name,p.pers||null,p.spent,p.squad.map(s=>[s.p.id,s.price]),p.sl]))+'#'+F.G.idx+'#'+F.G.queue.length;
module.exports={load,play,start,strategies,signature,ROOT,scriptList};
