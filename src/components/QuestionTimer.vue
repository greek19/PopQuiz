<script setup>
import { onMounted, ref, watch } from "vue";
import { Clock3 } from "@lucide/vue";
import { defaultSeconds, overtimeSeconds, useCountdown } from "../countdown";

const props = defineProps({ seconds: Number, saved: Object });
const emit = defineEmits(["checkpoint"]);
const { phase, seconds, progress, run, pause, addTime, setTime } =
  useCountdown(props.seconds ?? defaultSeconds, props.saved, (timer) => emit("checkpoint", timer));
const duration = ref(null);

function applyDuration() {
  setTime(duration.value);
}

watch([phase, seconds], ([status, remaining]) => {
  if (status === "paused") duration.value = remaining || props.seconds || defaultSeconds;
}, { immediate: true });

onMounted(() => {
  if (phase.value === "ready") run();
});
defineExpose({ pause });
</script>

<template>
  <div class="round question-timer">
    <div class="meter">
      <b><Clock3 aria-hidden="true" />{{ seconds }} s</b>
      <span v-if="phase === 'expired'" role="status">Tempo scaduto</span>
    </div>
    <div class="clock" aria-hidden="true">
      <div :style="{ width: progress * 100 + '%' }"></div>
    </div>
    <div class="row controls">
      <button v-if="phase === 'running'" @click="pause">Pausa</button>
      <button v-else-if="phase === 'paused'" @click="run">Riprendi</button>
      <button @click="addTime">+{{ overtimeSeconds }} s</button>
    </div>
    <form v-if="phase === 'paused'" class="row controls" @submit.prevent="applyDuration">
      <label class="timer-duration">
        Tempo rimanente (s)
        <input type="number" min="1" step="1" required v-model="duration" />
      </label>
      <button>Imposta tempo</button>
    </form>
  </div>
</template>
