'use strict';
/* ============================================================
   PONTUAÇÃO — como um elenco é avaliado no fim da partida (modo "média").
   Separado do motor para que outros modos (ex.: simulação de jogos) entrem sem mexer no leilão.
   ============================================================ */
/* Nota efetiva = nota geral × encaixe da função (100% na principal, 95% na secundária, tabela HYB nas híbridas). */
function effOvr(p,r){return Math.round(p.ovr*fit(p,r))}
function score(pt){
  const R_=roles(),sec={},ef=R_.map((r,i)=>{
    const s=pt.squad[pt.sl[i]];
    return s?effOvr(s.p,r):35; // vaga vazia reduz a qualidade do elenco
  });
  for(const k in SECT){
    const v=ef.filter((e,i)=>SECT[k].includes(R_[i]));
    sec[k]=v.length?v.reduce((a,b)=>a+b,0)/v.length:35;
  }
  const avg=ef.length?ef.reduce((a,b)=>a+b,0)/ef.length:0;
  const vals=Object.values(sec),mean=vals.reduce((a,b)=>a+b,0)/Math.max(1,vals.length);
  const variance=vals.reduce((s,v)=>s+Math.pow(v-mean,2),0)/Math.max(1,vals.length);
  // Dispersão moderada entre setores: evita que um único setor muito fraco passe despercebido.
  const bal=cl(100-Math.sqrt(variance)*1.35,0,100);
  // Índice de valor: compara cada preço pago com a referência estimada do próprio jogador.
  // 100 = pagou o preço de referência; acima de 100 = boa compra; abaixo = sobrepreço.
  const ratios=pt.squad.map(s=>{
    const price=Math.max(.5,Number(s.price)||.5),ref=Math.max(.5,Number(s.p&&s.p.ref)||.5);
    return cl((ref/price)*100,35,120);
  });
  const cb=ratios.length?ratios.reduce((a,b)=>a+b,0)/ratios.length:0;
  const completeness=cl((pt.squad.length/Math.max(1,pt.sl.length))*100,0,100);
  // Nota final: qualidade 78%, equilíbrio 12%, custo-benefício 10%.
  const sc=cl(avg*.78+bal*.12+cb*.10,0,100);
  return{avg,sec,bal,cb,sc,completeness};
}
