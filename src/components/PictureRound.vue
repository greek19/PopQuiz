<script setup>
import { computed, ref, watch } from "vue";
import { Clock3, Pause, Zap } from "@lucide/vue";
import { defaultSeconds, overtimeSeconds, useCountdown } from "../countdown";
const props = defineProps(["question", "saved", "revealed", "award", "nextLabel"]);
const { question, saved } = props;
const emit = defineEmits(["lock", "checkpoint"]);
const side = 5,
  total = side * side;
const image = ref("loading"),
  exposed = ref(saved?.exposed ?? 0),
  layer = ref(),
  photo = ref();
const points = computed(() => props.revealed ? props.award :
  Math.round(question.points * (1 - 0.9 * exposed.value)),
);
const order = saved?.order ? [...saved.order] : Array.from({ length: total }, (_, i) => i);
if (!saved?.order) {
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
}
const { phase, seconds, progress, run, pause, addTime } =
  useCountdown(question.seconds ?? defaultSeconds, saved, (timer) =>
    emit("checkpoint", { ...timer, order, exposed: exposed.value }),
  );
let drawn = 0;
function ready() {
  const img = photo.value;
  layer.value.width = img.naturalWidth;
  layer.value.height = img.naturalHeight;
  image.value = "ready";
  uncover(props.revealed ? total : Math.floor(exposed.value * total));
  if (!props.revealed && phase.value === "ready") run();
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
watch(progress, (remaining) => {
  if (image.value !== "ready" || props.revealed) return;
  exposed.value = Math.max(exposed.value, 1 - remaining);
  uncover(Math.floor(exposed.value * total));
}, { flush: "sync" });

function reveal() {
  pause();
  if (!props.nextLabel) uncover(total);
  emit("lock", points.value);
}
defineExpose({ pause });
</script>
<template>
  <div class="round">
    <div class="meter">
      <strong v-if="!nextLabel"><Zap fill="currentColor" />{{ points }} pt</strong
      ><b><Clock3 />{{ seconds }} s</b>
    </div>
    <div class="clock">
      <div :style="{ width: progress * 100 + '%' }"></div>
    </div>
    <div class="frame" v-show="image === 'ready'">
      <img
        ref="photo"
        :src="question.img"
        alt="Foto da indovinare"
        @load="ready"
        @error="image = 'error'"
      />
      <canvas ref="layer" aria-hidden="true"></canvas>
      <div class="lines" v-if="!revealed && phase !== 'expired'"></div>
    </div>
    <p v-if="image === 'loading'">Caricamento…</p>
    <template v-else-if="image === 'error' && !revealed">
      <p>Immagine non disponibile.</p>
      <button @click="emit('lock', 0)">{{ nextLabel || "Salta senza punti" }}</button>
    </template>
    <template v-else-if="image === 'ready' && !revealed">
      <p v-if="phase === 'expired'" role="status">Tempo scaduto<template v-if="!nextLabel"> · Punteggio minimo</template></p>
      <div class="row controls">
        <button v-if="phase === 'running'" class="primary" @click="pause">
          <Pause />Ferma tempo
        </button>
        <button v-else-if="phase === 'paused'" @click="run">Riprendi</button>
        <button @click="addTime">+{{ overtimeSeconds }} s</button>
        <button @click="reveal">{{ nextLabel || "Mostra soluzione" }}</button>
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
