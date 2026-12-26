<script setup>
import { ref } from "vue";
import { Clock3 } from "@lucide/vue";
import { defaultSeconds, overtimeSeconds, useCountdown } from "../countdown";

const props = defineProps({ seconds: Number });
const duration = ref(props.seconds ?? defaultSeconds);
const { phase, seconds, progress, run, pause, addTime, reset } =
  useCountdown(duration.value);

const validDuration = () => Number.isInteger(duration.value) && duration.value > 0;
function updateDuration(event) {
  duration.value = event.target.valueAsNumber;
  if (validDuration()) reset(duration.value);
}

function extend() {
  if (phase.value === "ready") {
    duration.value += overtimeSeconds;
    reset(duration.value);
    return;
  }
  addTime();
}
</script>

<template>
  <div class="round question-timer">
    <div class="meter">
      <b><Clock3 aria-hidden="true" />{{ seconds }} s</b>
      <span v-if="phase === 'expired'" role="status">Tempo scaduto</span>
      <label v-else-if="phase === 'ready'" class="timer-duration">
        Durata (s)
        <input
          type="number"
          min="1"
          step="1"
          :value="Number.isFinite(duration) ? duration : ''"
          @input="updateDuration"
        />
      </label>
    </div>
    <div class="clock" aria-hidden="true">
      <div :style="{ width: progress * 100 + '%' }"></div>
    </div>
    <div class="row controls">
      <button v-if="phase === 'running'" @click="pause">Pausa</button>
      <button
        v-else
        :disabled="phase === 'expired' || !validDuration()"
        @click="run"
      >
        {{ phase === "ready" ? "Avvia timer" : "Riprendi" }}
      </button>
      <button
        :disabled="phase === 'ready' && !validDuration()"
        @click="extend"
      >+{{ overtimeSeconds }} s</button>
    </div>
  </div>
</template>
