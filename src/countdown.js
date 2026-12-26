import { computed, onMounted, onUnmounted, ref } from "vue";

export const defaultSeconds = 25;
export const overtimeSeconds = 15;

export function useCountdown(initialSeconds, saved, onChange) {
  const phase = ref(saved?.phase === "running" ? "paused" : (saved?.phase ?? "ready"));
  const initialDuration = initialSeconds * 1000;
  const time = ref({
    duration: saved?.duration ?? initialDuration,
    remaining: saved?.remaining ?? initialDuration,
  });
  const seconds = computed(() => Math.ceil(time.value.remaining / 1000));
  const progress = computed(() => time.value.remaining / time.value.duration);
  let deadline;
  let interval;

  function checkpoint() {
    onChange({ ...time.value, phase: phase.value });
  }

  function tick() {
    time.value.remaining = Math.max(0, deadline - performance.now());
    if (!time.value.remaining) {
      clearInterval(interval);
      phase.value = "expired";
      checkpoint();
    }
  }

  function run() {
    if (phase.value === "running" || !time.value.remaining) return;
    if (document.hidden) {
      phase.value = "paused";
      checkpoint();
      return;
    }
    deadline = performance.now() + time.value.remaining;
    phase.value = "running";
    interval = setInterval(tick, 50);
    checkpoint();
  }

  function pause() {
    if (phase.value !== "running") return;
    clearInterval(interval);
    tick();
    if (time.value.remaining) {
      phase.value = "paused";
      checkpoint();
    }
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
    checkpoint();
  }

  function setTime(value) {
    clearInterval(interval);
    const duration = value * 1000;
    time.value = { duration, remaining: duration };
    phase.value = "paused";
    checkpoint();
  }

  function onVisibilityChange() {
    if (document.hidden) pause();
  }

  onMounted(() => {
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", pause);
  });
  onUnmounted(() => {
    clearInterval(interval);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pagehide", pause);
  });

  return { phase, seconds, progress, run, pause, addTime, setTime };
}
