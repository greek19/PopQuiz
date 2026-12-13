<script setup>
import { computed, ref, onUnmounted, onMounted } from "vue";
import { Clock3, Pause, Play, Zap } from "@lucide/vue";
const { question } = defineProps(["question"]);
const emit = defineEmits(["lock"]);
const side = 5,
  total = side * side,
  duration = question.seconds * 1000;
const phase = ref("loading"),
  elapsed = ref(0),
  layer = ref(),
  photo = ref();
const ratio = computed(() => elapsed.value / duration);
const points = computed(() =>
  Math.round(question.points * (1 - 0.9 * ratio.value)),
);
const order = Array.from({ length: total }, (_, i) => i);
for (let i = total - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [order[i], order[j]] = [order[j], order[i]];
}
let start,
  timer,
  drawn = 0;
function ready() {
  const img = photo.value;
  layer.value.width = img.naturalWidth;
  layer.value.height = img.naturalHeight;
  phase.value = "ready";
}
// Only the uncovered tiles are copied onto the transparent foreground.
function uncover(count) {
  const canvas = layer.value,
    ctx = canvas.getContext("2d");
  while (drawn < count) {
    const tile = order[drawn++],
      col = tile % side,
      row = Math.floor(tile / side);
    const x = Math.round((col * canvas.width) / side),
      y = Math.round((row * canvas.height) / side);
    const w = Math.round(((col + 1) * canvas.width) / side) - x,
      h = Math.round(((row + 1) * canvas.height) / side) - y;
    if (w && h) ctx.drawImage(photo.value, x, y, w, h, x, y, w, h);
  }
}
function tick() {
  elapsed.value = Math.min(duration, performance.now() - start);
  uncover(Math.floor(ratio.value * total));
  if (elapsed.value >= duration) {
    clearInterval(timer);
    phase.value = "end";
  }
}
function run() {
  start = performance.now() - elapsed.value;
  phase.value = "running";
  timer = setInterval(tick, 50);
}
function pause() {
  if (phase.value !== "running") return;
  clearInterval(timer);
  tick();
  if (phase.value !== "end") phase.value = "paused";
}
function reveal() {
  pause();
  uncover(total);
  phase.value = "solution";
  emit("lock", points.value);
}
function visibility() {
  if (document.hidden) pause();
}
onMounted(() => document.addEventListener("visibilitychange", visibility));
onUnmounted(() => {
  clearInterval(timer);
  document.removeEventListener("visibilitychange", visibility);
});
</script>
<template>
  <div class="round">
    <div class="meter">
      <strong><Zap fill="currentColor" />{{ points }} pt</strong
      ><b><Clock3 />{{ Math.ceil((duration - elapsed) / 1000) }} s</b>
    </div>
    <div class="clock">
      <div :style="{ width: (1 - ratio) * 100 + '%' }"></div>
    </div>
    <div class="frame" v-show="!['loading', 'error'].includes(phase)">
      <img
        ref="photo"
        :src="question.img"
        alt="Foto da indovinare"
        @load="ready"
        @error="phase = 'error'"
      />
      <canvas ref="layer" aria-hidden="true"></canvas>
      <div class="lines" v-if="phase !== 'solution' && phase !== 'end'"></div>
    </div>
    <p v-if="phase === 'loading'">Caricamento…</p>
    <template v-else-if="phase === 'error'"
      ><p>Immagine non disponibile.</p>
      <button
        @click="
          emit('lock', 0);
          phase = 'solution';
        "
      >
        Salta senza punti
      </button></template
    >
    <template v-else-if="phase !== 'solution'">
      <p v-if="phase === 'end'">Tempo scaduto · Punteggio minimo</p>
      <button v-if="phase === 'ready'" class="primary" @click="run">
        <Play />Avvia tempo
      </button>
      <button v-else-if="phase === 'running'" class="primary" @click="pause">
        <Pause />Ferma tempo
      </button>
      <div v-else class="row controls">
        <button class="primary" @click="reveal">Mostra soluzione</button>
        <button v-if="phase === 'paused'" @click="run">Riprendi</button>
      </div>
    </template>
  </div>
</template>
<style scoped>
.round {
  max-width: 620px;
  margin: auto;
}
.meter,
.meter > * {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 21px;
  font-variant-numeric: tabular-nums;
}
.meter strong {
  background: var(--yellow);
  border: var(--edge);
  border-radius: 16px;
  padding: 4px 12px;
}
.clock {
  background: white;
  border: var(--edge);
  height: 12px;
  border-radius: 20px;
  overflow: hidden;
  margin: 12px 0;
}
.clock div {
  background: #7134ee;
  height: 100%;
}
.frame {
  position: relative;
  width: fit-content;
  max-width: 100%;
  margin: auto;
  border: var(--edge);
  border-radius: 18px;
  overflow: hidden;
  background: var(--ink);
  isolation: isolate;
}
.frame img {
  width: auto;
  height: auto;
  max-height: 42dvh;
  max-width: 100%;
  margin: 0;
  filter: blur(32px);
  transform: scale(1.25);
}
.frame canvas,
.lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.lines {
  background:
    linear-gradient(to right, #ffffff66 1px, transparent 1px),
    linear-gradient(to bottom, #ffffff66 1px, transparent 1px);
  background-size: 20% 20%;
}
.controls {
  justify-content: center;
  margin-top: 16px;
}
.controls button {
  margin: 0;
}
.round p {
  margin: 12px auto;
}
</style>
