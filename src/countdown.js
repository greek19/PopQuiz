import { computed, onUnmounted, ref } from "vue";

export const defaultSeconds = 25;
export const overtimeSeconds = 15;

export function useCountdown(initialSeconds) {
  const phase = ref("ready");
  const initialDuration = initialSeconds * 1000;
  const time = ref({ duration: initialDuration, remaining: initialDuration });
  const seconds = computed(() => Math.ceil(time.value.remaining / 1000));
  const progress = computed(() => time.value.remaining / time.value.duration);
  let deadline;
  let interval;

  function tick() {
    time.value.remaining = Math.max(0, deadline - performance.now());
    if (!time.value.remaining) {
      clearInterval(interval);
      phase.value = "expired";
    }
  }

  function run() {
    if (phase.value === "running" || !time.value.remaining) return;
    deadline = performance.now() + time.value.remaining;
    phase.value = "running";
    interval = setInterval(tick, 50);
  }

  function pause() {
    if (phase.value !== "running") return;
    clearInterval(interval);
    tick();
    if (time.value.remaining) phase.value = "paused";
  }

  function addTime() {
    if (phase.value === "running") tick();
    const extra = overtimeSeconds * 1000;
    time.value = {
      duration: time.value.duration + extra,
      remaining: time.value.remaining + extra,
    };
    if (phase.value === "running") deadline += extra;
    if (phase.value === "expired") phase.value = "paused";
  }

  function reset(value) {
    clearInterval(interval);
    const duration = value * 1000;
    time.value = { duration, remaining: duration };
    phase.value = "ready";
  }

  onUnmounted(() => clearInterval(interval));

  return { phase, seconds, progress, run, pause, addTime, reset };
}
