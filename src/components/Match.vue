<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { Play, Trophy, Zap } from "@lucide/vue";
import PictureRound from "./PictureRound.vue";
import QuestionTimer from "./QuestionTimer.vue";
import Ranking from "./Ranking.vue";
import RoundReview from "./RoundReview.vue";
import mascots from "../assets/quiz-mascots.webp";
import question9Video from "../assets/domanda-9.mp4?url";
import question13Audio from "../assets/domanda-13.mp3?url";
import roundTwoJollyImage from "../assets/jolly-round-2.png";
import question37Image from "../assets/domanda-37.jpeg";
import question38Image from "../assets/domanda-38.jpeg";
import question46Image from "../assets/domanda-46.webp";
import roundThreeJollyAudio from "../assets/jolly-round-3.mp3?url";
import { pupoAnswer } from "../pub-quiz";
import { playableRoundQuestions, sections } from "../quiz";
import { checkpointMatch, state, save } from "../storage";

const props = defineProps(["session"]);
const emit = defineEmits(["finish"]);
const { id, quiz, progress } = props.session;
const entries = quiz.roundCount ? playableRoundQuestions(quiz) : null;
const qs = entries?.map(({ question }) => question) ??
  (quiz.ordered ? quiz.qs : sections(quiz).flatMap((category) =>
    quiz.qs.filter((q) => q.s === category),
  ));
const game = ref(progress);
const i = computed(() => game.value.index);
const teams = computed(() => game.value.teams);
const q = computed(() => qs[i.value]);
const roundEntries = computed(() =>
  entries?.filter(({ question }) => question.round === q.value?.round),
);
const roundScores = computed(() => Object.fromEntries(
  Object.entries(game.value.roundScores ?? {}).map(([question, scores]) => [
    question,
    Object.fromEntries(Object.entries(scores).map(([team, points]) => [team, Math.min(points, 3)])),
  ]),
));
const previousInRound = computed(() => entries && qs[i.value - 1]?.round === q.value?.round);
const nextInRound = computed(() => qs[i.value + 1]?.round === q.value?.round);
const nextLabel = computed(() =>
  nextInRound.value ? "Prossima domanda" : "Mostra risposte del round",
);
const hasQuestion9Video = computed(() =>
  quiz.id === "pub-quiz-docx" && q.value?.round === 1 && q.value.media === "Video" &&
  q.value.a === "Spot Omnitel - Megan Gale (2001)",
);
const audioSource = computed(() => {
  const question = q.value;
  if (quiz.id !== "pub-quiz-docx" || question?.media !== "Audio") return;
  if (question.a === "Where’s the love/ Black Eyed Peas") return question13Audio;
  if (question.jolly && question.a === pupoAnswer) return roundThreeJollyAudio;
});
const hasRoundTwoJollyImage = computed(() =>
  quiz.id === "pub-quiz-docx" && q.value?.round === 2 && q.value.jolly &&
  q.value.a === "Lombardia",
);
const hasQuestion37Image = computed(() =>
  quiz.id === "pub-quiz-docx" && q.value?.round === 4 && !q.value.jolly &&
  q.value.a === "Quokka.",
);
const hasQuestion38Image = computed(() =>
  quiz.id === "pub-quiz-docx" && q.value?.round === 4 && !q.value.jolly &&
  q.value.a === "Mafalde, Fregula, Mezze penne lisce",
);
const hasQuestion46Image = computed(() =>
  quiz.id === "pub-quiz-docx" && q.value?.round === 5 && !q.value.jolly &&
  q.value.a === "Tanzania",
);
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

function showRoundQuestion(index, phase = "question") {
  timerControls.value?.pause();
  const roundTimers = { ...game.value.roundTimers };
  if (game.value.phase === "question") roundTimers[i.value] = game.value.timer;
  advance({
    phase,
    index,
    roundTimers,
    timer: phase === "question" ? roundTimers[index] ?? null : null,
  });
  window.scrollTo(0, 0);
}

function lock(award) {
  if (!entries) {
    timerControls.value?.pause();
    advance({ award, phase: "solution" });
    return;
  }
  if (nextInRound.value) showRoundQuestion(i.value + 1);
  else showRoundQuestion(i.value, "round-review");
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

function roundScore(question, team, points) {
  const scores = roundScores.value;
  advance({
    roundScores: { ...scores, [question]: { ...scores[question], [team]: points } },
  });
}

function confirmRound() {
  const scores = Object.values(roundScores.value);
  const scoredTeams = teams.value.map((team, j) => {
    const points = scores.map((score) => score[j] ?? 0);
    return {
      ...team,
      hits: team.hits + points.filter((points) => points > 0).length,
      score: team.score + points.reduce((sum, points) => sum + points, 0),
    };
  });
  const nextIndex = i.value + 1;
  advance({
    teams: scoredTeams,
    index: nextIndex,
    phase: nextIndex < qs.length ? "round-ready" : "board",
    roundScores: {},
    roundTimers: {},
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
      <p>{{ quiz.title }} · {{ entries ? quiz.roundCount + " round" : qs.length + " domande" }}</p>
      <p v-if="entries">Le risposte si vedono alla fine di ogni round.</p>
      <p v-else>Il timer parte appena compare la prima domanda.</p>
      <button class="primary" @click="advance({ phase: 'question' })">
        <Play fill="currentColor" aria-hidden="true" />Via al quiz
      </button>
    </div>
    <RoundReview
      v-else-if="game.phase === 'round-review'"
      :round="q.round"
      :entries="roundEntries"
      :teams="teams"
      :scores="roundScores"
      @score="roundScore"
      @confirm="confirmRound"
      @back="showRoundQuestion(i)"
    />
    <div v-else-if="game.phase === 'round-ready'" class="match-intro">
      <h2>Round {{ q.round }} di {{ quiz.roundCount }}</h2>
      <Ranking :teams="teams" :total="i" />
      <button class="primary" @click="advance({ phase: 'question' })">
        <Play fill="currentColor" aria-hidden="true" />Inizia round {{ q.round }}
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
        ><b v-if="entries">Round {{ q.round }} / {{ quiz.roundCount }} · {{ entries[i].label }}</b>
        <b v-else>{{ i + 1 }} / {{ qs.length }}</b
        ><strong v-if="!entries && q.type !== 3"
          ><Zap fill="currentColor" />{{ q.points }} pt</strong
        >
      </div>
      <div class="track">
        <div :style="{ width: (entries
          ? (roundEntries.indexOf(entries[i]) + 1) / roundEntries.length
          : (i + 1) / qs.length) * 100 + '%' }"></div>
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
        :next-label="entries ? nextLabel : undefined"
        @checkpoint="advance({ timer: $event })"
        @lock="lock"
      />
      <img v-else-if="q.img" :src="q.img" alt="Indizio" />
      <img
        v-else-if="hasRoundTwoJollyImage"
        :src="roundTwoJollyImage"
        class="question-clue"
        alt="Sagoma della regione da indovinare"
      />
      <img
        v-else-if="hasQuestion37Image"
        :src="question37Image"
        class="question-clue"
        alt="Foto dell’animale da riconoscere"
      />
      <img
        v-else-if="hasQuestion38Image"
        :src="question38Image"
        class="question-clue"
        alt="Foto della pasta da riconoscere"
      />
      <img
        v-else-if="hasQuestion46Image"
        :src="question46Image"
        class="question-clue"
        alt="Bandiera da riconoscere"
      />
      <video
        v-else-if="!reveal && hasQuestion9Video"
        :key="i"
        :src="question9Video"
        class="question-video"
        controls
        playsinline
        preload="metadata"
        aria-label="Video da guardare"
      ></video>
      <audio
        v-else-if="!reveal && audioSource"
        :key="i"
        :src="audioSource"
        class="question-audio"
        controls
        preload="metadata"
        aria-label="Audio da indovinare"
      ></audio>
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
      </template>
      <div v-if="!reveal && (previousInRound || q.type !== 3)" class="row controls question-navigation">
        <button v-if="previousInRound" @click="showRoundQuestion(i - 1)">Domanda precedente</button>
        <button v-if="q.type !== 3" class="primary" @click="lock(0)">
          {{ entries ? nextLabel : "Mostra soluzione" }}
        </button>
      </div>
    </template
    >
  </section>
</template>
