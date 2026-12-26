<script setup>
import { computed, ref } from "vue";
import { Plus, Pencil, Trash2 } from "@lucide/vue";
import { questionsInRound, roundQuestionLimit, sections, question, types } from "../quiz";
import { state, save } from "../storage";
import { defaultSeconds } from "../countdown";
import { compress } from "../image";
import Art from "./Art.vue";
import Modal from "./Modal.vue";
const { index } = defineProps(["index"]),
  emit = defineEmits(["saved", "cancel"]);
const draft = ref(
  index < 0
    ? { title: "", cover: 0, ordered: true, qs: [] }
    : structuredClone(state.value.projects[index]),
);
const temp = ref(),
  correct = ref(0),
  uploading = ref(false);
const groups = computed(() => {
  if (!draft.value.roundCount) {
    return [{
      round: 0,
      entries: draft.value.qs.map((question, index) => ({ question, index, label: index + 1 })),
    }];
  }
  return Array.from({ length: draft.value.roundCount }, (_, index) => {
    const round = index + 1;
    const entries = questionsInRound(draft.value, round);
    const active = entries.filter(({ question }) => !question.draft);
    return {
      round,
      entries,
      count: active.filter(({ question }) => !question.jolly).length,
      hasJolly: active.some(({ question }) => question.jolly),
    };
  });
});

let position;
function ask(i, round, jolly = false) {
  position = i;
  const q = JSON.parse(
    JSON.stringify(
      draft.value.qs[i] ||
        question(draft.value.qs.at(-1)?.s || "Generale", "", "", [
          "",
          "",
          "",
          "",
        ]),
    ),
  );
  if (round && !q.round) {
    q.round = round;
    q.jolly = jolly;
    q.s = jolly ? "Jolly" : "Generale";
    q.points = 1;
  }
  correct.value = Math.max(0, q.o.indexOf(q.a));
  if (!q.o.length) q.o = ["", "", "", ""];
  q.seconds ??= defaultSeconds;
  temp.value = q;
}
function confirmQuestion() {
  const q = { ...temp.value };
  if (q.type === 3 && !q.img)
    return alert("Carica una foto per questa domanda.");
  if (q.type === 0) {
    if (q.o.includes("") || new Set(q.o).size !== 4)
      return alert("Inserisci quattro risposte diverse.");
    q.a = q.o[correct.value];
  } else q.o = [];
  if (!q.a || !q.t || !q.s) return alert("Completa tutti i campi.");
  if (q.round && !q.draft) {
    const occupied = draft.value.qs.filter((other, index) =>
      index !== position && other.round === q.round && !other.draft && other.jolly === q.jolly,
    ).length;
    if (occupied >= (q.jolly ? 1 : roundQuestionLimit))
      return alert(q.jolly ? "Il round ha già un jolly attivo." : "Il round ha già dieci domande attive.");
  }
  draft.value.qs[position] = q;
  temp.value = null;
}
async function upload(e) {
  const file = e.target.files[0],
    target = temp.value;
  if (!file) return;
  uploading.value = true;
  try {
    target.img = await compress(file);
  } catch {
    alert("Immagine non valida");
  } finally {
    uploading.value = false;
    e.target.value = "";
  }
}
async function commit() {
  const projects = [...state.value.projects];
  if (!draft.value.title || !draft.value.qs.some((q) => !q.draft))
    return alert("Inserisci il titolo e almeno una domanda attiva.");
  if (index < 0) projects.unshift(draft.value);
  else projects[index] = draft.value;
  if (await save({ projects })) emit("saved");
}
function remove(i) {
  if (confirm("Eliminare la domanda?")) draft.value.qs.splice(i, 1);
}
</script>
<template>
  <section class="panel">
    <div class="row">
      <h2>{{ index < 0 ? "Nuovo quiz" : "Modifica quiz" }}</h2>
      <button class="push" @click="emit('cancel')">Annulla</button
      ><button class="primary" @click="commit">Salva quiz</button>
    </div>
    <label>Titolo<input v-model.trim="draft.title" /></label
    ><label
      >Copertina del quiz nella schermata iniziale<select v-model="draft.cover">
        <option
          v-for="(c, i) in ['Cinema', 'Mondo', 'Musica']"
          :value="i"
          :key="i"
        >
          {{ c }}
        </option>
      </select></label
    >
    <div class="preview"><Art :kind="draft.cover" /></div>
    <p v-if="draft.roundCount">Ogni round può avere fino a dieci domande e un jolly.</p>
    <p v-else-if="draft.ordered">Le domande vengono giocate nell’ordine qui sotto.</p>
    <p v-else>Le domande della stessa categoria vengono giocate insieme.</p>
    <section v-for="group in groups" :key="group.round" class="editor-round">
      <template v-if="group.round">
        <h3>Round {{ group.round }}</h3>
        <p>{{ group.count }} / {{ roundQuestionLimit }} domande · {{ group.hasJolly ? "Jolly pronto" : "Jolly da completare" }}</p>
      </template>
      <div class="score row" v-for="{ question: q, index, label } in group.entries" :key="index">
        <strong><small>{{ label }} · {{ q.s }}<template v-if="q.jolly && q.draft"> · Bozza</template></small><br />{{ q.t }}</strong>
        <small v-if="!group.round" class="push">{{ q.points }} pt</small>
        <button aria-label="Modifica domanda" @click="ask(index)"><Pencil /></button>
        <button aria-label="Elimina domanda" @click="remove(index)"><Trash2 /></button>
      </div>
      <div class="row editor-round-actions">
        <button
          v-if="!group.round || group.count < roundQuestionLimit"
          @click="ask(draft.qs.length, group.round)"
        ><Plus />Aggiungi domanda</button>
        <button
          v-if="group.round && !group.hasJolly"
          @click="ask(draft.qs.length, group.round, true)"
        ><Plus />Aggiungi jolly</button>
      </div>
    </section>
    <Modal v-if="temp" title="Domanda" @close="temp = null"
      ><form @submit.prevent="confirmQuestion">
        <p v-if="temp.round">Round {{ temp.round }}<template v-if="temp.jolly"> · Jolly</template></p>
        <label v-if="temp.round" class="team">
          <input type="checkbox" v-model="temp.draft" /> Tieni come bozza
        </label>
        <label
          >Categoria<input list="secs" v-model.trim="temp.s" required /></label
        ><datalist id="secs">
          <option v-for="s in sections(draft)" :key="s">{{ s }}</option>
        </datalist>
        <label>Testo<input v-model.trim="temp.t" required /></label>
        <label
          >Tipo<select v-model="temp.type" @change="temp.a = ''">
            <option v-for="(t, i) in types" :key="i" :value="i">{{ t }}</option>
          </select></label
        >
        <template v-if="temp.type === 0"
          ><label v-for="(_, i) in temp.o" :key="i"
            >Risposta {{ i + 1
            }}<input required v-model.trim="temp.o[i]" /></label
          ><label
            >Risposta corretta<select v-model="correct">
              <option v-for="n in 4" :value="n - 1" :key="n">{{ n }}</option>
            </select></label
          ></template
        >
        <label v-else-if="temp.type === 1"
          >Risposta corretta<select v-model="temp.a" required>
            <option>Vero</option>
            <option>Falso</option>
          </select></label
        >
        <label v-else>Soluzione<input v-model.trim="temp.a" required /></label>
        <label
          >Durata in secondi<input
            type="number"
            :min="temp.type === 3 ? 10 : 1"
            :max="temp.type === 3 ? 120 : undefined"
            v-model="temp.seconds"
            required
        /></label>
        <p v-if="temp.type === 3">
          La foto parte sfocata. Si scoprono 25 riquadri in ordine casuale.
          <template v-if="!temp.round">Il punteggio scende fino al 10% del massimo.</template>
        </p>
        <label v-if="!temp.round"
          >{{ temp.type === 3 ? "Punti iniziali" : "Punti"
          }}<input
            type="number"
            required
            :min="temp.type === 3 ? 10 : 1"
            max="10000"
            v-model="temp.points"
        /></label>
        <p v-if="temp.media && !temp.img">{{ temp.media }} da aggiungere.</p>
        <p v-if="temp.solutionMedia">{{ temp.solutionMedia }} da aggiungere alla soluzione.</p>
        <label
          >{{
            temp.type === 3 ? "Immagine obbligatoria" : "Immagine facoltativa"
          }}<input type="file" accept="image/*" @change="upload" /></label
        ><template v-if="temp.img"
          ><img :src="temp.img" alt="Anteprima" /><button
            type="button"
            @click="delete temp.img"
          >
            Rimuovi
          </button></template
        >
        <button class="primary" :disabled="uploading">Conferma</button>
      </form></Modal
    >
  </section>
</template>
