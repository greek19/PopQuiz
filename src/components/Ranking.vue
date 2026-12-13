<script setup>
import { computed } from "vue";
const props = defineProps(["teams", "total"]);
const sorted = computed(() =>
  [...props.teams].sort((a, b) => b.score - a.score),
);
</script>
<template>
  <div class="row score" v-for="t in sorted" :key="t.name">
    <b
      ><span class="rank"
        >{{ sorted.findIndex((x) => x.score === t.score) + 1 }}º</span
      >
      {{ t.name }}</b
    ><small class="push">{{ t.hits }} / {{ total }} corrette</small
    ><strong>{{ t.score }} pt</strong>
  </div>
</template>
