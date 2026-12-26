<script setup>
const props = defineProps(["round", "entries", "teams", "scores", "awards"]);
const emit = defineEmits(["score", "confirm"]);

function scoreFor(index, team) {
  return props.scores[index]?.[team] ?? 0;
}

function maxPoints(entry) {
  return entry.question.type === 3 ? (props.awards[entry.index] ?? 0) : entry.question.points;
}
</script>

<template>
  <div class="round-review">
    <h2>Risposte del round {{ round }}</h2>
    <p>Assegna i punti alle squadre o ai giocatori per ogni risposta.</p>
    <div class="round-review-list">
      <article v-for="entry in entries" :key="entry.index" class="round-answer">
        <h3>{{ entry.label }}</h3>
        <p>{{ entry.question.t }}</p>
        <p class="round-solution">{{ entry.question.a }}</p>
        <img
          v-if="entry.question.type === 3 && entry.question.img"
          :src="entry.question.img"
          alt="Immagine della soluzione"
        />
        <p v-if="entry.question.solutionMedia" class="media-note">
          {{ entry.question.solutionMedia }} da aggiungere
        </p>
        <div v-if="maxPoints(entry)" class="round-review-teams">
          <label v-for="(team, j) in teams" :key="j" class="team">
            <template v-if="entry.question.partial && entry.question.type !== 3">
              {{ team.name }}
              <select
                :aria-label="entry.label + ' · ' + team.name + ' · Punti'"
                :value="scoreFor(entry.index, j)"
                @change="emit('score', entry.index, j, +$event.target.value)"
              >
                <option v-for="points in maxPoints(entry) + 1" :key="points" :value="points - 1">
                  {{ points - 1 }} pt
                </option>
              </select>
            </template>
            <template v-else>
              <input
                type="checkbox"
                :aria-label="entry.label + ' · ' + team.name"
                :checked="scoreFor(entry.index, j) > 0"
                @change="emit('score', entry.index, j, $event.target.checked ? maxPoints(entry) : 0)"
              />
              {{ team.name }}
            </template>
          </label>
        </div>
      </article>
    </div>
    <button class="primary" @click="emit('confirm')">Conferma punti del round</button>
  </div>
</template>
