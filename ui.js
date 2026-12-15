'use strict';
/* ============================================================
   INTERFACE — efeitos (som, confete, avisos) e telas fora da arena:
   menu, como jogar, histórico, configurações e nova partida.
   Aqui moram os preparos de tela (go/render/seg…); o leilão em si está em arena.js.
   ============================================================ */
let scr='menu',sel=null;           // tela atual · casa selecionada no campo
const R={};                        // referências do DOM da arena

const hue=s=>{let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))%360;return h};
const ini=n=>{const w=n.replace(/[^\p{L} ]/gu,'').split(' ').filter(Boolean);return((w[0]||'?')[0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase()};
const lastName=n=>n.split(' ').slice(-1)[0];
const av=(n,cls)=>`<div class="av ${cls||''}" style="--h:${hue(n)}">${ini(n)}</div>`;


function theme(){document.documentElement.style.setProperty('--g',P.rules.color);document.body.classList.toggle('nomotion',!P.motion)}

/* ---------- EFEITOS: som, confete, avisos ---------- */
let AC=null;
function beep(f,d,type,vol,when){
  if(!P.sound)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+(when||0);
    o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(vol||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfx={bid:()=>beep(560,.09,'triangle',.06),rival:()=>beep(380,.1,'sine',.06),pass:()=>beep(250,.08,'sine',.035),
  tick:()=>beep(900,.05,'square',.02),err:()=>beep(160,.12,'square',.03),
  sold:()=>{beep(520,.12,'sine',.06);beep(660,.12,'sine',.06,.1);beep(880,.22,'sine',.06,.2)},unsold:()=>beep(200,.25,'sawtooth',.03)};
const rnd=a=>a[Math.floor(Math.random()*a.length)];   // sorteio só para efeitos visuais (nunca para regras)
function confetti(){            // efeito puramente visual: único lugar que usa Math.random de propósito
  if(!P.motion)return;const box=document.createElement('div');box.className='confetti';
  for(let i=0;i<30;i++){const s=document.createElement('i');
    s.style.cssText=`left:${Math.random()*100}%;background:${rnd(['#22c55e','#f5b942','#4da3ff','#ec4899','#ffffff'])};animation-delay:${Math.random()*.3}s;--dx:${(Math.random()*2-1)*120}px;--rot:${Math.random()*720}deg`;box.appendChild(s)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),2000)}
function toast(t,kind){const el=document.createElement('div');el.className='toast '+(kind||'');el.textContent=t;$('#toasts').appendChild(el);setTimeout(()=>el.remove(),3000)}
function closeM(){$('#modal').innerHTML=''}
function ask(title,msg,okLabel,fn,danger){
  $('#modal').innerHTML=`<div class="mback" onclick="if(event.target===this)closeM()"><div class="mbox" role="dialog" aria-modal="true"><h3>${title}</h3><p class="mu">${msg}</p><div class="row"><button class="btn" onclick="closeM()">Cancelar</button><button class="btn ${danger?'dng':'pri'}" id="mok">${okLabel}</button></div></div></div>`;
  $('#mok').onclick=()=>{closeM();fn()};$('#mok').focus()}


/* ---------- TELAS ---------- */
const BALL=`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><circle cx="32" cy="32" r="26"/><path d="M32 19l11 8-4.2 13H25.2L21 27z" fill="currentColor" fill-opacity=".25"/><path d="M32 19V8M43 27l11-3.5M38.8 40l7 9M25.2 40l-7 9M21 27L10 23.5"/></svg>`;

function go(s){scr=s;render(true)}
/* Preferências de interface (som, animações, acelerar) */
function setP(k,v){P[k]=v;savePrefs();theme();if(scr==='setup'||scr==='settings')render()}
/* Regras da partida (P.rules): setR valida e redesenha; setRq grava sem redesenhar (campos de texto e sliders). */
function setR(k,v){P.rules[k]=v;P.rules=normalizeRules(P.rules);savePrefs();theme();if(scr==='setup'||scr==='settings')render()}
function setRq(k,v){P.rules[k]=v;savePrefs()}
/* Botões segmentados: escopo 'r' (regras, padrão) ou 'p' (preferências de interface). */
const seg=(k,list,scope)=>{const o=scope==='p'?P:P.rules,fn=scope==='p'?'setP':'setR';
  return`<div class="seg">${list.map(([v,l])=>`<button class="btn${o[k]===v?' on':''}" onclick='${fn}("${k}",${JSON.stringify(v)})'>${l}</button>`).join('')}</div>`};
const swatches=()=>`<div class="sws">${COLORS.map(([c,n])=>`<button class="sw${P.rules.color===c?' on':''}" style="--c:${c}" title="${n}" aria-label="${n}" onclick='setR("color","${c}")'></button>`).join('')}</div>`;

function render(top){
  const A=$('#app');document.body.dataset.scr=scr;if(top)window.scrollTo(0,0);
  A.innerHTML=translatedHTML(({menu:vMenu,how:vHow,hist:vHist,setup:vSetup,settings:vSettings,arena:vArena,final:vFinal})[scr]());
  if(scr==='arena')mountArena()}

function vMenu(){
  const sv=readSave(),m=sv&&saveMeta(sv);let sum='';
  if(m)sum=m.done?`Concluída · ${m.form}`:`Jogador ${Math.min(m.idx+1,m.total)}/${m.total} · ${m.squad}/${m.slots} contratados · ${fmt(m.rem)}`;
  return`<div class="language-row">${languagePicker()}</div><div class="hero">
  <div class="logo">${BALL}</div>
  <h1>Football<br><span>Auction</span></h1>
  <p class="tagline">Dispute craques em leilões contra a IA e monte o melhor elenco. Economia 100% fictícia.</p>
  <button class="btn pri lg" onclick="go('setup')">⚽ Nova partida</button>
  <button class="btn lg cont" ${sv?'':'disabled'} onclick="loadGame()"><span>Continuar partida</span><small>${sv?(sum||'Partida salva'):'Nenhuma partida salva'}</small></button>
  <div class="mgrid">
    <button class="btn" onclick="go('how')">📖 Como jogar</button>
    <button class="btn" onclick="go('hist')">🏆 Histórico</button>
    <button class="btn" onclick="go('settings')">⚙️ Configurações</button>
    <button class="btn dng" ${sv?'':'disabled'} onclick="wipe()">🗑 Apagar save</button>
  </div>
  <p class="fine">${CAT.list.length} jogadores reais · notas e atributos são estimativas não oficiais · sem fotos nem escudos</p>
</div>`}

/* Continuar partida salva. Nunca apaga o save, mesmo se ele não puder ser aberto. */
function loadGame(){
  const raw=readSave();if(!raw)return toast('Nenhuma partida salva.','warn');
  const r=unpackGame(raw);if(r.err)return toast(r.err,'bad');
  G=r.g;G.paused=!G.done;sel=null;EV.length=0;
  if(G.cur&&G.phase==='bid'&&!Object.keys(G.cur.q).length)arm();
  go(G.done?'final':'arena')}
function wipe(){ask('Apagar a partida salva?','Isso não pode ser desfeito.','Apagar',()=>{clearSave();G=null;render();toast('Partida salva apagada.')},true)}

function vHow(){
  const S=[['🎯','Um por vez','Cada jogador vai a leilão. O vencedor paga o lance e entra no seu elenco.'],
  ['🔨','Dê lances','Use os botões de valor ou digite outro. Cada lance recarrega o cronômetro (mínimo de 6s).'],
  ['💰','Cuide do saldo','Você só pode dar lances que deixem dinheiro para completar as vagas restantes: o jogo reserva o menor preço inicial ainda disponível para cada posição que falta.'],
  ['🧩','Posições limitadas','Cada posição da formação tem vagas. Sem vaga livre, não dá para dar lance naquele jogador.'],
  ['🔄','Reorganize','Toque num jogador do campo e depois em outra posição para mover ou trocar.'],
  ['🎭','Posição secundária','Vários jogadores têm uma posição secundária. Nela, ele rende '+pct(SECW)+' do overall.'],
  ['🃏','Funções híbridas','Algumas formações têm vagas de ala (AE/AD) ou de segundo atacante (SA). Nessas vagas entram jogadores de posições diferentes, cada um com um peso sobre o overall. Veja a tabela abaixo.'],
  ['🔁','Rodada final','Acabou a fila e ainda há vagas abertas? Voltam ao leilão os jogadores não vendidos e os que ficaram de fora, só os das posições que ainda faltam.'],
  ['🏆','Resultado','No fim, o time é avaliado por setor, equilíbrio e custo-benefício.']];
  return`<div class="top2"><button class="ib" onclick="go('menu')" aria-label="Voltar">←</button><h2>Como jogar</h2></div>
  <div class="card"><div class="steps">${S.map(s=>`<div class="step"><div class="n">${s[0]}</div><div><b>${s[1]}</b><span class="mu sm">${s[2]}</span></div></div>`).join('')}</div></div>
  <div class="card"><h3>Funções híbridas</h3><p class="sm mu" style="margin-bottom:10px">Uma <b>função híbrida</b> é uma vaga que aceita mais de uma posição. O jogador perde parte do overall (o número que aparece na bolinha dele no campo) conforme a posição de origem. Se a posição compatível for a <i>secundária</i> dele, o percentual é multiplicado por ${pct(SECW)}. Quem não está na lista não pode atuar na função.</p>
   <div class="sm">${[['Ala (AE/AD)',HYB.AE,true],['Segundo atacante (SA)',HYB.SA,false]].map(([t,h,l])=>`<div class="fn" style="font-weight:800;margin-top:8px">${t}</div><ul style="margin:4px 0 0 18px">${hybRows(h).map(([n,w])=>`<li>${n}${l?' do mesmo lado':''}: <b>${pct(w)}</b> do overall</li>`).join('')}</ul>`).join('')}</div>
   <p class="mu xs" style="margin-top:10px">Formações com função híbrida: ${Object.keys(FORM).filter(k=>FORM[k].flat().some(r=>HYB[r])).join(', ')}.</p></div>
  <div class="card"><h3>Rivais</h3><p class="sm mu">Os bots reagem com um pequeno atraso depois de cada lance, um de cada vez, para você acompanhar. Eles planejam o elenco, priorizam vagas e setores mais fracos, reservam orçamento por setor e valorizam posições com pouca oferta. Ajuste o ritmo em Configurações ou durante o leilão. A dificuldade muda o comportamento deles: no Fácil avaliam mal os jogadores e se assustam com lances altos; no Difícil avaliam melhor, reagem rápido, contra-atacam lances altos e tentam atrapalhar quando você lidera um jogador de que precisa. A personalidade deles muda a cada partida: ${PERS.map(p=>`<b>${p}</b> (${PERS_INFO[p]})`).join(', ')}.</p></div>
  <div class="card"><h3>Atalhos (computador)</h3><div class="keys"><span><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd></span><span>Lance mínimo · +5 · +10 incrementos</span><span><kbd>P</kbd></span><span>Passar</span><span><kbd>Espaço</kbd></span><span>Pausar / continuar (ou próximo jogador)</span><span><kbd>M</kbd></span><span>Ligar/desligar o som</span></div></div>
  <p class="fine">Jogadores são reais, mas notas e atributos são estimativas não oficiais; clubes refletem o conhecimento do autor e podem estar desatualizados.</p>`}

function vHist(){
  const h=lsGet(HK)||[];
  return`<div class="top2"><button class="ib" onclick="go('menu')" aria-label="Voltar">←</button><h2>Histórico</h2><span class="grow"></span>${h.length?`<button class="btn sm dng" onclick="clearHist()">Limpar</button>`:''}</div>`+
  (h.length?`<div class="card">${h.map(x=>`<div class="hrow"><div class="row"><span class="mu xs">${esc(x.d)}${x.f?' · '+x.f:''}${x.s?' · semente '+x.s:''}</span><span class="grow"></span>${x.me?`<span class="chip ${x.me===1?'ok':''}">Você: ${x.me}º</span>`:''}</div>${x.r.map((t,i)=>`<div class="${i===0?'ok':''}" style="${i===0?'font-weight:800':''}">${i+1}º ${esc(t)}</div>`).join('')}</div>`).join('')}</div>`:'<div class="card mu">Nenhuma partida concluída ainda.</div>')}
function clearHist(){ask('Limpar o histórico?','Todas as partidas concluídas serão removidas.','Limpar',()=>{try{localStorage.removeItem(HK)}catch(e){}render()},true)}

function clearHist(){ask('Limpar o histórico?','Todas as partidas concluídas serão removidas.','Limpar',()=>{try{localStorage.removeItem(HK)}catch(e){}render()},true)}

function vSettings(){
  return`<div class="top2"><button class="ib" onclick="go('menu')" aria-label="Voltar">←</button><h2>Configurações</h2></div>
  <div class="card">
    <div class="field"><div class="lab">Idioma / Language</div>${languagePicker()}</div>
    <div class="field"><div class="lab">Cor do tema <small>muda o visual todo</small></div>${swatches()}</div>
    <div class="field"><div class="lab">Ritmo dos adversários <small>tempo que os bots levam para reagir a um lance</small></div>${seg('pace',Object.entries(PACES).map(([k,v])=>[k,v[0]]))}</div>
    <div class="field"><div class="lab">Som</div>${seg('sound',[[true,'🔊 Ligado'],[false,'🔇 Desligado']],'p')}</div>
    <div class="field"><div class="lab">Animações</div>${seg('motion',[[true,'Ligadas'],[false,'Reduzidas']],'p')}</div>
    <div class="field"><div class="lab">Acelerar quando eu estiver fora do leilão <small>depois de passar ou sem vaga/saldo</small></div>${seg('fast',[[true,'Sim'],[false,'Não']],'p')}</div>
  </div>`}

function miniForm(f){return`<div class="mf">${FORM[f].map(row=>`<div>${row.map(r=>`<i${HYB[r]?' class="h"':''}></i>`).join('')}</div>`).join('')}</div>`}
const HNAME={LE:'Lateral',LD:'Lateral',PE:'Ponta',PD:'Ponta',ATA:'Atacante',MAT:'Meia-atacante'};
const pct=x=>Math.round(x*100)+'%';
const hybRows=h=>{const m={};Object.entries(h).forEach(([p,w])=>{if(!(HNAME[p] in m))m[HNAME[p]]=w});return Object.entries(m)};
/* Aviso mostrado na seleção de formação quando ela tem função híbrida. */
function hybInfo(f){
  const rs=FORM[f].flat().filter(r=>HYB[r]);if(!rs.length)return'';
  const ala=rs.some(r=>r==='AE'||r==='AD'),sa=rs.includes('SA');
  const nome=[ala&&'ala',sa&&'segundo atacante'].filter(Boolean).join(' e ');
  const blk=(titulo,h,lado)=>`<div class="fn">${titulo}</div><ul>${hybRows(h).map(([n,w])=>`<li>${n}${lado?' do mesmo lado':''}: <b>${pct(w)}</b> do valor de overall</li>`).join('')}</ul>`;
  return`<div class="hybnote">🛈 <b>Esta formação possui ${nome}.</b> Isso significa que você pode colocar nessa função jogadores de outras posições, porém cada um perde parte do seu overall:
   ${ala?blk('Ala (esquerda/direita)',HYB.AE,true):''}${sa?blk('Segundo atacante',HYB.SA,false):''}
   <span class="mu xs">Se a posição compatível for a <i>secundária</i> do jogador, o percentual da lista é multiplicado por ${pct(SECW)}.</span></div>`}
function vSetup(){
  const r=P.rules,nm=r.name||'';
  return`<div class="top2"><button class="ib" onclick="go('menu')" aria-label="Voltar">←</button><h2>Nova partida</h2></div>
  <div class="setup"><div>
   <div class="card"><h3>Seu clube</h3>
    <div class="field"><label for="n">Nome do dirigente</label><input id="n" class="in" maxlength="16" value="${esc(nm)}" oninput="setRq('name',this.value);pvUpd()" autocomplete="off"></div>
    <div class="field"><div class="lab">Brasão</div><div class="crests">${CRESTS.map(c=>`<button class="btn${r.crest===c?' on':''}" onclick='setR("crest","${c}")'>${c}</button>`).join('')}</div></div>
    <div class="field"><div class="lab">Cor</div>${swatches()}</div>
   </div>
   <div class="card"><h3>Adversários</h3>
    <div class="field"><div class="lab">Quantidade</div>${seg('bots',[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']])}</div>
    <div class="field"><div class="lab">Dificuldade</div><div class="opts">${Object.entries(DIFFS).map(([k,v])=>`<button class="btn opt${r.diff===k?' on':''}" onclick='setR("diff","${k}")'><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')}</div></div>
    <div class="field"><div class="lab">Ritmo dos adversários <small>reação a cada lance</small></div>${seg('pace',Object.entries(PACES).map(([k,v])=>[k,v[0]]))}</div>
   </div>
   <div class="card"><h3>Regras do leilão</h3>
    <div class="field"><div class="lab">Formação</div><div class="opts">${Object.keys(FORM).map(k=>`<button class="btn opt${r.form===k?' on':''}" onclick='setR("form","${k}")'>${miniForm(k)}<b>${k}</b>${FORM[k].flat().some(r=>HYB[r])?'<span class="hb">híbrida</span>':''}</button>`).join('')}</div>${hybInfo(r.form)}</div>
    <div class="field"><div class="lab">Orçamento <small id="bv">${fmt(r.budget)}</small></div><input type="range" min="100" max="220" step="5" value="${r.budget}" oninput="setRq('budget',+this.value);$('#bv').textContent=fmt(P.rules.budget)"></div>
    <div class="field"><div class="lab">Incremento mínimo</div>${seg('inc',[[.5,'M$ 0,5'],[1,'M$ 1'],[1.5,'M$ 1,5'],[2,'M$ 2']])}</div>
    <div class="field"><div class="lab">Duração do leilão <small id="dv">${r.dur}s</small></div><input type="range" min="8" max="30" step="1" value="${r.dur}" oninput="setRq('dur',+this.value);$('#dv').textContent=P.rules.dur+'s'"></div>
    <p class="fine">Elenco fixo de 11 jogadores. As posições da formação têm vagas limitadas. Se sobrarem vagas no fim da fila, há uma rodada final só com jogadores dessas posições.</p>
   </div>
   <div class="card"><h3>Avançado</h3>
    <div class="field"><div class="lab">Rodada final <small>repescagem das posições que faltarem</small></div>${seg('finalRound',[[true,'Ligada'],[false,'Desligada']])}</div>
    <div class="field"><label for="sd">Semente <small>vazio = aleatória · a mesma semente gera a mesma fila e os mesmos adversários</small></label><input id="sd" class="in" inputmode="numeric" placeholder="aleatória" value="${r.seed==null?'':esc(r.seed)}" oninput="setRq('seed',this.value)" autocomplete="off"></div>
   </div>
  </div>
  <div class="side"><div class="card"><h3>Pré-visualização</h3><div class="pv"><div class="bigcrest" id="pvc">${r.crest}</div><div><b id="pvn">${esc(nm.trim()||'Você')}</b><div class="mu sm">${r.form} · ${DIFFS[r.diff][0]} · ${fmt(r.budget)}</div></div></div></div>
   <button class="btn pri lg" style="width:100%" onclick="startGame()">Começar leilão</button></div></div>`}

function pvUpd(){const e=$('#pvn');if(e)e.textContent=(P.rules.name||'').trim()||'Você'}

/* "Começar leilão": valida as regras do rascunho e inicia (pedindo confirmação se já houver save). */
function startGame(){
  const rules=normalizeRules(P.rules);P.rules=rules;savePrefs();
  if(readSave())ask('Substituir a partida salva?','Já existe uma partida salva. Começar uma nova apaga a anterior.','Começar nova',()=>begin(rules),true);
  else begin(rules)}
function begin(rules){
  G=newGame(rules);sel=null;EV.length=0;scr='arena';next();if(G.cur)render()}
