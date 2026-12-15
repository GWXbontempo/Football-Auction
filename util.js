'use strict';
/* ============================================================
   UTIL — funções genéricas, sem estado do jogo.
   O gerador de números aleatórios COM SEMENTE mora aqui: toda a lógica do
   jogo (fila, bots, desempates) usa makeRng/makeStreams e nunca Math.random,
   para que uma partida possa ser reproduzida e testada a partir da semente.
   (Única exceção: efeitos visuais, como o confete.)
   ============================================================ */
const $=s=>document.querySelector(s);
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>'M$ '+(+v).toLocaleString(typeof LANG_LOCALE!=='undefined'?LANG_LOCALE[LANG]:'pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2});
const lsGet=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};

/* Embaralha uma cópia de `a` usando a função aleatória `r` (retorna [0,1)). */
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* "Maria D'Ávila" → "maria-d-avila" (usado nos IDs estáveis dos jogadores). */
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');

/* ---------- ALEATORIEDADE COM SEMENTE (mulberry32) ----------
   makeRng(seed) devolve uma função () => [0,1) com ajudas penduradas nela.
   O estado é um único inteiro: r.get() / r.set(n) permitem salvar e retomar
   a sequência exatamente de onde parou. */
function makeRng(seed){
  let s=seed|0;
  const f=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
  f.get=()=>s>>>0;
  f.set=v=>{s=v|0};
  f.int=n=>Math.floor(f()*n);
  f.pick=a=>a[f.int(a.length)];
  f.chance=p=>f()<p;
  f.shuffle=a=>shuffle(a,f);
  return f}
const hash32=str=>{let h=2166136261;str=String(str);for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
/* Uma semente → fluxos independentes. Assim, mexer na montagem da fila não muda o comportamento dos bots (e vice-versa). */
function makeStreams(seed){return{queue:makeRng(hash32(seed+':queue')),ai:makeRng(hash32(seed+':ai'))}}
/* Semente nova para partidas aleatórias (inteiro de 32 bits, fácil de copiar e compartilhar). */
const randomSeed=()=>(Math.floor(Math.random()*4294967296)^(Date.now()&0xffffffff))>>>0;
