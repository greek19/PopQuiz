import { initial, withPubQuiz } from "./quiz";
import { ref, shallowRef } from "vue";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL,
  PUBLIC_KEY = import.meta.env.VITE_SUPABASE_KEY;
export const state = shallowRef(),
  busy = ref(false),
  activeMatch = shallowRef(null),
  matchFailure = ref(""),
  failure = ref(""),
  profile = ref(""),
  configured = !!(SUPABASE_URL && PUBLIC_KEY);
let db,
  client,
  user,
  rev = 0;
export async function start() {
  let data;
  try {
    if (SUPABASE_URL && PUBLIC_KEY) {
      await new Promise((ok, no) => {
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
        s.onload = ok;
        s.onerror = no;
        document.head.append(s);
      });
      client = supabase.createClient(SUPABASE_URL, PUBLIC_KEY);
      const r = await client.auth.getSession();
      if (r.error) throw r.error;
      user = r.data.session?.user;
    }
    const req = indexedDB.open("quizpop", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("local");
    db = await new Promise((ok, no) => {
      req.onsuccess = () => ok(req.result);
      req.onerror = () => no(req.error);
    });
    if (user) {
      const { data: row, error } = await client
        .from("quizpop")
        .select("*")
        .eq("owner", user.id)
        .maybeSingle();
      if (error) throw error;
      data = row?.payload;
      rev = row?.version || 0;
    } else data = await readLocal("guest");

    const savedMatch = await readLocal(matchKey());
    activeMatch.value = savedMatch
      ? { ...savedMatch, progress: await readLocal(progressKey(savedMatch.id)) }
      : null;
    if (activeMatch.value && !activeMatch.value.progress) activeMatch.value = null;
    if (activeMatch.value && data?.history.some((h) => h.matchId === savedMatch.id))
      await clearMatch(savedMatch.id);
    profile.value = user?.email || "";
    state.value = withPubQuiz(data ?? initial());
  } catch (e) {
    failure.value =
      "Errore di caricamento. Controlla la connessione e la configurazione. " +
      (e.message || "");
  }
}
export async function save(change) {
  const next = JSON.parse(JSON.stringify({ ...state.value, ...change }));
  if (busy.value) return false;
  busy.value = true;
  document.body.inert = true;
  try {
    if (user) {
      const table = client.from("quizpop"),
        row = { owner: user.id, payload: next, version: rev + 1 };
      const { error } = await (
        rev
          ? table.update(row).eq("owner", user.id).eq("version", rev)
          : table.insert(row)
      )
        .select("version")
        .single();
      if (error) throw error;
      rev++;
    } else
      await new Promise((ok, no) => {
        const tx = db.transaction("local", "readwrite");
        tx.oncomplete = ok;
        tx.onabort = no;
        tx.objectStore("local").put(next, "guest");
      });
    state.value = next;
    return true;
  } catch (e) {
    alert(
      "Salvataggio fallito. Controlla la connessione, lo spazio o eventuali modifiche in altre schede. " +
        (e.message || ""),
    );
    return false;
  } finally {
    document.body.inert = false;
    busy.value = false;
  }
}
export async function auth() {
  const { error } = user
    ? await client.auth.signOut()
    : await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: location.origin + location.pathname },
      });
  if (error) alert(error.message);
  else if (user) location.reload();
}


const matchKey = () => "active-match:" + (user?.id ?? "guest");
const progressKey = (id) => "match-progress:" + id;

function readLocal(key) {
  return new Promise((resolve, reject) => {
    const req = db.transaction("local").objectStore("local").get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function updateLocalMatch(update) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction("local", "readwrite");
    const store = tx.objectStore("local");
    const req = store.get(matchKey());
    let result;
    req.onsuccess = () => { result = update(store, req.result); };
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error);
  });
}

const copy = (value) => JSON.parse(JSON.stringify(value));

export async function beginMatch(quiz, teams) {
  const match = { id: crypto.randomUUID(), quiz: copy(quiz) };
  const progress = {
    teams: copy(teams),
    index: 0,
    phase: "intro",
    hits: [],
    partialScores: {},
    timer: null,
  };
  const previousId = activeMatch.value?.id;
  try {
    const started = await updateLocalMatch((store, previous) => {
      if (previous?.id !== previousId) return false;
      if (previous) store.delete(progressKey(previous.id));
      store.put(match, matchKey());
      store.put(progress, progressKey(match.id));
      return true;
    });
    if (!started) {
      matchFailure.value = "La partita è cambiata in un’altra scheda. Ricarica per recuperarla.";
      return false;
    }
    activeMatch.value = { ...match, progress };
    matchFailure.value = "";
    return true;
  } catch {
    matchFailure.value = "Impossibile salvare la nuova partita in questo browser.";
    return false;
  }
}

export function checkpointMatch(id, progress) {
  if (activeMatch.value?.id !== id) return;
  const snapshot = copy(progress);
  const previous = activeMatch.value.progress;
  activeMatch.value = { ...activeMatch.value, progress: snapshot };
  updateLocalMatch((store, current) => {
    if (current?.id !== id) return false;
    const slot = progressKey(id);
    const req = store.get(slot);
    req.onsuccess = () => {
      if ((req.result?.revision ?? 0) === (previous.revision ?? 0))
        store.put(snapshot, slot);
    };
    return () => (req.result?.revision ?? 0) === (previous.revision ?? 0);
  }).then((committed) => {
    if (typeof committed !== "function" || !committed())
      matchFailure.value = "La partita è cambiata in un’altra scheda. Ricarica per recuperarla.";
  }).catch(() => {
    matchFailure.value = "Salvataggio della partita non riuscito. I progressi recenti potrebbero andare persi.";
  });
}

export async function clearMatch(id) {
  try {
    await updateLocalMatch((store, current) => {
      if (current?.id !== id) return;
      store.delete(matchKey());
      store.delete(progressKey(id));
    });
    if (activeMatch.value?.id === id) activeMatch.value = null;
    matchFailure.value = "";
    return true;
  } catch {
    matchFailure.value = "Impossibile rimuovere la partita salvata.";
    return false;
  }
}
