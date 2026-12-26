<script setup>
defineProps(["round", "entries", "teams", "scores"]);
const emit = defineEmits(["score", "confirm", "back"]);
const pointChoices = [0, 1, 2, 3];
</script>

<template>
  <div class="round-review">
    <h2>Risposte del round {{ round }}</h2>
    <p>Scegli da 0 a 3 punti per ogni risposta.</p>
    <button @click="emit('back')">Torna alle domande del round</button>
    <div class="round-review-list">
      <article v-for="entry in entries" :key="entry.index" class="round-answer">
        <h3>{{ entry.label }}</h3>
        <p>{{ entry.question.t }}</p>
        <p class="round-solution">{{ entry.question.a }}</p>
        <p v-if="entry.question.scoreNote">{{ entry.question.scoreNote }}</p>
        <img
          v-if="entry.question.type === 3 && entry.question.img"
          :src="entry.question.img"
          alt="Immagine della soluzione"
        />
        <p v-if="entry.question.solutionMedia" class="media-note">
          {{ entry.question.solutionMedia }} da aggiungere
        </p>
        <div class="round-review-teams">
          <fieldset v-for="(team, j) in teams" :key="j" class="round-score">
            <legend>{{ team.name }}</legend>
            <div class="round-score-options">
              <label v-for="points in pointChoices" :key="points">
                <input
                  type="radio"
                  :name="'score-' + entry.index + '-' + j"
                  :aria-label="entry.label + ' · ' + team.name + ' · ' + points + ' punti'"
                  :value="points"
                  :checked="(scores[entry.index]?.[j] ?? 0) === points"
                  @change="emit('score', entry.index, j, points)"
                />
                <span>{{ points }}</span>
              </label>
            </div>
          </fieldset>
        </div>
      </article>
    </div>
    <button class="primary" @click="emit('confirm')">Conferma punti del round</button>
  </div>
</template>
