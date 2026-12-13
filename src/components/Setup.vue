<script setup>
import Modal from "./Modal.vue";
import { state, save } from "../storage";
import { ref, watch } from "vue";
const props = defineProps(["quiz"]),
  emit = defineEmits(["close", "begin"]);
const mode = ref(state.value.mode),
  count = ref(state.value.count),
  names = ref([]);
watch(
  [mode, count],
  ([m, n], [old]) => {
    if (m !== old) names.value = [];
    if (Number.isInteger(n) && n >= 1 && n <= 30)
      names.value = Array.from(
        { length: n },
        (_, i) => names.value[i] ?? (m ? "Giocatore " : "Squadra ") + (i + 1),
      );
  },
  { immediate: true },
);
async function submit() {
  if (!props.quiz) {
    if (await save({ mode: mode.value, count: count.value })) emit("close");
    return;
  }
  if (
    names.value.includes("") ||
    new Set(names.value).size !== names.value.length
  )
    return alert("Scegli nomi distinti e non vuoti.");
  emit(
    "begin",
    names.value.map((name) => ({ name, hits: 0, score: 0 })),
  );
}
</script>
<template>
  <Modal :title="quiz?.title || 'Impostazioni'" @close="emit('close')"
    ><form @submit.prevent="submit">
      <label
        >Modalità<select v-model="mode">
          <option :value="0">Squadre</option>
          <option :value="1">Giocatori singoli</option>
        </select></label
      >
      <label
        >{{ mode ? "Numero di giocatori" : "Numero di squadre"
        }}<input type="number" min="1" max="30" required v-model="count"
      /></label>
      <template v-if="quiz"
        ><label v-for="(_, i) in names" :key="i"
          >{{ mode ? "Giocatore" : "Squadra" }} {{ i + 1
          }}<input required v-model.trim="names[i]" /></label
      ></template>
      <button class="primary">{{ quiz ? "Inizia partita" : "Salva" }}</button>
    </form></Modal
  >
</template>
