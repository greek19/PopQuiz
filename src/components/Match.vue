<script setup>
import { computed, ref } from "vue";
import PictureRound from "./PictureRound.vue";
import QuestionTimer from "./QuestionTimer.vue";
import { Trophy, Zap } from "@lucide/vue";
import Ranking from "./Ranking.vue";
import { sections } from "../quiz";
import { state, save } from "../storage";
const { quiz, players } = defineProps(["quiz", "players"]),
  emit = defineEmits(["finish"]);
const teams = ref(players.map((t) => ({ ...t }))),
  qs = quiz.ordered
    ? quiz.qs
    : sections(quiz).flatMap((s) => quiz.qs.filter((q) => q.s === s)),
  i = ref(0),
  q = computed(() => qs[i.value]),
  reveal = ref(false),
  hits = ref([]),
  partialScores = ref({}),
  board = ref(false);
const award = ref(0);
function lock(points) {
  award.value = points;
  reveal.value = true;
}
function score() {
  const current = q.value;
  if (current.partial && current.type !== 3) {
    teams.value.forEach((team, j) => {
      const points = partialScores.value[j] ?? 0;
      if (points > 0) {
        team.hits++;
        team.score += points;
      }
    });
  } else {
    hits.value.forEach((j) => {
      teams.value[j].hits++;
      teams.value[j].score += current.type === 3 ? award.value : current.points;
    });
  }
  hits.value = [];
  partialScores.value = {};
  reveal.value = false;
  i.value++;
  board.value = !q.value || (!quiz.ordered && current.s !== q.value.s);
  window.scrollTo(0, 0);
}
async function finish() {
  const result = {
    teams: teams.value,
    title: quiz.title,
    n: qs.length,
    date: new Date().toLocaleString("it-IT"),
  };
  if (await save({ history: [result, ...state.value.history] })) emit("finish");
}
</script>
<template>
  <section class="panel stage">
    <template v-if="board"
      ><Trophy class="cup" />
      <h2>{{ q ? "Fine sezione · " + qs[i - 1].s : "Classifica finale" }}</h2>
      <Ranking :teams="teams" :total="i" /><button
        class="primary"
        @click="q ? (board = false) : finish()"
      >
        {{ q ? "Prossima sezione" : "Salva e termina" }}
      </button></template
    >
    <template v-else>
      <div class="roundhead">
        <span class="category">{{ q.s }}</span
        ><b>{{ i + 1 }} / {{ qs.length }}</b
        ><strong v-if="q.type !== 3"
          ><Zap fill="currentColor" />{{ q.points }} pt</strong
        >
      </div>
      <div class="track">
        <div :style="{ width: ((i + 1) / qs.length) * 100 + '%' }"></div>
      </div>
      <h2>{{ q.t }}</h2>
      <PictureRound v-if="q.type === 3" :key="i" :question="q" @lock="lock" />
      <img v-else-if="q.img" :src="q.img" alt="Indizio" />
      <p v-else-if="q.media" class="media-note">{{ q.media }} da aggiungere</p>
      <div v-if="q.type !== 3" class="answers">
        <b
          v-for="(answer, k) in q.type === 1 ? ['Vero', 'Falso'] : q.o"
          :key="k"
          :class="{ correct: reveal && q.a === answer }"
          ><span>{{ "ABCD"[k] }}</span
          >{{ answer }}</b
        >
      </div>
      <template v-if="reveal">
        <h3>Soluzione · {{ q.a }}</h3>
        <p v-if="q.solutionMedia" class="media-note">{{ q.solutionMedia }} da aggiungere</p>
        <template v-if="q.partial && q.type !== 3">
          <p>Assegna i punti a ciascuna squadra o giocatore.</p>
          <label class="team partial-team" v-for="(t, j) in teams" :key="j">
            {{ t.name }}
            <select :value="partialScores[j] ?? 0" @change="partialScores[j] = +$event.target.value">
              <option v-for="n in q.points + 1" :key="n" :value="n">{{ n }} pt</option>
            </select>
          </label>
        </template>
        <template v-else>
          <p>Chi ha risposto correttamente?</p>
          <label class="team" v-for="(t, j) in teams" :key="j">
            <input type="checkbox" v-model="hits" :value="j" />{{ t.name }}
          </label>
        </template>
        <div>
          <button class="primary" @click="score">Conferma punti</button>
        </div></template
      >
      <template v-else-if="q.type !== 3">
        <QuestionTimer :key="i" :seconds="q.seconds" />
        <button class="primary" @click="reveal = true">Mostra soluzione</button>
      </template>
    </template
    >
  </section>
</template>
