'use strict';
/* ============================================================
   INTERNATIONALIZATION — language preference, safe translation
   and locale-aware number formatting. Portuguese is the source.
   ============================================================ */
const LANG_KEY='fa_lang_v1';
const LANGS={
  'pt-BR':{name:'Português',native:'Português'},
  en:{name:'English',native:'English'},es:{name:'Español',native:'Español'},
  fr:{name:'Français',native:'Français'},de:{name:'Deutsch',native:'Deutsch'},
  it:{name:'Italiano',native:'Italiano'}
};
const LANG_LOCALE={'pt-BR':'pt-BR',en:'en-US',es:'es-ES',fr:'fr-FR',de:'de-DE',it:'it-IT'};
function readLang(){
  try{const v=localStorage.getItem(LANG_KEY);return LANGS[v]?v:'pt-BR'}catch(e){return'pt-BR'}
}
let LANG=readLang();
const I18N={
'Nova partida':['New game','Nueva partida','Nouvelle partie','Neues Spiel','Nuova partita'],
'Continuar partida':['Continue game','Continuar partida','Continuer la partie','Spiel fortsetzen','Continua partita'],
'Partida salva':['Saved game','Partida guardada','Partie sauvegardée','Gespeichertes Spiel','Partita salvata'],
'Nenhuma partida salva':['No saved game','No hay partida guardada','Aucune partie sauvegardée','Kein gespeichertes Spiel','Nessuna partita salvata'],
'Como jogar':['How to play','Cómo jugar','Comment jouer','Spielanleitung','Come giocare'],
'Histórico':['History','Historial','Historique','Verlauf','Cronologia'],
'Configurações':['Settings','Configuración','Paramètres','Einstellungen','Impostazioni'],
'Apagar save':['Delete save','Borrar partida','Supprimer la sauvegarde','Spielstand löschen','Elimina salvataggio'],
'Dispute craques em leilões contra a IA e monte o melhor elenco. Economia 100% fictícia.':['Bid for star players against AI and build the best squad. 100% fictional economy.','Ficha por estrellas contra la IA y arma la mejor plantilla. Economía 100 % ficticia.','Enchérissez contre l’IA pour recruter des stars et bâtir la meilleure équipe. Économie 100 % fictive.','Biete gegen die KI auf Topspieler und stelle das beste Team zusammen. 100 % fiktive Wirtschaft.','Fai offerte contro l’IA per acquistare campioni e costruire la migliore rosa. Economia 100% fittizia.'],
'jogadores reais · notas e atributos são estimativas não oficiais · sem fotos nem escudos':['real players · ratings and attributes are unofficial estimates · no photos or crests','jugadores reales · las valoraciones y atributos son estimaciones no oficiales · sin fotos ni escudos','vrais joueurs · notes et attributs estimés non officiellement · sans photos ni écussons','echte Spieler · Bewertungen und Attribute sind inoffizielle Schätzungen · ohne Fotos oder Wappen','giocatori reali · valutazioni e attributi sono stime non ufficiali · senza foto né stemmi'],
'Voltar':['Back','Volver','Retour','Zurück','Indietro'],
'Menu':['Menu','Menú','Menu','Menü','Menu'],
'Cancelar':['Cancel','Cancelar','Annuler','Abbrechen','Annulla'],
'Limpar':['Clear','Limpiar','Effacer','Leeren','Pulisci'],
'Um por vez':['One at a time','Uno a la vez','Un joueur à la fois','Einer nach dem anderen','Uno alla volta'],
'Cada jogador vai a leilão. O vencedor paga o lance e entra no seu elenco.':['Each player goes to auction. The winner pays the bid and adds the player to their squad.','Cada jugador sale a subasta. El ganador paga la oferta y suma al jugador a su plantilla.','Chaque joueur est mis aux enchères. Le gagnant paie l’offre et recrute le joueur.','Jeder Spieler wird versteigert. Der Gewinner zahlt das Gebot und nimmt ihn in den Kader auf.','Ogni giocatore va all’asta. Il vincitore paga l’offerta e lo aggiunge alla rosa.'],
'Dê lances':['Place bids','Haz ofertas','Enchérir','Gebote abgeben','Fai offerte'],
'Use os botões de valor ou digite outro. Cada lance recarrega o cronômetro (mínimo de 6s).':['Use the bid buttons or enter another amount. Each bid resets the timer (minimum 6s).','Usa los botones de oferta o introduce otro importe. Cada oferta reinicia el cronómetro (mínimo 6 s).','Utilisez les boutons d’enchère ou saisissez un autre montant. Chaque enchère réinitialise le chrono (minimum 6 s).','Nutze die Gebotsschaltflächen oder gib einen anderen Betrag ein. Jedes Gebot setzt den Timer zurück (mindestens 6 s).','Usa i pulsanti di offerta o inserisci un altro importo. Ogni offerta azzera il timer (minimo 6 s).'],
'Cuide do saldo':['Manage your budget','Controla tu presupuesto','Gérez votre budget','Achte auf dein Budget','Gestisci il budget'],
'Posições limitadas':['Limited positions','Posiciones limitadas','Postes limités','Begrenzte Positionen','Ruoli limitati'],
'Reorganize':['Rearrange','Reorganiza','Réorganiser','Neu aufstellen','Riorganizza'],
'Posição secundária':['Secondary position','Posición secundaria','Poste secondaire','Nebenposition','Posizione secondaria'],
'Funções híbridas':['Hybrid roles','Funciones híbridas','Rôles hybrides','Hybridpositionen','Ruoli ibridi'],
'Rodada final':['Final round','Ronda final','Tour final','Letzte Runde','Turno finale'],
'Resultado':['Result','Resultado','Résultat','Ergebnis','Risultato'],
'Funções híbridas':['Hybrid roles','Funciones híbridas','Rôles hybrides','Hybridpositionen','Ruoli ibridi'],
'Rivais':['Opponents','Rivales','Adversaires','Gegner','Avversari'],
'Atalhos (computador)':['Keyboard shortcuts','Atajos (ordenador)','Raccourcis clavier','Tastenkürzel','Scorciatoie da tastiera'],
'Jogadores são reais, mas notas e atributos são estimativas não oficiais; clubes refletem o conhecimento do autor e podem estar desatualizados.':['Players are real, but ratings and attributes are unofficial estimates; club affiliations reflect the author’s knowledge and may be outdated.','Los jugadores son reales, pero las valoraciones y atributos son estimaciones no oficiales; los clubes reflejan el conocimiento del autor y pueden estar desactualizados.','Les joueurs sont réels, mais les notes et attributs sont des estimations non officielles ; les clubs reflètent les connaissances de l’auteur et peuvent être obsolètes.','Die Spieler sind real, aber Bewertungen und Attribute sind inoffizielle Schätzungen; Vereinszugehörigkeiten beruhen auf dem Kenntnisstand des Autors und können veraltet sein.','I giocatori sono reali, ma valutazioni e attributi sono stime non ufficiali; i club riflettono le conoscenze dell’autore e potrebbero non essere aggiornati.'],
'Cor do tema':['Theme color','Color del tema','Couleur du thème','Designfarbe','Colore del tema'],
'muda o visual todo':['changes the entire look','cambia todo el aspecto','modifie toute l’apparence','ändert das gesamte Erscheinungsbild','cambia tutto l’aspetto'],
'Ritmo dos adversários':['Opponent pace','Ritmo de los rivales','Rythme des adversaires','Tempo der Gegner','Ritmo degli avversari'],
'tempo que os bots levam para reagir a um lance':['how long bots take to react to a bid','tiempo que tardan los bots en reaccionar a una oferta','temps de réaction des bots à une enchère','Reaktionszeit der Bots auf ein Gebot','tempo impiegato dai bot per reagire a un’offerta'],
'Som':['Sound','Sonido','Son','Ton','Audio'],
'Ligado':['On','Activado','Activé','Ein','Attivo'],
'Desligado':['Off','Desactivado','Désactivé','Aus','Disattivato'],
'Animações':['Animations','Animaciones','Animations','Animationen','Animazioni'],
'Ligadas':['On','Activadas','Activées','Ein','Attive'],
'Reduzidas':['Reduced','Reducidas','Réduites','Reduziert','Ridotte'],
'Acelerar quando eu estiver fora do leilão':['Speed up when I am out of the auction','Acelerar cuando esté fuera de la subasta','Accélérer lorsque je ne participe pas à l’enchère','Beschleunigen, wenn ich nicht mitbiete','Accelera quando non partecipo all’asta'],
'depois de passar ou sem vaga/saldo':['after passing or when no slot/budget is available','después de pasar o sin puesto/presupuesto','après avoir passé ou sans place/budget','nach dem Aussteigen oder ohne Platz/Budget','dopo aver passato o senza posto/budget'],
'Sim':['Yes','Sí','Oui','Ja','Sì'],'Não':['No','No','Non','Nein','No'],
'Seu clube':['Your club','Tu club','Votre club','Dein Verein','Il tuo club'],
'Nome do dirigente':['Manager name','Nombre del mánager','Nom du manager','Managername','Nome del manager'],
'Brasão':['Crest','Escudo','Écusson','Wappen','Stemma'],
'Cor':['Color','Color','Couleur','Farbe','Colore'],
'Adversários':['Opponents','Rivales','Adversaires','Gegner','Avversari'],
'Quantidade':['Quantity','Cantidad','Nombre','Anzahl','Quantità'],
'Dificuldade':['Difficulty','Dificultad','Difficulté','Schwierigkeit','Difficoltà'],
'Regras do leilão':['Auction rules','Reglas de la subasta','Règles des enchères','Auktionsregeln','Regole dell’asta'],
'Formação':['Formation','Formación','Formation','Formation','Modulo'],
'híbrida':['hybrid','híbrida','hybride','Hybrid','ibrida'],
'Orçamento':['Budget','Presupuesto','Budget','Budget','Budget'],
'Incremento mínimo':['Minimum increment','Incremento mínimo','Incrément minimum','Mindestschritt','Incremento minimo'],
'Duração do leilão':['Auction duration','Duración de la subasta','Durée des enchères','Auktionsdauer','Durata dell’asta'],
'Elenco fixo de 11 jogadores. As posições da formação têm vagas limitadas. Se sobrarem vagas no fim da fila, há uma rodada final só com jogadores dessas posições.':['Fixed squad of 11 players. Formation positions have limited slots. If slots remain open at the end of the queue, a final round brings back only players for those positions.','Plantilla fija de 11 jugadores. Las posiciones de la formación tienen plazas limitadas. Si quedan plazas libres al final de la cola, habrá una ronda final solo con jugadores de esas posiciones.','Effectif fixe de 11 joueurs. Les postes de la formation ont un nombre de places limité. Si des places restent libres à la fin de la file, un tour final ne reprend que les joueurs correspondant à ces postes.','Fester Kader mit 11 Spielern. Für jede Position gibt es begrenzte Plätze. Bleiben am Ende der Warteschlange Plätze frei, kommen in einer letzten Runde nur Spieler für diese Positionen zurück.','Rosa fissa di 11 giocatori. I ruoli del modulo hanno posti limitati. Se alla fine della coda restano posti liberi, un turno finale ripropone solo i giocatori adatti a quei ruoli.'],
'Avançado':['Advanced','Avanzado','Avancé','Erweitert','Avanzate'],
'Pré-visualização':['Preview','Vista previa','Aperçu','Vorschau','Anteprima'],
'Rodada final':['Final round','Ronda final','Tour final','Letzte Runde','Turno finale'],
'repescagem das posições que faltarem':['re-auction for positions still unfilled','repesca de las posiciones que falten','repêchage pour les postes encore vacants','Nachauktion für noch offene Positionen','ripescaggio dei ruoli ancora scoperti'],
'Ligada':['On','Activada','Activée','Ein','Attiva'],
'Desligada':['Off','Desactivada','Désactivée','Aus','Disattivata'],
'aleatória':['random','aleatoria','aléatoire','zufällig','casuale'],
'vazio = aleatória · a mesma semente gera a mesma fila e os mesmos adversários':['empty = random · the same seed creates the same queue and opponents','vacío = aleatoria · la misma semilla genera la misma cola y los mismos rivales','vide = aléatoire · la même graine génère la même file et les mêmes adversaires','leer = zufällig · derselbe Seed erzeugt dieselbe Warteschlange und dieselben Gegner','vuoto = casuale · lo stesso seed genera la stessa coda e gli stessi avversari'],
'Começar leilão':['Start auction','Comenzar subasta','Lancer les enchères','Auktion starten','Avvia asta'],
'Você':['You','Tú','Vous','Du','Tu'],
'Você venceu!':['You won!','¡Has ganado!','Vous avez gagné !','Du hast gewonnen!','Hai vinto!'],
'Você ficou em ':['You finished in ','Has quedado en el ','Vous avez terminé à la ','Du belegst Platz ','Sei arrivato al '],
'Jogar de novo':['Play again','Jugar de nuevo','Rejouer','Erneut spielen','Gioca di nuovo'],
'Semente':['Seed','Semilla','Graine','Seed','Seme'],
'Nova partida':['New game','Nueva partida','Nouvelle partie','Neues Spiel','Nuova partita'],
'Seu orçamento':['Your budget','Tu presupuesto','Votre budget','Dein Budget','Il tuo budget'],
'Gasto':['Spent','Gastado','Dépensé','Ausgegeben','Speso'],
'Vagas':['Slots','Plazas','Places','Plätze','Posti'],
'Lance máx.':['Max bid','Oferta máx.','Enchère max.','Max. Gebot','Offerta max.'],
'Faltam':['Needed','Faltan','Manquants','Fehlen','Mancano'],
'Seu elenco':['Your squad','Tu plantilla','Votre équipe','Dein Kader','La tua rosa'],
'Lances e contratações':['Bids and signings','Ofertas y fichajes','Enchères et recrutements','Gebote und Transfers','Offerte e acquisti'],
'Sem lances ainda.':['No bids yet.','Aún no hay ofertas.','Aucune enchère pour le moment.','Noch keine Gebote.','Ancora nessuna offerta.'],
'Tempo restante':['Time remaining','Tiempo restante','Temps restant','Verbleibende Zeit','Tempo rimanente'],
'Leilão encerrado':['Auction ended','Subasta finalizada','Enchères terminées','Auktion beendet','Asta conclusa'],
'Outro valor (M$)':['Other amount (M$)','Otro importe (M$)','Autre montant (M$)','Anderer Betrag (M$)','Altro importo (M$)'],
'Dar lance':['Bid','Ofertar','Enchérir','Bieten','Fai un’offerta'],
'Passar':['Pass','Pasar','Passer','Passen','Passa'],
'Próximo jogador':['Next player','Siguiente jugador','Joueur suivant','Nächster Spieler','Prossimo giocatore'],
'Pausado':['Paused','En pausa','En pause','Pausiert','In pausa'],
'O cronômetro está parado.':['The timer is stopped.','El cronómetro está detenido.','Le chronomètre est arrêté.','Der Timer ist angehalten.','Il cronometro è fermo.'],
'Continuar':['Resume','Continuar','Continuer','Fortsetzen','Riprendi'],
'Sair para o menu':['Exit to menu','Salir al menú','Quitter vers le menu','Zum Menü','Esci al menu'],
'Preço inicial':['Starting price','Precio inicial','Prix de départ','Startpreis','Prezzo iniziale'],
'Maior lance':['Highest bid','Oferta más alta','Enchère la plus élevée','Höchstes Gebot','Offerta più alta'],
'Referência':['Reference','Referencia','Référence','Referenz','Riferimento'],
'da referência':['of reference','de referencia','de la référence','des Referenzpreises','del riferimento'],
'A seguir':['Up next','A continuación','Ensuite','Als Nächstes','A seguire'],
'Vaga livre:':['Available slot:','Puesto libre:','Place libre :','Freier Platz:','Posto libero:'],
'Sem vaga para':['No slot for','Sin puesto para','Pas de place pour','Kein Platz für','Nessun posto per'],
'Próximo mínimo':['Next minimum','Próximo mínimo','Minimum suivant','Nächstes Minimum','Prossimo minimo'],
'lance':['bid','oferta','enchère','Gebot','offerta'],
'lances':['bids','ofertas','enchères','Gebote','offerte'],
'VENDIDO':['SOLD','VENDIDO','VENDU','VERKAUFT','VENDUTO'],
'SEM COMPRADOR':['UNSOLD','SIN COMPRADOR','INVENDU','UNVERKAUFT','INVENDUTO'],
'Ninguém deu lance por':['No one bid for','Nadie ofertó por','Personne n’a enchéri pour','Niemand bot für','Nessuno ha fatto offerte per'],
'levou':['won','se llevó','a remporté','gewonnen','ha vinto'],
'líder':['leading','líder','en tête','führend','in testa'],
'saiu':['out','se retiró','retiré','ausgestiegen','fuori'],
'completo':['full','completa','complet','voll','completa'],
'sem vaga':['no slot','sin plaza','pas de place','kein Platz','senza posto'],
'sem verba':['out of budget','sin presupuesto','hors budget','kein Budget','senza budget'],
'à espreita':['waiting','al acecho','à l’affût','auf der Lauer','in agguato'],
'pensando':['thinking','pensando','réfléchit','überlegt','sta pensando'],
'na disputa':['bidding','en la puja','en lice','im Bieterverfahren','in gara'],
'Seu elenco ·':['Your squad ·','Tu plantilla ·','Votre équipe ·','Dein Kader ·','La tua rosa ·'],
'Adversários':['Opponents','Rivales','Adversaires','Gegner','Avversari'],
'Rodada final! Só jogadores das posições que ainda faltam.':['Final round! Only players for positions still needed.','¡Ronda final! Solo jugadores de las posiciones que aún faltan.','Tour final ! Uniquement les joueurs correspondant aux postes encore vacants.','Letzte Runde! Nur Spieler für noch offene Positionen.','Turno finale! Solo giocatori per i ruoli ancora scoperti.'],
'Você lidera este leilão. Aguarde os rivais.':['You are leading this auction. Wait for the opponents.','Lideras esta subasta. Espera a los rivales.','Vous êtes en tête de cette enchère. Attendez les adversaires.','Du führst diese Auktion an. Warte auf die Gegner.','Sei in testa a quest’asta. Attendi gli avversari.'],
'Você lidera este leilão, não pode passar.':['You are leading this auction and cannot pass.','Lideras esta subasta y no puedes pasar.','Vous êtes en tête de cette enchère et ne pouvez pas passer.','Du führst diese Auktion an und kannst nicht passen.','Sei in testa a quest’asta e non puoi passare.'],
'Você desistiu':['You passed','Te retiraste','Vous avez passé','Du hast gepasst','Hai passato'],
'Esse jogador não pode atuar nessa posição.':['This player cannot play in that position.','Este jugador no puede jugar en esa posición.','Ce joueur ne peut pas jouer à ce poste.','Dieser Spieler kann diese Position nicht spielen.','Questo giocatore non può giocare in quel ruolo.'],
'Pausar':['Pause','Pausar','Pause','Pause','Pausa'],
'Som (M)':['Sound (M)','Sonido (M)','Son (M)','Ton (M)','Audio (M)'],
'Tempo':['Time','Tiempo','Temps','Zeit','Tempo'],
'Goleiro':['Goalkeeper','Portero','Gardien','Torwart','Portiere'],
'Zagueiro':['Centre-back','Central','Défenseur central','Innenverteidiger','Difensore centrale'],
'Lateral dir.':['Right-back','Lateral derecho','Arrière droit','Rechter Verteidiger','Terzino destro'],
'Lateral esq.':['Left-back','Lateral izquierdo','Arrière gauche','Linker Verteidiger','Terzino sinistro'],
'Volante':['Defensive midfielder','Mediocentro defensivo','Milieu défensif','Defensives Mittelfeld','Mediano difensivo'],
'Meia':['Midfielder','Centrocampista','Milieu','Mittelfeldspieler','Centrocampista'],
'Meia-atacante':['Attacking midfielder','Mediapunta','Milieu offensif','Offensiver Mittelfeldspieler','Trequartista'],
'Ponta dir.':['Right winger','Extremo derecho','Ailier droit','Rechter Flügelspieler','Ala destro'],
'Ponta esq.':['Left winger','Extremo izquierdo','Ailier gauche','Linker Flügelspieler','Ala sinistro'],
'Atacante':['Striker','Delantero','Attaquant','Stürmer','Attaccante'],
'Ala esq.':['Left wing-back','Carrilero izquierdo','Piston gauche','Linker Schienenspieler','Esterno sinistro'],
'Ala dir.':['Right wing-back','Carrilero derecho','Piston droit','Rechter Schienenspieler','Esterno destro'],
'Segundo atacante':['Second striker','Segundo delantero','Second attaquant','Zweiter Stürmer','Seconda punta'],
'GOL':['GK','POR','GB','TW','POR'],'ZAG':['CB','DFC','DC','IV','DC'],'Goleiro':['Goalkeeper','Portero','Gardien','Torwart','Portiere'],
'Defesa':['Defence','Defensa','Défense','Abwehr','Difesa'],'Meio-campo':['Midfield','Mediocampo','Milieu','Mittelfeld','Centrocampo'],'Ataque':['Attack','Ataque','Attaque','Angriff','Attacco'],
'Finalização':['Finishing','Finalización','Finition','Abschluss','Finalizzazione'],
'Passe':['Passing','Pase','Passe','Passspiel','Passaggio'],
'Drible':['Dribbling','Regate','Dribble','Dribbling','Dribbling'],
'Defesa':['Defending','Defensa','Défense','Verteidigung','Difesa'],
'Físico':['Physical','Físico','Physique','Physis','Fisico'],
'Velocidade':['Pace','Velocidad','Vitesse','Tempo','Velocità'],
'Reflexos':['Reflexes','Reflejos','Réflexes','Reflexe','Riflessi'],
'Mergulho':['Diving','Estirada','Plongeon','Hechten','Tuffo'],
'Firmeza':['Handling','Seguridad','Prise de balle','Fangsicherheit','Presa'],
'Posicionamento':['Positioning','Colocación','Placement','Stellungsspiel','Posizionamento'],
'Reposição':['Distribution','Distribución','Relance','Abwurf','Rinvio'],
'Nome do dirigente':['Manager name','Nombre del mánager','Nom du manager','Managername','Nome del manager'],
'Melhor compra:':['Best signing:','Mejor fichaje:','Meilleur recrutement :','Bester Kauf:','Miglior acquisto:'],
'Mais caro p/ o valor:':['Most overpriced:','Más caro para su valor:','Le plus surpayé :','Teuerster Fehlkauf:','Più pagato rispetto al valore:'],
'Setor mais forte:':['Strongest area:','Sector más fuerte:','Secteur le plus fort :','Stärkster Bereich:','Settore più forte:'],
'mais fraco:':['weakest:','más débil:','le plus faible :','schwächster:','più debole:'],
'Saldo preservado: não há punição automática por economizar.':['Budget preserved: there is no automatic penalty for saving money.','Presupuesto conservado: no hay penalización automática por ahorrar.','Budget préservé : aucune pénalité automatique en cas d’économie.','Budget geschont: Sparen wird nicht automatisch bestraft.','Budget conservato: non c’è penalità automatica per il risparmio.'],
'Boa utilização do orçamento.':['Good use of the budget.','Buen uso del presupuesto.','Bonne utilisation du budget.','Gute Budgetnutzung.','Buon utilizzo del budget.'],
'Nota = 78% qualidade + 12% equilíbrio + 10% custo-benefício.':['Score = 78% quality + 12% balance + 10% value for money.','Puntuación = 78% calidad + 12% equilibrio + 10% relación calidad-precio.','Note = 78 % qualité + 12 % équilibre + 10 % rapport qualité-prix.','Wertung = 78 % Qualität + 12 % Ausgewogenheit + 10 % Preis-Leistung.','Punteggio = 78% qualità + 12% equilibrio + 10% rapporto qualità-prezzo.'],
'Começar':['Start','Comenzar','Commencer','Starten','Inizia'],
'Substituir a partida salva?':['Replace saved game?','¿Reemplazar la partida guardada?','Remplacer la partie sauvegardée ?','Gespeichertes Spiel ersetzen?','Sostituire la partita salvata?'],
'Já existe uma partida salva. Começar uma nova apaga a anterior.':['A saved game already exists. Starting a new one will delete it.','Ya existe una partida guardada. Empezar otra eliminará la anterior.','Une partie est déjà sauvegardée. En commencer une nouvelle la supprimera.','Es gibt bereits einen Spielstand. Ein neues Spiel löscht ihn.','Esiste già una partita salvata. Iniziarne una nuova eliminerà quella precedente.'],
'Começar nova':['Start new','Empezar nueva','Commencer une nouvelle','Neues Spiel starten','Inizia nuova'],
'Apagar a partida salva?':['Delete saved game?','¿Borrar la partida guardada?','Supprimer la partie sauvegardée ?','Gespeichertes Spiel löschen?','Eliminare la partita salvata?'],
'Isso não pode ser desfeito.':['This cannot be undone.','Esto no se puede deshacer.','Cette action est irréversible.','Das kann nicht rückgängig gemacht werden.','Questa operazione non può essere annullata.'],
'Partida salva apagada.':['Saved game deleted.','Partida guardada eliminada.','Partie sauvegardée supprimée.','Spielstand gelöscht.','Partita salvata eliminata.'],
'Nenhuma partida salva.':['No saved game.','No hay partida guardada.','Aucune partie sauvegardée.','Kein gespeichertes Spiel.','Nessuna partita salvata.'],
'Limpar o histórico?':['Clear history?','¿Borrar el historial?','Effacer l’historique ?','Verlauf löschen?','Cancellare la cronologia?'],
'Todas as partidas concluídas serão removidas.':['All completed games will be removed.','Se eliminarán todas las partidas terminadas.','Toutes les parties terminées seront supprimées.','Alle abgeschlossenen Spiele werden entfernt.','Tutte le partite completate verranno rimosse.'],
'Nenhuma partida concluída ainda.':['No completed games yet.','Todavía no hay partidas terminadas.','Aucune partie terminée pour le moment.','Noch keine abgeschlossenen Spiele.','Nessuna partita completata.'],
'Resultado final':['Final result','Resultado final','Résultat final','Endergebnis','Risultato finale'],
'Jogar':['Play','Jugar','Jouer','Spielen','Gioca'],
'Você lidera este leilão. Aguarde os rivais.':['You are leading this auction. Wait for the opponents.','Lideras esta subasta. Espera a los rivales.','Vous êtes en tête de cette enchère. Attendez les adversaires.','Du führst diese Auktion an. Warte auf die Gegner.','Sei in testa a quest’asta. Attendi gli avversari.']
};

/* Additional auction, results, and feedback vocabulary. */
Object.assign(I18N,{
'Aguardando o primeiro lance…':['Waiting for the first bid…','Esperando la primera oferta…','En attente de la première enchère…','Warte auf das erste Gebot…','In attesa della prima offerta…'],
'anos':['years','años','ans','Jahre','anni'],
'Jogador':['Player','Jugador','Joueur','Spieler','Giocatore'],
'Rodada final':['Final round','Ronda final','Tour final','Letzte Runde','Turno finale'],
'Jogadores':['Players','Jugadores','Joueurs','Spieler','Giocatori'],
'contratados':['signed','contratados','recrutés','verpflichtet','acquistati'],
'Você (você)':['You','Tú','Vous','Du','Tu'],
'Seu elenco':['Your squad','Tu plantilla','Votre équipe','Dein Kader','La tua rosa'],
'Toque num jogador e depois noutra posição para movê-lo ou trocar. Fora da posição principal o jogador perde parte da nota (secundária: 95%; funções híbridas: ver regras). A bolinha já mostra a nota efetiva.':['Tap a player and then another position to move or swap them. Outside their primary position, a player loses part of their rating (secondary: 95%; hybrid roles: see rules). The circle already shows the effective rating.','Toca a un jugador y luego otra posición para moverlo o intercambiarlo. Fuera de su posición principal, pierde parte de su valoración (secundaria: 95 %; roles híbridos: consulta las reglas). El círculo ya muestra la valoración efectiva.','Touchez un joueur puis un autre poste pour le déplacer ou l’échanger. Hors de son poste principal, sa note est réduite (secondaire : 95 % ; rôles hybrides : voir les règles). Le cercle affiche déjà la note effective.','Tippe auf einen Spieler und dann auf eine andere Position, um ihn zu verschieben oder zu tauschen. Außerhalb seiner Hauptposition sinkt seine Bewertung (Nebenposition: 95 %; Hybridrollen: siehe Regeln). Der Kreis zeigt bereits die effektive Bewertung.','Tocca un giocatore e poi un’altra posizione per spostarlo o scambiarlo. Fuori dal ruolo principale, la valutazione diminuisce (secondario: 95%; ruoli ibridi: vedi regole). Il cerchio mostra già la valutazione effettiva.'],
'Setor mais forte:':['Strongest area:','Sector más fuerte:','Secteur le plus fort :','Stärkster Bereich:','Settore più forte:'],
'Defesa':['Defence','Defensa','Défense','Abwehr','Difesa'],
'Meio-campo':['Midfield','Mediocampo','Milieu','Mittelfeld','Centrocampo'],
'Ataque':['Attack','Ataque','Attaque','Angriff','Attacco'],
'Goleiro':['Goalkeeper','Portero','Gardien','Torwart','Portiere'],
'Você lidera este leilão. Aguarde os rivais.':['You are leading this auction. Wait for the opponents.','Lideras esta subasta. Espera a los rivales.','Vous êtes en tête de cette enchère. Attendez les adversaires.','Du führst diese Auktion an. Warte auf die Gegner.','Sei in testa a quest’asta. Attendi gli avversari.'],
'Fácil':['Easy','Fácil','Facile','Einfach','Facile'],
'Médio':['Medium','Medio','Moyen','Mittel','Medio'],
'Difícil':['Hard','Difícil','Difficile','Schwer','Difficile'],
'Leilão encerrado':['Auction ended','Subasta finalizada','Enchères terminées','Auktion beendet','Asta conclusa'],
'Preço inicial':['Starting price','Precio inicial','Prix de départ','Startpreis','Prezzo iniziale'],
'Maior lance':['Highest bid','Oferta más alta','Enchère la plus élevée','Höchstes Gebot','Offerta più alta'],
'Próximo mínimo':['Next minimum','Próximo mínimo','Minimum suivant','Nächstes Minimum','Prossimo minimo'],
'Pausado':['Paused','En pausa','En pause','Pausiert','In pausa'],
'Resultado final ·':['Final result ·','Resultado final ·','Résultat final ·','Endergebnis ·','Risultato finale ·'],
'Jogar de novo':['Play again','Jugar de nuevo','Rejouer','Erneut spielen','Gioca di nuovo'],
'Nova partida':['New game','Nueva partida','Nouvelle partie','Neues Spiel','Nuova partita'],
'Gasto':['Spent','Gastado','Dépensé','Ausgegeben','Speso'],
'saldo':['balance','saldo','solde','Guthaben','saldo'],
'jogadores':['players','jugadores','joueurs','Spieler','giocatori'],
'Melhor compra:':['Best signing:','Mejor fichaje:','Meilleur recrutement :','Bester Kauf:','Miglior acquisto:'],
'Mais caro p/ o valor:':['Most overpriced:','Más caro para su valor:','Le plus surpayé :','Teuerster Fehlkauf:','Più pagato rispetto al valore:'],
'Boa utilização do orçamento.':['Good use of the budget.','Buen uso del presupuesto.','Bonne utilisation du budget.','Gute Budgetnutzung.','Buon utilizzo del budget.'],
'Setor mais forte:':['Strongest area:','Sector más fuerte:','Secteur le plus fort :','Stärkster Bereich:','Settore più forte:'],
'mais fraco:':['weakest:','más débil:','le plus faible :','schwächster:','più debole:']
});


Object.assign(I18N,{
'Você só pode dar lances que deixem dinheiro para completar as vagas restantes: o jogo reserva o menor preço inicial ainda disponível para cada posição que falta.':['You can only bid if you keep enough money to fill the remaining slots: the game reserves the lowest available starting price for each missing position.','Solo puedes pujar si conservas dinero suficiente para completar las plazas restantes: el juego reserva el precio inicial disponible más bajo para cada posición que falta.','Vous ne pouvez enchérir que si vous gardez assez d’argent pour remplir les places restantes : le jeu réserve le prix de départ disponible le plus bas pour chaque poste manquant.','Du kannst nur bieten, wenn genug Geld für die verbleibenden Plätze übrig bleibt: Das Spiel reserviert den niedrigsten verfügbaren Startpreis für jede noch offene Position.','Puoi fare offerte solo se mantieni denaro sufficiente per completare i posti rimanenti: il gioco riserva il prezzo iniziale disponibile più basso per ogni ruolo mancante.'],
'Cada posição da formação tem vagas. Sem vaga livre, não dá para dar lance naquele jogador.':['Each formation position has a limited number of slots. If no slot is available, you cannot bid on that player.','Cada posición de la formación tiene plazas limitadas. Si no hay una plaza libre, no puedes pujar por ese jugador.','Chaque poste de la formation dispose d’un nombre limité de places. Sans place libre, vous ne pouvez pas enchérir sur ce joueur.','Für jede Position in der Formation gibt es begrenzte Plätze. Ist kein Platz frei, kannst du nicht auf diesen Spieler bieten.','Ogni ruolo del modulo ha posti limitati. Se non c’è un posto libero, non puoi fare offerte per quel giocatore.'],
'Vários jogadores têm uma posição secundária. Nela, ele rende ':['Many players have a secondary position. In that position, they perform at ','Muchos jugadores tienen una posición secundaria. En ella rinden al ','De nombreux joueurs ont un poste secondaire. À ce poste, ils conservent ','Viele Spieler haben eine Nebenposition. Dort erreichen sie ','Molti giocatori hanno un ruolo secondario. In quel ruolo rendono al '],
'Algumas formações têm vagas de ala (AE/AD) ou de segundo atacante (SA). Nessas vagas entram jogadores de posições diferentes, cada um com um peso sobre o overall. Veja a tabela abaixo.':['Some formations include wing-back (AE/AD) or second-striker (SA) slots. These slots accept players from different positions, each with a specific overall multiplier. See the table below.','Algunas formaciones incluyen puestos de carrilero (AE/AD) o segundo delantero (SA). Admiten jugadores de distintas posiciones, cada uno con un multiplicador de valoración específico. Consulta la tabla.','Certaines formations comportent des postes de piston (AE/AD) ou de second attaquant (SA). Ils acceptent des joueurs de différents postes, avec un coefficient de note propre à chacun. Voir le tableau.','Einige Formationen enthalten Schienenspieler- (AE/AD) oder zweite Stürmer-Positionen (SA). Diese Plätze akzeptieren Spieler verschiedener Positionen mit jeweils eigenem Bewertungsfaktor. Siehe Tabelle.','Alcuni moduli includono ruoli da esterno a tutta fascia (AE/AD) o seconda punta (SA). Questi ruoli accettano giocatori di posizioni diverse, ciascuno con un moltiplicatore specifico. Vedi la tabella.'],
'Acabou a fila e ainda há vagas abertas? Voltam ao leilão os jogadores não vendidos e os que ficaram de fora, só os das posições que ainda faltam.':['Has the queue ended with open slots remaining? Unsold players and players left out return to auction, but only those who fit the positions still needed.','¿Terminó la cola y quedan plazas libres? Los jugadores no vendidos y los que quedaron fuera vuelven a la subasta, solo si encajan en las posiciones pendientes.','La file est terminée et il reste des places vacantes ? Les joueurs invendus et ceux qui n’ont pas été proposés reviennent aux enchères, uniquement pour les postes encore nécessaires.','Ist die Warteschlange beendet und sind noch Plätze frei? Nicht verkaufte und ausgelassene Spieler kommen zurück – aber nur für noch benötigte Positionen.','La coda è terminata ma ci sono ancora posti liberi? I giocatori invenduti e quelli rimasti fuori tornano all’asta, ma solo se adatti ai ruoli ancora necessari.'],
'No fim, o time é avaliado por setor, equilíbrio e custo-benefício.':['At the end, the team is evaluated by area, balance and value for money.','Al final, el equipo se evalúa por sectores, equilibrio y relación calidad-precio.','À la fin, l’équipe est évaluée selon les secteurs, l’équilibre et le rapport qualité-prix.','Am Ende wird das Team nach Mannschaftsteilen, Ausgewogenheit und Preis-Leistung bewertet.','Alla fine, la squadra viene valutata per reparto, equilibrio e rapporto qualità-prezzo.'],
'Partida carregada. O cronômetro está parado.':['Game loaded. The timer is paused.','Partida cargada. El cronómetro está detenido.','Partie chargée. Le chronomètre est en pause.','Spiel geladen. Der Timer ist angehalten.','Partita caricata. Il cronometro è in pausa.'],
'Partida carregada.':['Game loaded.','Partida cargada.','Partie chargée.','Spiel geladen.','Partita caricata.'],
'Uma nova partida começa com as mesmas regras e uma fila de jogadores diferente.':['A new game starts with the same rules and a different player queue.','Una nueva partida empieza con las mismas reglas y una cola de jugadores diferente.','Une nouvelle partie commence avec les mêmes règles et une file de joueurs différente.','Ein neues Spiel beginnt mit denselben Regeln und einer anderen Spielerliste.','Una nuova partita inizia con le stesse regole e una coda di giocatori diversa.'],
'Digite-a em Nova partida → Avançado para repetir esta fila e estes adversários':['Enter it in New Game → Advanced to replay this queue and these opponents.','Introdúcela en Nueva partida → Avanzado para repetir esta cola y estos rivales.','Saisissez-la dans Nouvelle partie → Avancé pour retrouver cette file et ces adversaires.','Gib ihn unter Neues Spiel → Erweitert ein, um diese Warteschlange und Gegner zu wiederholen.','Inseriscilo in Nuova partita → Avanzate per ripetere questa coda e questi avversari.'],
'Setor mais forte:':['Strongest area:','Sector más fuerte:','Secteur le plus fort :','Stärkster Bereich:','Settore più forte:'],
'Formação':['Formation','Formación','Formation','Formation','Modulo'],
'Ritmo dos adversários':['Opponent pace','Ritmo de los rivales','Rythme des adversaires','Tempo der Gegner','Ritmo degli avversari'],
'Nome do dirigente':['Manager name','Nombre del mánager','Nom du manager','Managername','Nome del manager'],
'Preço inicial':['Starting price','Precio inicial','Prix de départ','Startpreis','Prezzo iniziale'],
'Outro valor (M$)':['Other amount (M$)','Otro importe (M$)','Autre montant (M$)','Anderer Betrag (M$)','Altro importo (M$)'],
'Próximo jogador':['Next player','Siguiente jugador','Joueur suivant','Nächster Spieler','Prossimo giocatore'],
'Passar':['Pass','Pasar','Passer','Passen','Passa'],
'Dar lance':['Bid','Ofertar','Enchérir','Bieten','Fai un’offerta'],
'Sem vaga para':['No slot for','Sin plaza para','Pas de place pour','Kein Platz für','Nessun posto per'],
'Vaga livre:':['Available slot:','Plaza libre:','Place libre :','Freier Platz:','Posto libero:'],
'Próximo mínimo':['Next minimum','Próximo mínimo','Minimum suivant','Nächstes Minimum','Prossimo minimo'],
'Rodada final! Só jogadores das posições que ainda faltam.':['Final round! Only players for positions still needed.','¡Ronda final! Solo jugadores de las posiciones que aún faltan.','Tour final ! Uniquement les joueurs correspondant aux postes encore vacants.','Letzte Runde! Nur Spieler für noch offene Positionen.','Turno finale! Solo giocatori per i ruoli ancora scoperti.'],
'Você desistiu':['You passed','Te retiraste','Vous avez passé','Du hast gepasst','Hai passato'],
'Esse jogador não pode atuar nessa posição.':['This player cannot play in that position.','Este jugador no puede jugar en esa posición.','Ce joueur ne peut pas jouer à ce poste.','Dieser Spieler kann diese Position nicht spielen.','Questo giocatore non può giocare in quel ruolo.'],
'Você lidera este leilão, não pode passar.':['You are leading this auction and cannot pass.','Lideras esta subasta y no puedes pasar.','Vous êtes en tête de cette enchère et ne pouvez pas passer.','Du führst diese Auktion an und kannst nicht passen.','Sei in testa a quest’asta e non puoi passare.']
});

function tr(s){
  s=String(s);
  if(LANG==='pt-BR')return s;
  const exact=I18N[s];if(exact)return exact[['pt-BR','en','es','fr','de','it'].indexOf(LANG)-1]||s;
  let out=s;
  const pairs=Object.entries(I18N).filter(([k])=>k.length>3).sort((a,b)=>b[0].length-a[0].length);
  for(const [k,v] of pairs){const to=v[['pt-BR','en','es','fr','de','it'].indexOf(LANG)-1];if(to&&out.includes(k))out=out.split(k).join(to)}
  return out;
}
function translateTree(root){
  if(!root||LANG==='pt-BR')return root;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(n=>{if(n.nodeValue.trim())n.nodeValue=tr(n.nodeValue)});
  const els=root.querySelectorAll?root.querySelectorAll('[placeholder],[title],[aria-label]'):[];
  els.forEach(el=>['placeholder','title','aria-label'].forEach(a=>{if(el.hasAttribute(a))el.setAttribute(a,tr(el.getAttribute(a)))}));
  return root;
}
function translatedHTML(html){
  if(LANG==='pt-BR')return html;
  const t=document.createElement('template');t.innerHTML=html;translateTree(t.content);return t.innerHTML;
}
function languagePicker(){
  return '<label class="langpick" aria-label="Language"><span>🌐</span><select onchange="setLang(this.value)" aria-label="Language">'+
    Object.entries(LANGS).map(([k,v])=>'<option value="'+k+'" '+(LANG===k?'selected':'')+'>'+v.native+'</option>').join('')+'</select></label>';
}
function setLang(lang){
  if(!LANGS[lang])return;
  LANG=lang;try{localStorage.setItem(LANG_KEY,lang)}catch(e){}
  document.documentElement.lang=lang;
  if(typeof render==='function')render();
}
document.documentElement.lang=LANG;

/* Translate content inserted later by the auction renderer, toasts and dialogs. */
if(typeof MutationObserver!=='undefined'){
  const i18nObserver=new MutationObserver(records=>{
    for(const rec of records){
      if(rec.type==='characterData'){
        const n=rec.target;
        if(n.nodeValue&&n.nodeValue.trim()){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
      }
      for(const n of rec.addedNodes||[]){
        if(n.nodeType===Node.TEXT_NODE){if(n.nodeValue&&n.nodeValue.trim()){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}}
        else if(n.nodeType===Node.ELEMENT_NODE)translateTree(n);
      }
      if(rec.type==='attributes'&&rec.target.nodeType===Node.ELEMENT_NODE){
        const el=rec.target;
        for(const a of ['placeholder','title','aria-label'])if(el.hasAttribute(a)){const v=tr(el.getAttribute(a));if(v!==el.getAttribute(a))el.setAttribute(a,v)}
      }
    }
  });
  i18nObserver.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});
}
