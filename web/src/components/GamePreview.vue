<template>
  <div class="game-art" :class="`game-art--${game.preview}`">
    <div v-if="game.preview === 'race'" class="race-scene" aria-hidden="true">
      <div class="race-skyline skyline-back" />
      <div class="race-skyline skyline-front" />
      <div class="track-outer">
        <div class="track-inner">
          <div class="track-center-line" />
          <div class="race-car car-pink"><span /></div>
          <div class="race-car car-cyan"><span /></div>
          <div class="race-car car-yellow"><span /></div>
        </div>
      </div>
      <div class="art-label"><span class="art-label-dot" /> START YOUR ENGINES</div>
      <span class="art-number">01 / SPEED</span>
    </div>

    <div v-else-if="game.preview === 'rage'" class="rage-scene">
      <div class="rage-stars">✳ <span>✦</span> ✳ <span>✧</span></div>
      <div class="platform platform-one" />
      <div class="platform platform-two" />
      <div class="platform platform-three" />
      <div class="jump-ball"><span /></div>
      <div class="steak-ad">
        <span class="ad-kicker">A VERY IMPORTANT MESSAGE</span>
        <strong>eat steak now <span>🥩</span></strong>
        <button class="eat-button" type="button" @click.stop="emit('eatSteak')">
          {{ steakEaten ? 'YUM!' : 'EAT' }} <span aria-hidden="true">↗</span>
        </button>
      </div>
      <span class="art-number">02 / MAYHEM</span>
    </div>

    <div v-else class="generic-scene" aria-hidden="true">
      <span>{{ game.icon }}</span>
    </div>

    <span class="game-number">{{ (index + 1).toString().padStart(2, '0') }}</span>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  game: {
    preview: string
    icon: string
  }
  index: number
  steakEaten: boolean
}>()

const emit = defineEmits<{
  eatSteak: []
}>()
</script>
