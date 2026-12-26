import { initial, withPubQuiz } from "./quiz";
import { ref, shallowRef } from "vue";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL,
  PUBLIC_KEY = import.meta.env.VITE_SUPABASE_KEY;
export const state = shallowRef(),
  busy = ref(false),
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
    if (user) {
      const { data: row, error } = await client
        .from("quizpop")
        .select("*")
        .eq("owner", user.id)
        .maybeSingle();
      if (error) throw error;
      data = row?.payload;
      rev = row?.version || 0;
    } else {
      const req = indexedDB.open("quizpop", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("local");
      db = await new Promise((ok, no) => {
        req.onsuccess = () => ok(req.result);
        req.onerror = no;
      });
      data = await new Promise((ok, no) => {
        const r = db.transaction("local").objectStore("local").get("guest");
        r.onsuccess = () => ok(r.result);
        r.onerror = no;
      });
    }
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
