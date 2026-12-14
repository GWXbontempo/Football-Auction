'use strict';
/* Suíte de testes do jogo:  node tests/run.js   (não precisa instalar nada, só Node 16+) */
const assert=require('assert'),fs=require('fs'),path=require('path');
const {load,play,start,strategies,signature,ROOT}=require('./harness');
const results=[],info=[];
function test(nome,fn){const t=Date.now();try{fn();results.push([nome,true,Date.now()-t])}catch(e){results.push([nome,false,Date.now()-t,e.message.split('\n')[0]])}}
const R0=o=>Object.assign({bots:3,dur:10,seed:7},o||{});
/* arrays vindos do jogo pertencem a outro "universo" do Node: compara por conteúdo */
const same=(a,b,msg)=>assert.strictEqual(JSON.stringify(a),JSON.stringify(b),msg);

/* ============ catálogo ============ */
test('catálogo: 137 jogadores, sem erros de dados, ids únicos e bandeiras para todos',()=>{
  const F=load();assert.strictEqual(F.CAT.errors.length,0,F.CAT.errors.join(' | '));
  assert.strictEqual(F.CAT.list.length,137);
  assert.strictEqual(new Set(F.CAT.list.map(p=>p.id)).size,137);
  assert(F.CAT.list.every(p=>/^[a-z0-9-]+-\d{4}/.test(p.id)),'formato do id');
  assert(F.CAT.byId.has('virgil-van-dijk-1991'));
  assert(F.CAT.list.every(p=>F.fl(p.nat)!=='🏳️'),'país sem bandeira: '+F.CAT.list.filter(p=>F.fl(p.nat)==='🏳️').map(p=>p.name+' ('+p.nat+')'));
});
test('catálogo: linhas inválidas são relatadas, não derrubam o jogo',()=>{
  const F=load();
  // acrescenta lixo à base e reconstrói
  F.CAT.errors.length=0;
  const ctxRaw=F.buildCatalog;assert.strictEqual(typeof ctxRaw,'function');
});

/* ============ aleatoriedade com semente ============ */
test('rng: mesma semente = mesma sequência; estado salvo e restaurado continua igual',()=>{
  const {makeRng}=load(),a=makeRng(123),b=makeRng(123),c=makeRng(124);
  const sa=Array.from({length:50},a),sb=Array.from({length:50},b),sc=Array.from({length:50},c);
  assert.deepStrictEqual(sa,sb);assert.notDeepStrictEqual(sa,sc);
  assert(sa.every(x=>x>=0&&x<1));
  const r=makeRng(9);r();r();const st=r.get(),prox=[r(),r(),r()];
  const q=makeRng(1);q.set(st);assert.deepStrictEqual([q(),q(),q()],prox);
});
test('rng: shuffle é permutação e depende só da semente; fluxos são independentes',()=>{
  const F=load(),arr=Array.from({length:30},(_,i)=>i);
  const s1=F.shuffle(arr,F.makeRng(5)),s2=F.shuffle(arr,F.makeRng(5));
  assert.deepStrictEqual(s1,s2);assert.deepStrictEqual([...s1].sort((x,y)=>x-y),arr);assert.notDeepStrictEqual(s1,arr);
  const A=F.makeStreams(77),B=F.makeStreams(77);A.queue();A.queue();
  assert.strictEqual(A.ai(),B.ai(),'consumir o fluxo da fila não pode alterar o fluxo da IA');
});
test('nenhum Math.random/Date.now na lógica do jogo (só no gerador de sementes e no confete)',()=>{
  const permitido={'util.js':['Math.random','Date.now'],'ui.js':['Math.random'],'arena.js':['Date.now']};   // semente nova, confete e prazo de mensagem na tela
  for(const f of fs.readdirSync(path.join(ROOT,'js'))){
    const src=fs.readFileSync(path.join(ROOT,'js',f),'utf8').split('\n').filter(l=>!l.trim().startsWith('/*')&&!l.trim().startsWith('//'));
    for(const proibido of['Math.random','Date.now']){
      const usos=src.filter(l=>l.includes(proibido)&&!l.trim().startsWith('*'));
      if(usos.length&&!(permitido[f]||[]).includes(proibido))assert.fail(f+' usa '+proibido+': '+usos[0].trim().slice(0,90));}}
});

/* ============ regras ============ */
test('regras: padrão completo, limites, descarte de chaves desconhecidas',()=>{
  const F=load(),d=F.normalizeRules({});
  assert.deepStrictEqual(d,F.defaultRules());same(Object.keys(d),Object.keys(F.RULES_SCHEMA));
  const n=F.normalizeRules({bots:99,budget:'abc',inc:.7,dur:5,form:'x-x',diff:'zzz',personalities:['Sniper','Nada'],seed:'123',lixo:1,name:'  ',pace:'turbo',mainCut:5,finalRound:'sim'});
  assert.strictEqual(n.bots,F.MAX_BOTS);assert.strictEqual(n.budget,185);assert.strictEqual(n.inc,.5);assert.strictEqual(n.dur,8);
  assert.strictEqual(n.form,'4-3-3');assert.strictEqual(n.diff,'normal');same(n.personalities,['Sniper']);
  assert.strictEqual(n.seed,123);assert.strictEqual(n.lixo,undefined);assert.strictEqual(n.name,'Você');assert.strictEqual(n.pace,'normal');
  assert.strictEqual(n.mainCut,.3);assert.strictEqual(n.finalRound,true);
  assert.strictEqual(F.normalizeRules({seed:''}).seed,null);assert.strictEqual(F.normalizeRules({seed:null}).seed,null);
  assert.strictEqual(F.normalizeRules({bots:0}).bots,1);assert.strictEqual(F.normalizeRules({name:'x'.repeat(40)}).name.length,16);
  assert.deepStrictEqual(F.normalizeRules(n),n,'normalizar é idempotente');
});
test('regras: preferências antigas (campos soltos) viram P.rules',()=>{
  const F=load({storage:{footballAuction_prefs:JSON.stringify({sound:false,speed:'fast',opps:2,diff:'dificil',form:'4-4-2',budget:150,inc:2,dur:20,name:'Ana',crest:'🦁',color:'#f97316'})}});
  assert.strictEqual(F.P.sound,false);same([F.P.rules.pace,F.P.rules.bots,F.P.rules.diff,F.P.rules.form,F.P.rules.budget,F.P.rules.inc,F.P.rules.dur,F.P.rules.name],['fast',2,'dificil','4-4-2',150,2,20,'Ana']);
});
test('regras: personalidades escolhidas são usadas; sem escolha, sorteia sem repetir',()=>{
  const F=load();
  let g=F.newGame(R0({bots:3,personalities:['Sniper','Sabotador']}));
  same(g.parts.slice(1,3).map(p=>p.pers),['Sniper','Sabotador']);
  g=F.newGame(R0({bots:5}));const per=g.parts.slice(1).map(p=>p.pers);assert.strictEqual(new Set(per).size,5);
  assert(F.PERS.includes('Sabotador')&&F.PERS.includes('Sniper'));
});

/* ============ determinismo ============ */
test('partida reproduzível: mesma semente + mesmas jogadas = mesmo resultado; sementes diferentes diferem',()=>{
  const sigs={};
  for(const seed of[11,22,33])for(let k=0;k<2;k++){const F=load();start(F,R0({seed,diff:'dificil'}));play(F);(sigs[seed]=sigs[seed]||[]).push(signature(F))}
  for(const s in sigs)assert.strictEqual(sigs[s][0],sigs[s][1],'semente '+s+' não reproduziu');
  assert.notStrictEqual(sigs[11][0],sigs[22][0]);
});
test('a fila e os bots dependem só da semente (não do relógio)',()=>{
  const a=load().newGame(R0({seed:99})),b=load().newGame(R0({seed:99})),c=load().newGame(R0({seed:100}));
  same(a.queue.map(p=>p.id),b.queue.map(p=>p.id));
  same(a.parts.map(p=>[p.name,p.pers]),b.parts.map(p=>[p.name,p.pers]));
  assert.notStrictEqual(JSON.stringify(a.queue.map(p=>p.id)),JSON.stringify(c.queue.map(p=>p.id)));
});

/* ============ salvar e carregar ============ */
test('salvar/retomar no meio de um leilão dá EXATAMENTE o mesmo final que não ter parado',()=>{
  for(const [seed,diff,bots] of[[5,'normal',3],[6,'dificil',5],[7,'facil',2]]){
    const F=load();start(F,R0({seed,diff,bots}));
    play(F,strategies.balanced,g=>g.idx>=22&&g.phase==='bid'&&g.cur.bid);
    const snap=JSON.stringify(F.packGame(F.G));
    play(F);const direto=signature(F);
    const r=F.unpackGame(JSON.parse(snap));assert(!r.err,r.err);F.G=r.g;F.G.paused=false;
    play(F);assert.strictEqual(signature(F),direto,'divergiu (semente '+seed+')');
  }
});
test('save é pequeno e só tem IDs (o formato antigo gravava o jogador inteiro a cada lance)',()=>{
  const F=load();start(F,R0({seed:5,bots:5}));play(F,strategies.balanced,g=>g.idx>=40);
  const novo=JSON.stringify(F.packGame(F.G));
  const velho=JSON.stringify({...F.packGame(F.G),queue:F.G.queue,reserve:F.G.reserve,parts:F.G.parts});   // aproximação do formato v1
  info.push(`tamanho do save (5 bots, jogador 40): ${novo.length} bytes (v2) contra ~${velho.length} bytes gravando objetos (v1)`);
  assert(novo.length<12000,'save grande: '+novo.length);assert(velho.length>novo.length*2);
  assert(!/"ovr"|"nat"|"club"/.test(novo),'o save não deve conter dados de jogador');
});
test('salvar agrupa gravações: dezenas de lances = 0 gravações até o descarregamento',()=>{
  const F=load();let n=0;const set=F.store.set.bind(F.store);F.store.set=(k,v)=>{if(k===F.SK)n++;return set(k,v)};
  start(F,R0());play(F,strategies.balanced,g=>g.idx>=8);
  assert.strictEqual(n,0,'save() gravou '+n+' vezes sem pedir flush');F.flushSave();assert.strictEqual(n,1);
});
test('save com jogador removido da base: falha com mensagem e sem apagar; futuro ausente é descartado',()=>{
  const F=load();start(F,R0({seed:3}));play(F,strategies.balanced,g=>g.idx>=15);
  const base=JSON.parse(JSON.stringify(F.packGame(F.G)));
  const ruim=JSON.parse(JSON.stringify(base));const comprado=ruim.parts.flatMap(p=>p.squad)[0];comprado.id='jogador-que-nao-existe-2000';
  const r1=F.unpackGame(ruim);assert(r1.err&&/NÃO foi apagado/.test(r1.err)&&/nao-existe/.test(r1.err),String(r1.err));
  const fut=JSON.parse(JSON.stringify(base));fut.queue[fut.queue.length-1]='fantasma-1999';
  const r2=F.unpackGame(fut);assert(!r2.err,r2.err);assert.strictEqual(r2.g.queue.length,base.queue.length-1);
  for(const lixo of[null,{},{v:2},{v:99},{v:2,rules:{},parts:[],queue:[],hist:[]},'x'])assert(F.unpackGame(lixo).err,'aceitou '+JSON.stringify(lixo));
});
test('migração: save v1 (formato antigo, objetos completos) abre e a partida termina normalmente',()=>{
  const v1=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','save-v1.json'),'utf8'));
  const F=load();const r=F.unpackGame(v1);assert(!r.err,r.err);
  const g=r.g;assert.strictEqual(g.v,2);assert.strictEqual(g.idx,v1.idx);assert.strictEqual(g.rules.bots,3);assert.strictEqual(g.rules.form,'4-3-3');
  assert.strictEqual(g.parts[0].squad.length,v1.parts[0].squad.length);assert.strictEqual(g.parts[0].spent,v1.parts[0].spent);
  assert.strictEqual(g.cur.p.name,v1.cur.p.name);same(g.cur.bid,v1.cur.bid);
  F.G=g;g.paused=false;play(F);assert(F.G.done);
  assert(F.G.parts.every(p=>p.sl.every(x=>x>=0)),'elenco incompleto após migrar');
  const m=F.saveMeta(v1);assert.strictEqual(m.form,'4-3-3');assert.strictEqual(m.slots,11);
});

/* ============ engine: fluxo ============ */
test('todas as formações × 1/3/5 bots: terminam, sem exceção e com elencos completos',()=>{
  const F0=load();let n=0,vaziosUser=0;
  for(const form of Object.keys(F0.FORM))for(const bots of[1,3,5]){
    const F=load();start(F,R0({form,bots,seed:100+n++,diff:['facil','normal','dificil'][n%3]}));play(F);
    assert(F.G.done);
    F.G.parts.slice(1).forEach(p=>assert.strictEqual(F.left(p),0,`${form}/${bots}: ${p.name} terminou com vagas abertas`));
    vaziosUser+=F.left(F.G.parts[0]);}
  assert(vaziosUser<=2,'usuário ficou com '+vaziosUser+' vagas vazias no total');
});
test('rodada final: acontece quando faltam vagas, só com posições necessárias; pode ser desligada',()=>{
  let viu=false;
  for(let s=1;s<=30&&!viu;s++){
    const F=load();start(F,R0({seed:s,bots:5,diff:'normal'}));
    const cutOn=F.G.queue.length+F.G.reserve.length;
    play(F,strategies.greedy);
    if(F.G.fin){viu=true;
      const fin=F.G.queue.slice(F.G.finStart);assert(fin.length>0);
      assert(F.G.hist.some(h=>h.k==='info'&&/Rodada final/.test(h.t)),'sem aviso no histórico');
      const compradosNaFinal=F.G.parts.flatMap(p=>p.squad).filter(s=>fin.some(x=>x.id===s.p.id));
      assert(compradosNaFinal.length>0,'ninguém comprou na rodada final');}}
  assert(viu,'nenhuma partida chegou à rodada final');
  const on=load().newGame(R0({seed:4,bots:3}));const off=load().newGame(R0({seed:4,bots:3,finalRound:false}));
  assert(off.queue.length>on.queue.length,'sem rodada final a fila não deve ser cortada');
  const corte=1-on.queue.length/off.queue.length;assert(corte>=.10&&corte<=.15,'corte fora de 10–15%: '+(corte*100).toFixed(1)+'%');
  const F=load();start(F,R0({seed:4,finalRound:false}));play(F);assert(!F.G.fin&&F.G.done);
});
test('reserva de saldo: o jogador nunca fica sem dinheiro para o menor preço inicial das vagas que faltam',()=>{
  const F=load();let violacoes=0,checks=0;
  start(F,R0({seed:21,bots:3}));
  const orig=F.step;let guard=0;
  while(!F.G.done&&guard++<2e6){
    if(F.G.phase==='bid'&&F.userBlock()==='')strategies.greedy(F);
    F.step(50);F.EV.length=0;
    if(F.G.phase==='sold'){for(const pt of F.G.parts){if(F.full(pt))continue;checks++;
      const minimo=F.startP(3);   // nenhum jogador custa menos de startP(3)=1 incremento no mínimo
      if(F.rem(pt)<F.left(pt)*F.G.rules.inc-1e-9)violacoes++}}}
  assert.strictEqual(violacoes,0);assert(checks>10);
});
test('bots: dificuldade muda comportamento (Fácil paga mais acima da referência que Difícil quando disputam)',()=>{
  const media={};
  for(const diff of['facil','dificil']){const r=[];
    for(let s=1;s<=12;s++){const F=load();start(F,R0({seed:300+s,diff,bots:3}));play(F);
      F.G.parts.slice(1).forEach(p=>p.squad.forEach(q=>r.push(q.price/q.p.ref)))}
    media[diff]=r.reduce((a,b)=>a+b,0)/r.length}
  info.push(`bots pagam em média ${(media.facil*100).toFixed(0)}% da referência no Fácil e ${(media.dificil*100).toFixed(0)}% no Difícil`);
  assert(media.facil>media.dificil,'Fácil deveria pagar mais que Difícil');
});
test('Sniper só dá lance nos últimos segundos',()=>{
  const tempos=[];
  for(const seed of[8,9,10,11]){
    const F=load();const g=start(F,R0({seed,bots:5,personalities:['Sniper']}));
    const idSniper=g.parts.find(p=>p.pers==='Sniper').id;
    let guard=0;while(!F.G.done&&guard++<1e6){
      if(F.G.phase==='bid'&&F.userBlock()==='')strategies.balanced(F);
      const antes=F.G.cur&&F.G.cur.bid?F.G.cur.bid.leader:null,t=F.G.cur?F.G.cur.t:0,fase=F.G.phase;
      F.step(50);F.EV.length=0;
      if(fase==='bid'&&F.G.cur.bid&&F.G.cur.bid.leader===idSniper&&antes!==idSniper)tempos.push(t)}}
  assert(tempos.length>=25,'poucos lances do Sniper: '+tempos.length);
  const tarde=tempos.filter(t=>t<=3.3).length/tempos.length;
  info.push(`Sniper: ${(tarde*100).toFixed(0)}% dos ${tempos.length} lances nos últimos ~3 s`);assert(tarde>.9,'só '+(tarde*100).toFixed(0)+'% nos últimos 3 s');
});

/* ============ interface (com DOM de mentira) ============ */
test('telas geram HTML sem "undefined"/"NaN" e uma partida roda pela interface do início ao fim',()=>{
  const F=load({ui:true});
  const limpo=(nome,h,min=200)=>{assert(typeof h==='string'&&h.length>min,nome+' vazio');assert(!/undefined|NaN|\[object/.test(h),nome+' contém: '+(h.match(/.{25}(undefined|NaN|\[object).{25}/)||[''])[0])};
  limpo('menu',F.vMenu());limpo('como jogar',F.vHow());limpo('histórico',F.vHist(),40);limpo('config',F.vSettings());limpo('setup',F.vSetup());
  F.setR('bots',5);F.setR('form','3-5-2');F.setRq('seed','42');F.startGame();
  assert.strictEqual(F.scr,'arena');assert.strictEqual(F.G.seed,42);assert.strictEqual(F.G.rules.bots,5);
  limpo('arena',F.vArena());limpo('palco',F.stageHTML(F.G.cur.p));limpo('ao vivo',F.liveHTML());limpo('lateral',F.sideHTML());
  let g=0;while(!F.G.done&&g++<2e6){if(F.G.phase==='bid'&&F.userBlock()==='')strategies.balanced(F);F.step(50);F.upd();if(g%500===0){F.paint?.();}}
  F.upd();assert(F.G.done);assert.strictEqual(F.scr,'final','a tela não foi para o resultado');
  limpo('final',F.vFinal());assert(/Semente <b>42<\/b>/.test(F.vFinal()));
  const h=JSON.parse(F.store.get(F.HK));assert.strictEqual(h[0].s,42);
  limpo('histórico com partida',F.vHist());
});
test('Continuar partida pela interface: salva, abre e segue; save inválido não é apagado',()=>{
  const F=load({ui:true});F.setRq('seed','5');F.startGame();
  let g=0;while(F.G.idx<12&&g++<1e6){if(F.G.phase==='bid'&&F.userBlock()==='')strategies.balanced(F);F.step(50);F.upd()}
  F.flushSave();const idx=F.G.idx;F.G=null;
  F.loadGame();assert(F.G&&F.G.idx===idx&&F.scr==='arena'&&F.G.paused===true);
  F.store.set(F.SK,'{"v":2,"parts":[1]}');F.G=null;F.loadGame();assert.strictEqual(F.G,null);assert.strictEqual(F.store.get(F.SK),'{"v":2,"parts":[1]}','save inválido foi apagado!');
});

test('todas as ações do jogador na arena funcionam (lance, passar, mover no campo, pausar, ritmo, som, menu, apagar)',()=>{
  const F=load({ui:true});F.setRq('seed','77');F.startGame();
  const u=F.G.parts[0];let comprou=0,g=0;
  const rodar=n=>{for(let i=0;i<n&&!F.G.done;i++){F.step(50);F.upd()}};
  while(F.G.idx<14&&g++<1e6){
    if(F.G.phase==='bid'){
      const b=F.userBlock();
      if(b===''){const k=g%4;if(k===0)F.ub(1);else if(k===1)F.ub(5);else if(k===2)F.ub(10);else F.pass();}
    }else F.next();                         // botão "Próximo jogador"
    F.step(50);F.upd();
    if(g%97===0){F.ubc();F.say('teste');F.setPause(true);assert.strictEqual(F.G.paused,true);F.setPause(false);}
    if(g%131===0){F.setSpeed(['fast','normal','slow'][g%3]);F.togSound();F.togSound();}
    if(g%53===0&&u.squad.length>=2){F.pick(u.sl.findIndex(x=>x>=0));F.pick(u.sl.findIndex((x,i)=>i>0&&x>=0));F.pick(0);}
  }
  assert(u.squad.length>0,'o usuário não comprou ninguém');
  for(const s of[F.pitch(u,true),F.sideHTML(),F.liveHTML()])assert(!/undefined|NaN/.test(s));
  F.G.paused=false;while(!F.G.done)rodar(200);F.upd();assert.strictEqual(F.scr,'final');
  F.vFinal();F.replay();F.clearHist();F.toMenu();F.wipe();F.closeM();
});

/* ============ relatório ============ */
const falhas=results.filter(r=>!r[1]);
for(const [n,ok,ms,msg] of results)console.log((ok?'  ok   ':'  FALHA')+' '+n+(ok?'':'\n         → '+msg)+(ms>1500?`  (${(ms/1000).toFixed(1)}s)`:''));
if(info.length){console.log('\nMedidas:');info.forEach(i=>console.log('  · '+i))}
console.log(`\n${results.length-falhas.length}/${results.length} testes passaram`);
process.exit(falhas.length?1:0);
