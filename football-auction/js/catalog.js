'use strict';
/* ============================================================
   CATÁLOGO — o que é um jogador, as posições/formações e como o catálogo é montado
   a partir de database.js. Só dados e funções puras (nada de estado de partida).
   ============================================================ */
const SEASON_YEAR=2026;                                   // usado para calcular a idade a partir do ano de nascimento

const POS=['GK','DEF','MID','ATT'],AT=['Velocidade','Finalização','Passe','Drible','Defesa','Físico'];
const ATG=['Reflexos','Mergulho','Firmeza','Posicionamento','Reposição','Velocidade'],WG=[.24,.2,.2,.2,.08,.08]; // goleiros têm modelo próprio
/* Pesos da nota geral por posição, na ordem dos atributos acima (cada linha soma ~1). */
const W={ZAG:[.1,.03,.1,.05,.5,.22],LD:[.25,.05,.2,.15,.25,.1],LE:[.25,.05,.2,.15,.25,.1],VOL:[.05,.05,.3,.15,.3,.15],MEI:[.1,.15,.35,.25,.1,.05],MAT:[.1,.25,.3,.3,0,.05],PD:[.25,.2,.1,.35,0,.1],PE:[.25,.2,.1,.35,0,.1],ATA:[.15,.45,.08,.2,0,.12]};
const FORM={
 '4-3-3':[['GK'],['LE','ZAG','ZAG','LD'],['VOL','MEI','MAT'],['PE','ATA','PD']],
 '4-4-2':[['GK'],['LE','ZAG','ZAG','LD'],['VOL','VOL','MEI','MAT'],['ATA','SA']],
 '4-2-3-1':[['GK'],['LE','ZAG','ZAG','LD'],['VOL','VOL'],['PE','MAT','PD'],['ATA']],
 '4-2-4':[['GK'],['LE','ZAG','ZAG','LD'],['VOL','VOL'],['PE','ATA','SA','PD']],
 '3-5-2':[['GK'],['ZAG','ZAG','ZAG'],['AE','VOL','MEI','MAT','AD'],['ATA','SA']],
 '3-4-3':[['GK'],['ZAG','ZAG','ZAG'],['AE','VOL','MEI','AD'],['PE','ATA','PD']],
 '3-4-2-1':[['GK'],['ZAG','ZAG','ZAG'],['AE','VOL','VOL','AD'],['MAT','MAT'],['ATA']],
 '5-3-2':[['GK'],['LE','ZAG','ZAG','ZAG','LD'],['VOL','MEI','MAT'],['ATA','SA']]};
/* Posição secundária: o jogador rende 95% da nota geral quando joga na posição secundária. */
const SECW=.95;
/* Funções híbridas (ala e segundo atacante): aceitam posições de origem diferentes, cada uma com seu peso
   (fração da nota geral do jogador). Se a compatibilidade vem da posição SECUNDÁRIA do jogador, o peso é
   multiplicado por 95%. Jogador que não está na tabela não pode atuar na função. */
const HYB={
 AE:{LE:.97,PE:.90},
 AD:{LD:.97,PD:.90},
 SA:{ATA:.97,MAT:.95,PE:.90,PD:.90}};
const HYBN={AE:'Ala esquerda',AD:'Ala direita',SA:'Segundo atacante'};
const SECT={GK:['GK'],DEF:['ZAG','LD','LE'],MID:['VOL','MEI','MAT','AE','AD'],ATT:['PD','PE','ATA','SA']};
const SECN={GK:'Goleiro',DEF:'Defesa',MID:'Meio-campo',ATT:'Ataque'};
const POSN={GK:'Goleiro',ZAG:'Zagueiro',LD:'Lateral dir.',LE:'Lateral esq.',VOL:'Volante',MEI:'Meia',MAT:'Meia-atacante',PD:'Ponta dir.',PE:'Ponta esq.',ATA:'Atacante',AE:'Ala esq.',AD:'Ala dir.',SA:'Segundo atacante'};
const POSS={GK:'GOL',ZAG:'ZAG',LD:'LD',LE:'LE',VOL:'VOL',MEI:'MEI',MAT:'MAT',PD:'PD',PE:'PE',ATA:'ATA',AE:'AE',AD:'AD',SA:'SA'};
const tagFlag=s=>String.fromCodePoint(0x1F3F4,...[...s].map(c=>0xE0000+c.charCodeAt(0)),0xE007F);
const fl=n=>n==='Inglaterra'?tagFlag('gbeng'):n==='Escócia'?tagFlag('gbsct'):ISO[n]?String.fromCodePoint(...[...ISO[n]].map(c=>127397+c.charCodeAt(0))):'🏳️';

const tier=o=>o>=86?'gold':o>=82?'silver':'bronze';
/* Fração da nota geral com que o jogador rende na função r (0 = não pode atuar). */
function fit(p,r){
  if(p.pos===r)return 1;
  if(p.sec===r)return SECW;
  const h=HYB[r];if(!h)return 0;
  return Math.max(h[p.pos]||0,(h[p.sec]||0)*SECW)}
const canFill=(p,r)=>fit(p,r)>0;

/* Preço de referência pelo overall (curva convexa: estrelas custam proporcionalmente mais). */
const refPrice=ovr=>Math.round(2*(Math.pow(Math.max(ovr-62,0)/10,2)*3+2))/2;

/* ---------- CATÁLOGO ----------
   CAT.list    todos os jogadores (objetos imutáveis, compartilhados pelas partidas)
   CAT.byId    id estável → jogador. O id vem do nome + ano de nascimento (ex.: "virgil-van-dijk-1991"),
               então reordenar ou acrescentar jogadores em database.js NÃO quebra saves antigos.
   CAT.byName  nome em minúsculas → jogador (usado para migrar saves antigos)
   CAT.errors  problemas encontrados em database.js (linha inválida, país sem bandeira, atributo fora de 0–100…) */
const CAT={list:[],byId:new Map(),byName:new Map(),errors:[]};
function buildCatalog(){
  CAT.list.length=0;CAT.byId.clear();CAT.byName.clear();CAT.errors.length=0;
  const add=(lines,gk,fonte)=>lines.forEach((raw,ln)=>{
    const line=String(raw).trim();if(!line||line[0]==='#')return;
    const at=m=>CAT.errors.push(fonte+' linha '+(ln+1)+': '+m);
    const f=line.split('|');if(f.length<7)return at('campos insuficientes');
    const[name,nat,y,club,pos,sec,st]=f,a=st.split(',').map(Number),w=gk?WG:W[pos];
    if(gk?pos!=='GK':!w)return at('posição inválida "'+pos+'" ('+name+')');
    if(a.length!==6||a.some(x=>!(x>=0&&x<=100)))return at('atributos inválidos ('+name+')');
    if(!(+y>1900))return at('ano de nascimento inválido ('+name+')');
    if(sec&&!W[sec])return at('posição secundária inválida "'+sec+'" ('+name+')');
    if(!ISO[nat]&&nat!=='Inglaterra'&&nat!=='Escócia')at('país sem bandeira: '+nat+' ('+name+')');
    let id=slug(name)+'-'+y;if(CAT.byId.has(id))id+='-'+slug(club);
    for(let k=2;CAT.byId.has(id);k++)id=slug(name)+'-'+y+'-'+k;
    const ovr=Math.round(w.reduce((s,x,k)=>s+x*a[k],0));
    const p=Object.freeze({id,name,nat,age:SEASON_YEAR-y,club,pos,sec:sec||null,a:Object.freeze(a),ovr,ref:refPrice(ovr),...(gk?{gk:1}:{})});
    CAT.list.push(p);CAT.byId.set(id,p);CAT.byName.set(name.toLowerCase(),p)});
  add(RAW,false,'RAW');add(RAW_GK,true,'RAW_GK');
  return CAT}
buildCatalog();
