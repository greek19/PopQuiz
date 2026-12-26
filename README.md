# QuizPop

Party quiz in italiano per uno schermo condiviso. Chi conduce rivela la soluzione e assegna i punti alle squadre o ai singoli giocatori.

## Sviluppo

Con Node.js 22.12+ esegui `npm ci` e poi `npm run dev`. Per verificare la versione di produzione esegui `npm run build` e `npm run preview`. La cartella da distribuire è `docs/`.

## Struttura

- `src/App.vue` gestisce la raccolta dei quiz e la navigazione.
- `src/components/` contiene editor, impostazioni, partita, classifica, finestre di dialogo e illustrazioni.
- `src/quiz.js` contiene i quiz iniziali e il modello delle domande.
- `src/storage.js` gestisce IndexedDB e l'integrazione opzionale con Supabase. I dati ospite appartengono al browser e all'origine del sito.

## Partita in corso

La partita corrente viene salvata in IndexedDB nel browser di chi conduce, anche quando si usa un account. Dalla schermata iniziale si riprende la domanda corrente con le squadre, i punti e lo stato della risposta già salvati. Il timer parte a ogni nuova domanda e si mette in pausa quando la pagina viene nascosta. Iniziare un’altra partita richiede conferma per sostituire quella in corso.

## Account opzionali

Per collegare un backend QuizPop esistente, imposta VITE_SUPABASE_URL e VITE_SUPABASE_KEY in .env.local con URL e chiave pubblicabile. Il client richiede Google OAuth con reindirizzamento all'indirizzo dell'app e una tabella quizpop con owner univoco, payload JSON e version intera. Abilita RLS e limita lettura, inserimento e aggiornamento al proprietario autenticato. Non inserire chiavi segrete nel frontend. Senza configurazione il gioco funziona in modalità ospite.

## GitHub Pages

La pubblicazione usa il branch main e la cartella /docs. Dopo ogni modifica esegui `npm run build` e includi la cartella docs aggiornata nel commit. Verifica il risultato con `npm run preview`.
