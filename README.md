# Football Auction

Leilão de jogadores de futebol contra bots. Roda direto no navegador: **abra `index.html`** (não precisa de servidor nem de internet).

https://gwxbontempo.github.io/Football-Auction/

## Estrutura

```
index.html        casca da página (a ordem dos <script> importa)
i18n.js           idiomas, traduções, preferência persistente e formatação local
style.css         visual responsivo
database.js       DADOS: jogadores, goleiros e bandeiras  ← é o arquivo que você edita para mudar o elenco
  util.js         utilidades e aleatoriedade com semente (makeRng / makeStreams)
  rules.js        REGRAS: esquema único (RULES_SCHEMA), validação (normalizeRules) e listas de opções
  catalog.js      posições, formações, encaixe de posição (fit), preço de referência e montagem do catálogo (CAT)
  storage.js      preferências, histórico e save por IDs (packGame / unpackGame), com migração de saves antigos
  scoring.js      como um elenco é avaliado (modo "média")
  engine.js       motor do leilão: estado (G), lances, saldo e reserva, fila, rodada final, passo de tempo
  ai.js           bots: perfis de dificuldade (DP), personalidades e decisões
  ui.js           menu, como jogar, histórico, configurações, nova partida, efeitos
  arena.js        tela do leilão e resultado final
  main.js         teclado, loop de passo fixo e inicialização
tests/            suíte de testes (node tests/run.js)
```

Dependência entre camadas (só para a direita): `util → rules → catalog → storage → scoring → engine → ai → ui → arena → main`.
O **motor não toca na tela**: avisa a interface por uma fila de eventos (`EV`) e pela flag `dirty`.

## Os três pilares

**Save e desempenho.** O save guarda só **IDs** de jogador (ex.: `virgil-van-dijk-1991`) e os preços, nunca o jogador inteiro.
Fica em poucos KB e é gravado no máximo a cada ~0,5 s (e na hora em pausas, fim de leilão e ao sair da página).
Os IDs vêm do nome + ano de nascimento, então reordenar ou acrescentar jogadores em `database.js` **não quebra** saves antigos.
Saves do formato antigo (v1) são migrados ao abrir.

**Aleatoriedade com semente.** Nada na lógica usa `Math.random`: a fila, a escolha dos bots e todas as decisões deles saem de
`G.rng` (dois fluxos independentes: `queue` e `ai`), cujo estado também vai no save. O loop usa **passo fixo de 50 ms**.
Resultado: mesma semente + mesmas jogadas = mesma partida, em qualquer computador. A semente aparece no resultado final
e pode ser digitada em *Nova partida → Avançado*.

**Regras.** Uma partida é descrita por um único objeto (`G.rules`). Está tudo declarado em `RULES_SCHEMA` (`js/rules.js`):
formação, orçamento, incremento, duração, preço inicial, número de bots, dificuldade, personalidades, ritmo, rodada final,
corte da fila e semente. Para criar uma regra nova: (1) acrescente-a ao `RULES_SCHEMA`, (2) leia `G.rules.<nome>` no motor,
(3) exponha na tela se quiser. Validação, valores padrão, limites e migração de preferências já funcionam.

## Mexendo na base de jogadores

Formato de uma linha em `RAW` (jogador de linha) — `RAW_GK` é igual, com atributos de goleiro:

```
Nome|País|AnoNasc|Clube|Posição|Secundária|Velocidade,Finalização,Passe,Drible,Defesa,Físico
```

Ao abrir o jogo, cada linha é validada. Erros (campo faltando, atributo fora de 0–100, posição inválida, **país sem bandeira**)
ficam em `CAT.errors` e são checados pelos testes. Para um país novo, acrescente-o ao `ISO` no topo de `database.js`.

## Testes

```
node tests/run.js
```

Sem instalar nada (Node 16+). Cobrem: catálogo, regras, reprodutibilidade por semente, salvar/retomar com resultado idêntico,
migração de save antigo, saves corrompidos, todas as formações × 1/3/5 bots, rodada final, reserva de saldo, Sniper e as telas.
Antes de mexer no motor, rode; depois de mexer, rode de novo.


## Idiomas / Internationalization

O jogo oferece Português (Brasil), English, Español, Français, Deutsch e Italiano.
O idioma pode ser alterado no menu, nas configurações, durante o leilão e na tela de resultado.
A escolha fica salva localmente no navegador e não altera saves, regras, semente, fila de jogadores ou decisões da IA.
O português é o idioma de fallback. A formatação numérica acompanha o idioma selecionado; os valores continuam expressos em M$.
As traduções ficam centralizadas em `i18n.js` para facilitar revisão e expansão.
