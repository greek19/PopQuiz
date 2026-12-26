export const pupoAnswer = "Pupo – Su di noi";
export const flashJollyPrompt = "Se superi il secondo in una gara di corsa, in che posizione ti trovi?";
export const lastChristmasPrompt = "In quale anno è uscita la canzone Last Christmas?";
export const lastChristmasScoring = "2 punti per anno esatto, 1 punto per un anno in più o meno.";
export const pastaPrompt = "Come si chiamano questi tipi di pasta?";
export const pastaScoring = "1 punto per ogni risposta esatta.";
export const kelloggPrompt = "Per quale bizzarro motivo originale John Harvey Kellogg inventò i cereali per la colazione alla fine del XIX secolo?";

export const roundFiveAdditions = [
  ["IT", "Dopo Google, qual è il secondo sito più visitato al mondo?", "YouTube", [], {}],
  ["Jolly", "Quanti mesi dell’anno hanno 28 giorni?", "12 (tutti)", [], {"jollyLabel": "Jolly 5"}],
];

export const pubQuizRoundSeconds = [
  [30, 45, 45, 30, 45, 45, 120, 30, 45, 30, 45],
  [45, 30, 30, 45, 45, 45, 45, 45, 45, 30, 30],
  [45, 45, 45, 45, 30, 45, 45, 45, 45, 45, 30],
  [45, 45, 30, 45, 45, 45, 30, 60, 60, 45, 45],
  [60, 45, 45, 35, 30, 30, 60, 45, 45, 30, 30],
];

export const pubQuizQuestions = [
  ["Musica", "Quale cantante è conosciuto come il Re del Rock and Roll?", "Elvis Presley.", [], {}],
  ["Geografia", "Qual è la capitale della Mongolia?", "Ulan Bator (Ulaanbaatar).", [], {}],
  ["Chimica", "Quale elemento chimico ha numero atomico 79?", "Oro (Au).", [], {}],
  ["Animali", "Quale animale è il simbolo del WWF?", "Panda.", [], {}],
  ["IT", "Che cosa significa la sigla USB?", "Universal Serial Bus.", [], {}],
  ["Giochi", "Qual è il gioco che ha venduto più carte di chiunque per il guinness world record nel 2009, con oltre 25 miliardi di carte vendute?", "Yu-Gi-Oh!", [], {}],
  ["Letteratura", "Anagrammiamo… UDIIR TINNR EEAII ESMML PUDLOI  (2 – 10 – 3  6 – 5)", "La solitudine dei numeri primi", [], {"solutionMedia": "Foto del libro"}],
  ["Storia", "In quale anno è iniziata la Seconda guerra mondiale?", "1939.", [], {}],
  ["Attualità", "Che anno correva….", "Spot Omnitel - Megan Gale (2001)", [], {"media": "Video"}],
  ["Natale", "In quale Paese europeo è nata la tradizione di decorare l’albero di Natale come lo conosciamo oggi?", "Germania", [], {}],
  ["Jolly", "Indovina chi", "Uomo Gatto - Sarabanda", [], {"media": "Indizio multimediale"}],
  ["Cinema", "In che anno James Cameron ha diretto il film Titanic?", "1997.", [], {}],
  ["Chimica", "Qual è l’elemento più leggero della tavola periodica dopo l’idrogeno?", "Elio.", [], {}],
  ["Musica", "Indovina la canzone o l’artista…", "Where’s the love/ Black Eyed Peas", [], {"media": "Audio"}],
  ["Serie TV", "Quanti episodi ci sono nella serie Breaking Bad?", "62 numero totale di episodi coincide con il numero atomico del samario (elemento legato anche alla ricerca/terapia oncologica).", [], {}],
  ["Storia", "Quale civiltà costruì Machu Picchu?", "Gli Inca.", [], {}],
  ["Arte", "In quale città si trova il museo del Prado?", "Madrid.", [], {}],
  ["Lingue", "Cosa significa in italiano la parola inglese «Preservatives»?", "Conservanti.", [], {}],
  ["Attualità", "Qual è l’ultimo paese ad aver adottato l’euro (1 gennaio 2026)?", "Bulgaria", [], {}],
  ["Animali", "Qual è l'unico mammifero capace di volare attivamente?", "Il pipistrello.", [], {}],
  ["Musica", "Quale band ha pubblicato l'album Abbey Road?", "The Beatles.", [], {}],
  ["Jolly", "Indovina la regione Italiana", "Lombardia", [], {"media": "Indizio multimediale"}],
  ["Cucina", "Il comico malese Nigel Ng è diventato una star mondiale di YouTube con il personaggio di \"Uncle Roger\", famoso per giudicare severamente gli chef occidentali mentre cucinano un iconico piatto asiatico (spesso usando lo scolapasta per il riso). Di quale piatto si tratta?", "Egg fried rice (riso fritto con l’uovo)", [], {}],
  ["Letteratura", "Chi ha scritto La pioggia nel pineto?", "Gabriele D’Annunzio.", [], {}],
  ["Geografia", "Quale stato ha il maggior numero di isole al mondo?", "Svezia (267k – Norvegia 239k – Finlandia 178k)", [], {}],
  ["Natale", lastChristmasPrompt, "1984.", [], {"partial": true, "points": 2, "scoreNote": lastChristmasScoring}],
  ["Astronomia", "Quale pianeta è conosciuto come il Pianeta Rosso?", "Marte.", [], {}],
  ["Serie TV", "In quale città è ambientata principalmente la serie How I Met Your Mother?", "New York.", [], {}],
  ["Cinema", "Quale attore è l'unico ad aver ricevuto una nomination all'Oscar per la recitazione nella trilogia de Il Signore degli Anelli?", "Ian McKellen (Gandalf)", ["Viggo Mortensen (Aragorn)", "Ian McKellen (Gandalf)", "Andy Serkis (Gollum/Smeagol)", "Elijah Wood (Frodo Baggins)"], {}],
  ["Storia", "Quale città italiana è stata capitale d'Italia esattamente prima di Roma?", "Firenze.", [], {}],
  ["Musica", "Come si chiama il balletto natalizio composto da Čajkovskij?", "Lo Schiaccianoci.", [], {}],
  ["Medicina", "Quale è l’organo più grande del corpo umano?", "Pelle.", [], {}],
  ["Jolly · Flash", flashJollyPrompt, "Secondo", [], {}],
  ["Arte", "Chi ha dipinto “Un paio di scarpe”?", "Van Gogh.", [], {}],
  ["Matematica", "Quanto fa il 15% di 230?", "34,5.", [], {}],
  ["Storia", "Come si chiamava il dio greco del mare?", "Poseidone.", [], {}],
  ["Giochi", "In che anno è andata in onda la prima puntata di Pokemon in Italia?", "10 gennaio 2000.", [], {}],
  ["Musica", "Quale opera di Giacomo Puccini rimase incompiuta alla sua morte e fu completata da Franco Alfano?", "Turandot", [], {}],
  ["Sport", "In quale mondiale di calcio è stato introdotto il VAR?", "Russia 2018.", [], {}],
  ["Animali", "Come si chiama questo animale?", "Quokka.", [], {"media": "Foto"}],
  ["Cucina", pastaPrompt, "Mafalde, Fregula, Mezze penne lisce", [], {"media": "Foto", "partial": true, "points": 3, "scoreNote": pastaScoring}],
  ["Matematica", "Quanto misura la somma degli angoli interni di un esagono?", "720 gradi.", [], {}],
  ["Sport", "Quale atleta ha vinto più medaglie d’oro olimpiche nella storia?", "Michael Phelps", ["Usain Bolt", "Larisa Latynina", "Michael Phelps", "Marit Bjørgen"], {}],
  ["Jolly", "Indovina la canzone o l’artista…", pupoAnswer, [], {"media": "Audio"}],
  ["Curiosità", kelloggPrompt, "Come cibo semplice e insipido per scoraggiare i desideri peccaminosi e la masturbazione", ["Per smaltire un enorme surplus di mais avariato", "Come cibo semplice e insipido per scoraggiare i desideri peccaminosi e la masturbazione", "Come cura sperimentale per limitare la dissenteria", "Per fornire un pasto economico ed energetico ai minatori del Michigan"], {}],
  ["Cinema", "\"Chi sa fare sa capire\" è una frase legata a quale film del trio Aldo, Giovanni, e Giacomo?", "Chiedimi se sono felice", [], {}],
  ["Sport", "Quale stile ufficiale del nuoto ha una regola unica per cui, subito dopo la partenza e dopo ogni virata, è consentita una sola gambata a delfino subacquea prima della bracciata?", "La rana", [], {}],
  ["Arti manuali", "Quale celebre punto di ricamo prevede di avvolgere il filo intorno all'ago una o più volte prima di reinserire la punta nel tessuto nello stesso punto o vicinissimo, creando un piccolo nodo in rilievo?", "Nodino francese", ["Punto erba", "Punto margherita", "Punto catenella", "Nodino francese"], {}],
  ["Geografia", "Quale Paese al mondo possiede più laghi naturali e artificiali di tutti gli altri Paesi del pianeta messi insieme?", "Canada", [], {}],
  ["Geografia", "Di che paese è questa bandiera?", "Tanzania", [], {"media": "Immagine"}],
  ["Letteratura", "In totale, la saga principale di Harry Potter (i 7 romanzi) conta circa quante parole nell'edizione originale in inglese?", "1.084.170", [], {}],
  ["Serie TV", "Il celebre motivetto \"Ta-pum\" che apre ogni film o serie su Netflix è in realtà il suono di quale oggetto colpito con un anello?", "Un armadietto di metallo (Il sound designer Lon Bender ha registrato il suono colpendo un armadietto con la sua fede nuziale, aggiungendo poi il suono rallentato di un'incudine).", [], {}],
  ["Curiosità", "A quanti interventi chirurgici si è sottoposto il Ken Umano?", "90", [], {}],
  ...roundFiveAdditions,
];
