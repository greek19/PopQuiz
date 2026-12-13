<script setup>
import { ref, onMounted } from "vue";
import { X } from "@lucide/vue";
defineProps(["title"]);
defineEmits(["close"]);
const dialog = ref();
onMounted(() => dialog.value.showModal());
</script>
<template>
  <dialog ref="dialog" :aria-label="title" @cancel.prevent="$emit('close')">
    <div class="row">
      <h2>{{ title }}</h2>
      <button class="icon push" aria-label="Chiudi" @click="$emit('close')">
        <X />
      </button>
    </div>
    <slot />
  </dialog>
</template>
