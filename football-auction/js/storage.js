'use strict';
/* ============================================================
   ARMAZENAMENTO — preferências, histórico e save da partida (localStorage).
   O save NÃO guarda objetos de jogador: guarda só IDs do catálogo (e preços). Assim ele é pequeno
   (poucos KB mesmo com centenas de jogadores), rápido de gravar e sobrevive a mudanças em database.js.
   Formato atual: SAVE_V = 2. Saves antigos (v1, com objetos completos) são migrados ao abrir.
   ============================================================ */
const PK='footballAuction_prefs',SK='footballAuction_save',HK='footballAuction_hist';
const SAVE_V=2;

/* ---------- PREFERÊNCIAS ----------
   P.sound / P.fast / P.motion  → preferências de interface
   P.rules                      → última configuração de partida (o "rascunho" da tela Nova partida) */
function loadPrefs(){
  const raw=lsGet(PK)||{};
  return{sound:raw.sound!==false,fast:raw.fast!==false,motion:raw.motion!==false,
    rules:normalizeRules(raw.rules||legacyRules(raw))}}
const P=loadPrefs();
const savePrefs=()=>lsSet(PK,P);

/* ---------- HISTÓRICO DE PARTIDAS ---------- */
function addHistory(e){const h=lsGet(HK)||[];h.unshift(e);lsSet(HK,h.slice(0,20))}

/* ---------- SAVE: empacotar / desempacotar ---------- */
/* Estado da partida → objeto JSON com IDs no lugar de jogadores (inclui o estado dos geradores aleatórios). */
function packGame(g){
  const c=g.cur;
  return{v:SAVE_V,rules:g.rules,seed:g.seed,rng:{queue:g.rng.queue.get(),ai:g.rng.ai.get()},
    parts:g.parts.map(pt=>({id:pt.id,name:pt.name,ai:pt.ai,crest:pt.crest,col:pt.col,pers:pt.pers||null,budget:pt.budget,spent:pt.spent,
      squad:pt.squad.map(s=>({id:s.p.id,price:s.price})),sl:pt.sl})),
    queue:g.queue.map(p=>p.id),reserve:g.reserve.map(p=>p.id),fin:g.fin,finStart:g.finStart,idx:g.idx,
    hist:g.hist,phase:g.phase,done:g.done,
    cur:c?{id:c.p.id,bid:c.bid,t:c.t,passed:c.passed,bias:c.bias,q:c.q,nb:c.nb,sale:c.sale===undefined?null:c.sale,res:c.res||null,pause:c.pause==null?null:c.pause}:null}}

const BAD_SAVE='Save corrompido ou incompleto. Ele NÃO foi apagado.';
/* Objeto salvo → {g:estado} ou {err:mensagem}. Nunca lança erro e nunca apaga nada. */
function unpackGame(raw){
  try{
    if(!raw||typeof raw!=='object')return{err:BAD_SAVE};
    if(!raw.v&&raw.cfg){raw=migrateV1(raw);if(raw.err)return raw}
    if(raw.v!==SAVE_V)return{err:'Este save é de uma versão incompatível do jogo. Ele NÃO foi apagado.'};
    const rules=normalizeRules(raw.rules);
    if(!Array.isArray(raw.parts)||!raw.parts.length||!Array.isArray(raw.queue)||!Array.isArray(raw.hist))return{err:BAD_SAVE};
    const RF=FORM[rules.form].flat(),miss=[];
    const need=id=>{const p=CAT.byId.get(id);if(!p)miss.push(String(id));return p};
    const parts=raw.parts.map(pt=>{
      if(!Array.isArray(pt.squad)||!Array.isArray(pt.sl)||pt.sl.length!==RF.length)throw 0;
      const squad=pt.squad.map(s=>({p:need(s.id),price:Number(s.price)}));
      if(squad.some(s=>!(s.price>=0)))throw 0;
      return{id:String(pt.id),name:String(pt.name),ai:pt.ai?1:0,crest:pt.crest,col:pt.col,pers:pt.pers||undefined,budget:Number(pt.budget),spent:Number(pt.spent),squad,sl:pt.sl.map(Number)}});
    const idx=Number(raw.idx);if(!Number.isInteger(idx)||idx<-1||idx>raw.queue.length)throw 0;
    // jogadores já leiloados precisam existir; os que ainda vão aparecer podem ter saído da base (são descartados)
    const queue=[];raw.queue.forEach((id,i)=>{const p=CAT.byId.get(id);if(p)queue.push(p);else if(i<=idx)miss.push(String(id))});
    const reserve=(Array.isArray(raw.reserve)?raw.reserve:[]).map(id=>CAT.byId.get(id)).filter(Boolean);
    let cur=null;
    if(raw.cur){const c=raw.cur;cur={p:need(c.id),bid:c.bid||null,t:Number(c.t),passed:Array.isArray(c.passed)?c.passed:[],bias:c.bias||{},q:c.q||{},nb:c.nb||0,sale:c.sale||null};
      if(c.res)cur.res=c.res;if(c.pause!=null)cur.pause=Number(c.pause)}
    if(miss.length)return{err:'Este save usa jogadores que não existem mais na base ('+miss.slice(0,3).join(', ')+'). Ele NÃO foi apagado.'};
    if(parts.some(pt=>pt.sl.some((q,i)=>q>=0&&!(pt.squad[q]&&canFill(pt.squad[q].p,RF[i])))))return{err:'Este save usa regras de posição antigas e não pode ser aberto. Ele NÃO foi apagado.'};
    if(!['idle','bid','sold','end'].includes(raw.phase))throw 0;
    const seed=Number(raw.seed)>>>0,rng=makeStreams(seed);
    if(raw.rng){rng.queue.set(Number(raw.rng.queue));rng.ai.set(Number(raw.rng.ai))}
    return{g:{v:SAVE_V,rules,seed,rng,parts,queue,reserve,fin:!!raw.fin,finStart:raw.finStart||0,idx,hist:raw.hist,phase:raw.phase,cur,done:!!raw.done,paused:false}}
  }catch(e){return{err:BAD_SAVE}}}

/* Save v1 (objetos de jogador inteiros, regras em `cfg`) → formato v2. Jogadores são localizados pelo nome. */
function migrateV1(o){
  try{
    const c=o.cfg||{};
    const rules=normalizeRules({name:c.name,crest:c.crest,color:c.color,form:c.form,bots:c.opps,diff:c.diff,budget:c.budget,inc:c.inc,dur:c.dur,pace:P.rules.pace});
    const idOf=p=>{const q=p&&CAT.byName.get(String(p.name).toLowerCase());return q?q.id:null};
    const seed=randomSeed(),st=makeStreams(seed);
    const cur=o.cur?{id:idOf(o.cur.p),bid:o.cur.bid||null,t:o.cur.t,passed:o.cur.passed||[],bias:o.cur.bias||{},q:o.cur.q||{},nb:o.cur.nb||0,sale:o.cur.sale||null,res:o.cur.res||null,pause:o.cur.pause==null?null:o.cur.pause}:null;
    return{v:SAVE_V,rules,seed,rng:{queue:st.queue.get(),ai:st.ai.get()},
      parts:o.parts.map(pt=>({...pt,squad:pt.squad.map(s=>({id:idOf(s.p),price:s.price}))})),
      queue:o.queue.map(idOf),reserve:(o.reserve||[]).map(idOf),fin:!!o.fin,finStart:o.finStart||0,idx:o.idx,hist:o.hist||[],phase:o.phase,done:!!o.done,cur}
  }catch(e){return{err:BAD_SAVE}}}

/* ---------- SAVE: gravar / ler ----------
   save() agrupa gravações (no máx. uma a cada ~0,5 s); save(true) grava na hora. */
let saveTimer=null;
function flushSave(){if(saveTimer){clearTimeout(saveTimer);saveTimer=null}if(G)lsSet(SK,packGame(G))}
function save(now){if(!G)return;if(now)return flushSave();if(!saveTimer)saveTimer=setTimeout(flushSave,500)}
function readSave(){try{const r=localStorage.getItem(SK);return r?JSON.parse(r):null}catch(e){return null}}
function clearSave(){if(saveTimer){clearTimeout(saveTimer);saveTimer=null}try{localStorage.removeItem(SK)}catch(e){}}
/* Resumo para o menu (funciona com saves v1 e v2). */
function saveMeta(s){
  try{const r=s.rules||s.cfg,f=FORM[r.form].flat().length,u=s.parts[0];
    return{done:!!s.done,form:r.form,idx:s.idx,total:s.queue.length,squad:u.squad.length,slots:f,rem:u.budget-u.spent}}catch(e){return null}}
