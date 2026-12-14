'use strict';
/* ============================================================
   REGRAS — o objeto ÚNICO que descreve uma partida.
   Tudo que muda o jogo (formação, orçamento, nº de bots, dificuldade, rodada final,
   semente…) é uma regra declarada em RULES_SCHEMA. O motor lê só de G.rules; a tela
   de configuração edita P.rules; os saves guardam `rules` inteiro.
   Para criar uma regra nova: 1) acrescente-a ao RULES_SCHEMA, 2) leia G.rules.<nome>
   no motor, 3) (opcional) exponha na tela. Validação e padrões vêm de graça.
   ============================================================ */

/* ---------- OPÇÕES (listas usadas pelas regras e pelas telas) ---------- */
const COLORS=[['#22c55e','Verde'],['#4da3ff','Azul'],['#f97316','Laranja'],['#a78bfa','Roxo'],['#ec4899','Rosa'],['#22d3ee','Ciano'],['#facc15','Dourado']];
const CRESTS=['⚽','🦁','🐉','🦅','🐺','🦈','🔥','⭐','👑','🛡️','🐆','🚀'];
const PACES={fast:['Rápido',.55],normal:['Normal',1],slow:['Lento',1.7]};
const DIFFS={facil:['Fácil','Bots avaliam mal os jogadores, planejam pouco e se assustam com lances altos.'],normal:['Normal','Consideram orçamento, posições e qualidade.'],dificil:['Difícil','Avaliam bem, reagem rápido, contra-atacam lances altos e atrapalham quando você lidera.']};

/* Adversários: nome + brasão; a personalidade é sorteada (ou escolhida nas regras). */
const AIS=[['Dragões FC','🐉'],['Falcões','🦅'],['Tubarões','🦈'],['Lobos SC','🐺'],['Águias','⚡'],['Cobras FC','🐍'],['Touros','🐂']];
const PERS=['Econômico','Agressivo','Tático','Equilibrado','Imprevisível','Sabotador','Sniper'];
const PERS_INFO={'Econômico':'procura descontos, preserva caixa e evita leilões inflacionados','Agressivo':'persegue jogadores de alto nível e sustenta disputas longas','Tático':'prioriza lacunas críticas e posições com pouca oferta','Equilibrado':'distribui o investimento e evita concentrar gastos','Imprevisível':'alterna apostas ousadas e decisões conservadoras','Sabotador':'mira o que o seu time precisa: quando você lidera, encarece o jogador e pode tomá-lo de você','Sniper':'fica na espreita e só dá lance nos últimos segundos do cronômetro'};
const AICOL=['#4da3ff','#f59e0b','#ec4899','#a78bfa','#14b8a6','#f97316','#22d3ee'];


const MAX_BOTS=5;

/* ---------- ESQUEMA DAS REGRAS ----------
   kind: str | enum | int | num | bool | list | seed.  `of` é função (avaliada na hora) para listas que
   dependem de outros arquivos. `snap` arredonda ao múltiplo. */
const RULES_SCHEMA={
  /* identidade do seu clube */
  name:{kind:'str',def:'Você',max:16},
  crest:{kind:'enum',def:'⚽',of:()=>CRESTS},
  color:{kind:'enum',def:'#22c55e',of:()=>COLORS.map(c=>c[0])},
  /* mesa de leilão */
  form:{kind:'enum',def:'4-3-3',of:()=>Object.keys(FORM)},
  budget:{kind:'num',def:185,min:100,max:220},
  inc:{kind:'num',def:1,min:.5,max:10,snap:.5},
  dur:{kind:'int',def:15,min:8,max:30},
  startFrac:{kind:'num',def:.25,min:.05,max:.6},        // preço inicial = fração da referência do jogador
  /* adversários */
  bots:{kind:'int',def:3,min:1,max:MAX_BOTS},
  diff:{kind:'enum',def:'normal',of:()=>Object.keys(DIFFS)},
  personalities:{kind:'list',def:null,of:()=>PERS},     // null = sorteadas a cada partida
  pace:{kind:'enum',def:'normal',of:()=>Object.keys(PACES)},
  /* fila e rodada final */
  finalRound:{kind:'bool',def:true},                    // repescagem das posições que faltarem
  mainCut:{kind:'num',def:.125,min:0,max:.3},           // % da fila principal que vai para a reserva da rodada final
  /* reprodutibilidade */
  seed:{kind:'seed',def:null}                           // null = aleatória
};
const defaultRules=()=>Object.fromEntries(Object.entries(RULES_SCHEMA).map(([k,s])=>[k,s.def]));

/* Aceita qualquer coisa (inclusive saves/preferências antigos) e devolve regras válidas e completas. */
function normalizeRules(inp){
  inp=inp&&typeof inp==='object'?inp:{};const out={};
  for(const [k,s] of Object.entries(RULES_SCHEMA)){
    let v=inp[k];const blank=v===undefined||v===null||v==='';
    switch(s.kind){
      case'str':v=String(blank?'':v).trim().slice(0,s.max)||s.def;break;
      case'enum':v=s.of().includes(v)?v:s.def;break;
      case'int':case'num':{
        let n=blank?NaN:Number(v);if(!Number.isFinite(n))n=s.def;
        if(s.snap)n=Math.round(n/s.snap)*s.snap;
        n=cl(n,s.min,s.max);v=s.kind==='int'?Math.round(n):n;break}
      case'bool':v=typeof v==='boolean'?v:s.def;break;
      case'list':v=Array.isArray(v)?v.filter(x=>s.of().includes(x)):null;if(!v||!v.length)v=null;break;
      case'seed':{const n=blank?NaN:Number(v);v=Number.isFinite(n)?(Math.floor(Math.abs(n))>>>0):null;break}
    }
    out[k]=v}
  if(out.personalities&&out.personalities.length>out.bots)out.personalities=out.personalities.slice(0,out.bots);
  return out}

/* Preferências antigas (antes do objeto de regras) guardavam as escolhas de partida soltas. */
const legacyRules=o=>({name:o.name,crest:o.crest,color:o.color,form:o.form,bots:o.opps,diff:o.diff,pace:o.speed,budget:o.budget,inc:o.inc,dur:o.dur});
