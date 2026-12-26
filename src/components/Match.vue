<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { Play, Trophy, Zap } from "@lucide/vue";
import PictureRound from "./PictureRound.vue";
import QuestionTimer from "./QuestionTimer.vue";
import Ranking from "./Ranking.vue";
import mascots from "../assets/quiz-mascots.webp";
import { sections } from "../quiz";
import { checkpointMatch, state, save } from "../storage";

const props = defineProps(["session"]);
const emit = defineEmits(["finish"]);
const { id, quiz, progress } = props.session;
const qs = quiz.ordered
  ? quiz.qs
  : sections(quiz).flatMap((category) => quiz.qs.filter((q) => q.s === category));
const game = ref(progress);
const i = computed(() => game.value.index);
const teams = computed(() => game.value.teams);
const q = computed(() => qs[i.value]);
const reveal = computed(() => game.value.phase === "solution");
const timerControls = ref();
const hits = computed({
  get: () => game.value.hits,
  set: (hits) => advance({ hits }),
});

function advance(update) {
  game.value = {
    ...game.value,
    ...update,
    revision: (game.value.revision ?? 0) + 1,
  };
  checkpointMatch(id, game.value);
}

function lock(award) {
  timerControls.value?.pause();
  advance({ award, phase: "solution" });
}

function partialScore(team, points) {
  advance({ partialScores: { ...game.value.partialScores, [team]: points } });
}

function score() {
  const current = q.value;
  const nextIndex = i.value + 1;
  const next = qs[nextIndex];
  const scoredTeams = teams.value.map((team, j) => {
    const partial = current.partial && current.type !== 3;
    const points = partial
      ? (game.value.partialScores[j] ?? 0)
      : (current.type === 3 ? game.value.award : current.points);
    const scored = partial ? points > 0 : hits.value.includes(j);
    return scored ? { ...team, hits: team.hits + 1, score: team.score + points } : team;
  });
  advance({
    teams: scoredTeams,
    index: nextIndex,
    phase: !next || (!quiz.ordered && current.s !== next.s) ? "board" : "question",
    hits: [],
    partialScores: {},
    timer: null,
  });
  window.scrollTo(0, 0);
}

async function finish() {
  const history = state.value.history;
  const result = {
    matchId: id,
    teams: teams.value,
    title: quiz.title,
    n: qs.length,
    date: new Date().toLocaleString("it-IT"),
  };
  if (!history.some((entry) => entry.matchId === id) &&
      !await save({ history: [result, ...history] })) return;
  emit("finish");
}

onBeforeUnmount(() => timerControls.value?.pause());
</script>
<template>
  <section class="panel stage">
    <div v-if="game.phase === 'intro'" class="match-intro">
      <img :src="mascots" alt="Un cagnolino e un procione si danno il cinque" />
      <h2>Il quiz sta per iniziare!</h2>
      <p>{{ quiz.title }} · {{ qs.length }} domande</p>
      <p>Il timer parte appena compare la prima domanda.</p>
      <button class="primary" @click="advance({ phase: 'question' })">
        <Play fill="currentColor" aria-hidden="true" />Via al quiz
      </button>
    </div>
    <template v-else-if="game.phase === 'board'"
      ><Trophy class="cup" />
      <h2>{{ q ? "Fine sezione · " + qs[i - 1].s : "Classifica finale" }}</h2>
      <Ranking :teams="teams" :total="i" /><button
        class="primary"
        @click="q ? advance({ phase: 'question' }) : finish()"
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
      <PictureRound
        v-if="q.type === 3"
        :key="i"
        ref="timerControls"
        :question="q"
        :saved="game.timer"
        :revealed="reveal"
        :award="game.award"
        @checkpoint="advance({ timer: $event })"
        @lock="lock"
      />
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
            <select :value="game.partialScores[j] ?? 0" @change="partialScore(j, +$event.target.value)">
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
        <QuestionTimer
          :key="i"
          ref="timerControls"
          :seconds="q.seconds"
          :saved="game.timer"
          @checkpoint="advance({ timer: $event })"
        />
        <button class="primary" @click="lock(0)">Mostra soluzione</button>
      </template>
    </template
    >
  </section>
</template>
