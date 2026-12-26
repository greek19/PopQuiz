<script setup>
import { ref, onBeforeUnmount } from "vue";
import {
  Trophy,
  Gamepad2,
  LayoutGrid,
  ChartNoAxesColumn,
  Settings,
  UserRound,
  Plus,
  Search,
  Play,
  Pencil,
  Ellipsis,
  Layers,
  Copy,
  Trash2,
} from "@lucide/vue";
import {
  state as db,
  activeMatch,
  beginMatch,
  clearMatch,
  matchFailure,
  start,
  save,
  busy,
  failure,
  profile,
  configured,
  auth,
} from "./storage";
import { sections } from "./quiz";
import Art from "./components/Art.vue";
import Modal from "./components/Modal.vue";
import Setup from "./components/Setup.vue";
import Editor from "./components/Editor.vue";
import Match from "./components/Match.vue";
import Ranking from "./components/Ranking.vue";
const view = ref("home"),
  modal = ref(""),
  selected = ref(-1),
  filter = ref(""),
  starting = ref(false);
function navigate(page, done = false) {
  if (
    !done &&
    view.value === "edit" &&
    !confirm("Uscire e perdere i progressi non salvati?")
  )
    return;
  view.value = page;
  modal.value = "";
  filter.value = "";
  window.scrollTo(0, 0);
}
async function begin(teams) {
  if (starting.value) return;
  if (activeMatch.value && !confirm("Vuoi sostituire la partita salvata con una nuova?")) return;
  starting.value = true;
  try {
    if (await beginMatch(db.value.projects[selected.value], teams)) navigate("game");
  } finally {
    starting.value = false;
  }
}
async function complete() {
  const id = activeMatch.value?.id;
  navigate("stats", true);
  if (id) await clearMatch(id);
}
function edit(i) {
  selected.value = i;
  navigate("edit");
}
function open(type, i) {
  selected.value = i;
  modal.value = type;
}
async function removeResults(index = null) {
  const history = db.value.history;
  const description =
    index === null
      ? "tutti i risultati delle partite"
      : "il risultato di “" +
        history[index].title +
        "” del " +
        history[index].date;
  if (
    confirm(
      "Eliminare " +
        description +
        "? I quiz resteranno salvati. L’operazione è definitiva.",
    )
  ) {
    await save({
      history: index === null ? [] : history.filter((_, i) => i !== index),
    });
  }
}
async function manage(copy) {
  const projects = [...db.value.projects],
    i = selected.value;
  if (copy)
    projects.unshift({ ...projects[i], id: undefined, title: projects[i].title + " (copia)" });
  else if (confirm("Eliminare il quiz?")) projects.splice(i, 1);
  else return;
  if (await save({ projects })) navigate("home");
}
function guard(e) {
  if (busy.value || starting.value || view.value === "edit") {
    e.preventDefault();
    e.returnValue = "";
  }
}
window.addEventListener("beforeunload", guard);
onBeforeUnmount(() => window.removeEventListener("beforeunload", guard));
start();
</script>
<template>
  <header :class="{ playing: view === 'game' }">
    <nav class="wrap row">
      <button class="brand" @click="navigate('home')">
        <i>?</i>Quiz<span>Pop</span>
      </button>
      <div class="tabs row">
        <button :class="{ active: view === 'home' }" @click="navigate('home')">
          <LayoutGrid />I miei quiz</button
        ><button
          :class="{ active: view === 'stats' }"
          @click="navigate('stats')"
        >
          <ChartNoAxesColumn />Statistiche
        </button>
      </div>
      <button
        class="icon push"
        aria-label="Impostazioni"
        @click="modal = 'prefs'"
      >
        <Settings />
      </button>
      <button class="account" @click="modal = 'account'">
        <UserRound />{{
          profile
            ? profile.split("@")[0].slice(0, 12)
            : configured
              ? "Accedi"
              : "Ospite"
        }}
      </button>
    </nav>
  </header>
  <main class="wrap" :class="view" v-if="db">
    <p v-if="matchFailure" class="match-error" role="alert">{{ matchFailure }}</p>
    <template v-if="view === 'home'">
      <section class="hero">
        <Art :kind="-1" />
        <div>
          <h1>Si gioca<span>!</span></h1>
          <p>Crea un quiz e sfida i tuoi amici.</p>
          <button class="primary" @click="edit(-1)"><Plus />Nuovo quiz</button>
        </div>
      </section>
      <section v-if="activeMatch" class="panel resume-match">
        <div>
          <h2>{{ activeMatch.quiz.title }}</h2>
          <p>Partita salvata in questo browser</p>
        </div>
        <button class="primary" @click="navigate('game')">
          <Play fill="currentColor" aria-hidden="true" />Riprendi partita
        </button>
      </section>
      <div class="row bar">
        <h2><Gamepad2 /> I miei quiz</h2>
        <b class="badge">{{ db.projects.length }}</b><label class="search push"
          ><Search /><input
            type="search"
            aria-label="Cerca quiz"
            placeholder="Cerca quiz…"
            v-model.trim="filter"
        /></label>
      </div>
      <div class="grid">
        <template v-for="(q, i) in db.projects" :key="i"
          ><article v-if="q.title.toLowerCase().includes(filter.toLowerCase())">
            <Art :kind="q.cover" />
            <div class="details">
              <h3>{{ q.title }}</h3>
              <p>
                <Layers />
                <template v-if="q.roundCount">
                  {{ q.qs.filter((question) => !question.jolly && !question.draft).length }} domande · {{ q.roundCount }} round
                </template>
                <template v-else>
                  {{ q.qs.length }} {{ q.qs.length === 1 ? "domanda" : "domande" }} ·
                  {{ sections(q).length }} {{ sections(q).length === 1 ? "sezione" : "sezioni" }}
                </template>
              </p>
              <footer class="row">
                <button class="dark" @click="open('play', i)">
                  <Play fill="currentColor" />Gioca</button
                ><button aria-label="Modifica" @click="edit(i)">
                  <Pencil /></button
                ><button aria-label="Altre azioni" @click="open('more', i)">
                  <Ellipsis />
                </button>
              </footer>
            </div></article
        ></template>
        <p
          v-if="
            !db.projects.some((q) =>
              q.title.toLowerCase().includes(filter.toLowerCase()),
            )
          "
        >
          Nessun quiz trovato.
        </p>
      </div>
    </template>
    <template v-else-if="view === 'stats'"
      ><div class="row">
        <h2><Trophy /> Statistiche</h2>
        <button class="push" v-if="db.history.length" @click="removeResults()">
          <Trash2 />Cancella tutto lo storico
        </button>
      </div>
      <p class="empty" v-if="!db.history.length">
        <Trophy />
        Completa una partita per vedere i risultati.
      </p>
      <section class="panel" v-for="(h, i) in db.history" :key="i">
        <div class="row">
          <h3>{{ h.title }}</h3>
          <button
            class="remove-result"
            aria-label="Elimina risultato"
            title="Elimina risultato"
            @click="removeResults(i)"
          >
            <Trash2 aria-hidden="true" />
          </button>
        </div>
        <p>{{ h.date }}</p>
        <Ranking :teams="h.teams" :total="h.n" /></section
    ></template>
    <Editor
      v-else-if="view === 'edit'"
      :index="selected"
      @cancel="navigate('home')"
      @saved="navigate('home', true)"
    />
    <Match
      v-else-if="view === 'game' && activeMatch"
      :key="activeMatch.id"
      :session="activeMatch"
      @finish="complete"
    />
    <Modal
      v-if="modal === 'more'"
      :title="db.projects[selected].title"
      @close="modal = ''"
      ><div class="row">
        <button @click="manage(true)"><Copy />Duplica</button
        ><button @click="manage(false)"><Trash2 />Elimina</button>
      </div></Modal
    >
    <Modal
      v-if="modal === 'account'"
      :title="profile ? 'Account Google' : 'Modalità ospite'"
      @close="modal = ''"
      ><p>{{ profile || "I quiz ospite restano in questo browser." }}</p>
      <button v-if="configured" @click="auth">
        {{ profile ? "Esci" : "Accedi con Google" }}
      </button></Modal
    >
    <Setup
      v-if="['prefs', 'play'].includes(modal)"
      :quiz="db.projects[selected]"
      @close="modal = ''"
      @begin="begin"
    />
  </main>
  <main v-else class="wrap">{{ failure || "Caricamento…" }}</main>
</template>
