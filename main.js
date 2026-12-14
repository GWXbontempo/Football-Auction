'use strict';
/* ============================================================
   MAIN — atalhos de teclado, loop do jogo e inicialização. Carregado por último.
   ============================================================ */
/* ---------- ATALHOS E LOOP ---------- */
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if($('#modal').firstChild){if(e.key==='Escape')closeM();return}
  if(e.target.matches('input,textarea,select'))return;
  if(scr!=='arena'||!G||G.done)return;
  const k=e.key.toLowerCase(),onBtn=e.target.matches('button');
  if(k==='m'){togSound();return}
  if(k===' '||k==='enter'){if(onBtn)return;e.preventDefault();
    if(G.paused)setPause(false);else if(G.phase==='sold')next();else if(k===' ')setPause(true);return}
  if(G.paused)return;
  if(k==='1'||k==='b')ub(1);else if(k==='2')ub(5);else if(k==='3')ub(10);else if(k==='p')pass()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scr==='arena'&&G&&!G.done&&!G.paused)setPause(true)});
/* Celular: mantém a tela acesa durante o leilão e salva ao sair da página */
let WL=null;async function wake(){try{if('wakeLock' in navigator&&scr==='arena'&&G&&!G.done&&!document.hidden&&!WL){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});setInterval(wake,15000);
addEventListener('pagehide',()=>{try{if(G&&!G.done)flushSave()}catch(e){}});
/* Loop com PASSO FIXO: o tempo real vira passos iguais de TICK ms, então o motor se comporta do mesmo jeito
   em qualquer taxa de quadros (e a partida é reproduzível pela semente). */
const TICK=50;let lastT=performance.now(),acc=0;
setInterval(()=>{const n=performance.now();acc=Math.min(acc+(n-lastT),TICK*6);lastT=n;
  while(acc>=TICK){acc-=TICK;if(scr==='arena')step(TICK)}
  upd()},40);
setInterval(()=>{if(scr==='arena'&&G&&!G.done&&!G.paused)save(true)},4000);   // guarda também o cronômetro em andamento
theme();render();
