<template>
  <main class="game-hub" @pointerenter="updateCursor" @pointermove="updateCursor" @pointerleave="hideCursor">
    <svg
      class="neon-background"
      viewBox="0 0 1440 1000"
      preserveAspectRatio="none"
      :style="{ '--avatar-color': selectedAvatar.hex }"
      aria-hidden="true"
    >
      <path d="M-100 115 C180 180 190 400 -60 540" />
      <path d="M-120 175 C220 240 215 475 -40 610" />
      <path d="M1540 150 C1260 230 1270 470 1510 590" />
      <path d="M1560 220 C1230 300 1300 520 1530 665" />
      <path d="M-90 850 C190 710 385 930 650 790 S1080 690 1530 850" />
    </svg>
    <div class="hub-shell">
      <section class="hub-intro neon-frame" aria-labelledby="hub-title">
        <div class="intro-copy">
          <p class="eyebrow"><span class="status-dot" /> YOUR NEXT FAVORITE IS HERE</p>
          <h1 id="hub-title">PEBBLE <span>ARCADE</span></h1>
          <p class="intro-description">
            Two ways to play. Plenty of room for more.
          </p>
        </div>
        <div class="game-count" :aria-label="`${filteredGames.length} games available`">
          <span class="count-number">{{ filteredGames.length.toString().padStart(2, '0') }}</span>
          <span class="count-label">GAMES<br />READY</span>
        </div>
        <div class="intro-orbit orbit-one" />
        <div class="intro-orbit orbit-two" />
      </section>

      <section v-if="!selectedGame" class="games-section" aria-labelledby="games-heading">
        <div class="section-heading">
          <div>
            <p class="eyebrow">THE ARCADE</p>
            <h2 id="games-heading">Choose your game<span class="heading-period">.</span></h2>
          </div>
        </div>

        <div class="game-tools">
          <label class="search-box">
            <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" />
            </svg>
            <span class="visually-hidden">Search games</span>
            <input v-model="searchQuery" type="search" placeholder="Search games..." autocomplete="off" />
          </label>

          <div class="avatar-picker" aria-label="Choose your stickman skin">
            <svg
              class="avatar-preview"
              viewBox="0 0 40 56"
              role="img"
              :aria-label="`${selectedAvatar.name} stickman avatar`"
              :style="{ '--avatar-color': selectedAvatar.hex }"
            >
              <circle cx="20" cy="8" r="6" />
              <g class="avatar-face" aria-hidden="true">
                <circle cx="17.5" cy="7" r="0.85" />
                <circle cx="22.5" cy="7" r="0.85" />
                <path d="M17.5 10.5q2.5 2.5 5 0" />
              </g>
              <path d="M20 16v19m0-14L9 30m11-9 11 9M20 35 11 51m9-16 9 16" />
            </svg>
            <div class="avatar-options" role="group" aria-label="Stickman skin color">
              <button
                v-for="avatar in avatars"
                :key="avatar.name"
                class="avatar-option"
                :class="{ 'avatar-option--selected': selectedAvatar.name === avatar.name }"
                :style="{ '--avatar-color': avatar.hex }"
                type="button"
                :aria-label="`${avatar.name} stickman skin`"
                :aria-pressed="selectedAvatar.name === avatar.name"
                @click="selectedAvatar = avatar"
              />
            </div>
          </div>
        </div>

        <div class="game-grid">
          <article
            v-for="(game, index) in filteredGames"
            :key="game.id"
            class="game-card neon-frame"
            :style="{ '--card-index': index }"
            @click="openGame(game)"
          >
            <GamePreview
              :game="game"
              :index="index"
              :steak-eaten="steakEaten"
              @eat-steak="eatSteak"
            />

            <div class="game-details">
              <div class="game-copy">
                <p class="game-category">{{ game.category }}</p>
                <h3>
                  <button class="game-title-button" type="button" @click.stop="openGame(game)">
                    {{ game.name }}
                  </button>
                </h3>
                <p class="game-description">{{ game.description }}</p>
              </div>
              <a
                class="play-link"
                :href="game.url"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="`Play ${game.name} (opens in a new tab)`"
                @click.stop
              >
                <span>PLAY</span><span class="play-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
        </div>
        <p v-if="filteredGames.length === 0" class="empty-state" role="status">
          No games found. Try a different search.
        </p>
      </section>

      <section v-else class="game-detail-view" aria-labelledby="game-detail-title">
        <button class="back-to-games" type="button" @click="selectedGame = null">
          <span aria-hidden="true">←</span> BACK TO GAMES
        </button>
        <article class="game-detail-card neon-frame">
          <div class="game-detail-art">
            <GamePreview
              :game="selectedGame"
              :index="games.indexOf(selectedGame)"
              :steak-eaten="steakEaten"
              @eat-steak="eatSteak"
            />
          </div>
          <div class="game-detail-content">
            <p class="game-category">{{ selectedGame.category }}</p>
            <h2 id="game-detail-title">{{ selectedGame.name }}</h2>
            <p class="game-detail-label">DESCRIPTION</p>
            <p class="game-detail-description">{{ selectedGame.detailDescription }}</p>
            <a
              class="play-link play-link--large"
              :href="selectedGame.url"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>PLAY GAME</span><span class="play-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      </section>

      <footer class="hub-footer">
        <span><span class="footer-spark">✳</span> MORE GAMES, MORE GOOD TIMES</span>
        <span class="footer-right">BUILT FOR THE LOVE OF PLAY <span>©</span></span>
      </footer>
    </div>
    <div
      v-if="cursorVisible"
      class="arcade-cursor"
      :style="{
        left: `${cursorPosition.x}px`,
        top: `${cursorPosition.y}px`,
        '--cursor-color': selectedAvatar.hex,
      }"
      aria-hidden="true"
    />
  </main>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import GamePreview from '@/components/GamePreview.vue'

const games = [
  {
    id: 'racing-game',
    name: 'Racing Game',
    category: 'ARCADE · RACING',
    description: 'Hit the track, find your line, and race for the finish.',
    detailDescription: '',
    url: 'https://pebblejoystick.com/',
    preview: 'race',
    icon: '🏁',
  },
  {
    id: 'rage-runner',
    name: 'Rage Runner',
    category: 'PLATFORMER · CHALLENGE',
    description: 'Keep moving, nail your jumps, and try not to rage.',
    detailDescription: '',
    url: 'https://rage-runner.pebblejoystick.com/',
    preview: 'rage',
    icon: '⚡',
  },
]

const steakEaten = ref(false)
const searchQuery = ref('')
const avatars = [
  { name: 'Red', hex: '#ff4b5c' },
  { name: 'Orange', hex: '#ff9638' },
  { name: 'Yellow', hex: '#ffdf45' },
  { name: 'Green', hex: '#4ee879' },
  { name: 'Blue', hex: '#4b8dff' },
  { name: 'Purple', hex: '#b55cff' },
]
const selectedAvatar = ref(avatars[0]!)
const selectedGame = ref<(typeof games)[number] | null>(null)
const cursorVisible = ref(false)
const cursorPosition = ref({ x: 0, y: 0 })
const filteredGames = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return games
  return games.filter((game) =>
    [game.name, game.category, game.description].some((value) => value.toLowerCase().includes(query)),
  )
})

function eatSteak() {
  steakEaten.value = true
}

function updateCursor(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  cursorPosition.value = { x: event.clientX, y: event.clientY }
  cursorVisible.value = true
}

function hideCursor() {
  cursorVisible.value = false
}

function openGame(game: (typeof games)[number]) {
  selectedGame.value = game
}
</script>

<style>
@property --neon-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}

.game-hub {
  --page-bg: #090a10;
  --panel-bg: #11121b;
  --text-main: #f5f3fa;
  --text-muted: #9291a3;
  --neon: conic-gradient(
    from var(--neon-angle),
    #39f5ef,
    #4b8dff,
    #b54bff,
    #ff45cb,
    #39f5ef
  );
  position: relative;
  isolation: isolate;
  min-height: calc(100vh - 64px);
  overflow: hidden;
  padding: clamp(36px, 6vw, 78px) 24px 24px;
  color: var(--text-main);
  background:
    radial-gradient(ellipse at 82% 8%, rgb(91 40 122 / 15%), transparent 32%),
    radial-gradient(ellipse at 4% 48%, rgb(21 91 119 / 10%), transparent 33%),
    var(--page-bg);
  font-family: "Roboto", sans-serif;
}

.neon-background {
  position: absolute;
  z-index: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: none;
  pointer-events: none;
  filter: drop-shadow(0 0 7px var(--avatar-color));
}

.neon-background path {
  fill: none;
  stroke: var(--avatar-color);
  stroke-width: 1.4;
  stroke-opacity: 0.3;
  vector-effect: non-scaling-stroke;
}

@media (hover: hover) and (pointer: fine) {
  .game-hub,
  .game-hub * {
    cursor: none;
  }

  .arcade-cursor {
    position: fixed;
    z-index: 9999;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--cursor-color);
    box-shadow: 0 0 10px var(--cursor-color);
    pointer-events: none;
    transform: translate(-50%, -50%);
  }

  .arcade-cursor::before {
    position: absolute;
    inset: -2px;
    border: 1px solid var(--cursor-color);
    border-radius: inherit;
    animation: cursor-ripple 2s ease-out infinite;
    content: "";
  }
}

.hub-shell {
  position: relative;
  z-index: 1;
  width: min(1120px, 100%);
  margin: 0 auto;
}

.neon-frame {
  position: relative;
  border: 1px solid transparent;
  background:
    linear-gradient(var(--panel-bg), var(--panel-bg)) padding-box,
    var(--neon) border-box;
  animation: neon-rotate 12s linear infinite;
  box-shadow: 0 0 12px rgb(72 126 255 / 20%), 0 0 26px rgb(181 75 255 / 12%);
}

.hub-intro {
  display: flex;
  position: relative;
  min-height: 206px;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  padding: clamp(28px, 5vw, 52px);
  border-radius: 20px;
  isolation: isolate;
}

.intro-copy,
.game-count {
  position: relative;
  z-index: 1;
}

.eyebrow,
.game-category,
.count-label,
.art-label,
.art-number,
.ad-kicker,
.hub-footer {
  font-family: "Roboto Mono", monospace;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.13em;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 13px;
  color: #aaa6ba;
}

.status-dot,
.art-label-dot {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #64f3ae;
  box-shadow: 0 0 12px rgb(100 243 174 / 80%);
}

.hub-intro h1 {
  margin: 0;
  font-size: clamp(34px, 5.3vw, 58px);
  font-weight: 800;
  letter-spacing: -0.055em;
  line-height: 1.05;
}

.hub-intro h1 span {
  color: #c788ff;
}

.intro-description {
  margin: 12px 0 0;
  color: var(--text-muted);
  font-size: 14px;
}

.game-count {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-right: 10px;
}

.count-number {
  color: #f2eaff;
  font-size: 42px;
  font-weight: 800;
  letter-spacing: -0.07em;
}

.count-label {
  color: #a7a1b6;
  line-height: 1.7;
}

.intro-orbit {
  position: absolute;
  z-index: -1;
  width: 330px;
  height: 330px;
  border: 1px solid rgb(187 109 255 / 13%);
  border-radius: 50%;
  pointer-events: none;
}

.orbit-one {
  top: -208px;
  right: 2%;
}

.orbit-two {
  top: -175px;
  right: 6%;
  width: 265px;
  height: 265px;
  border-color: rgb(77 217 239 / 13%);
}

.games-section {
  padding-top: clamp(46px, 7vw, 72px);
}

.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 22px;
}

.section-heading .eyebrow {
  margin-bottom: 7px;
  color: #c388ff;
}

.section-heading h2 {
  margin: 0;
  font-size: clamp(23px, 3.2vw, 31px);
  font-weight: 750;
  letter-spacing: -0.045em;
}

.heading-period {
  color: #b972ff;
}

.game-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;
}

.search-box {
  display: flex;
  width: min(390px, 100%);
  min-height: 46px;
  align-items: center;
  gap: 11px;
  padding: 0 14px;
  border: 1px solid rgb(76 222 255 / 40%);
  border-radius: 10px;
  background: rgb(17 18 27 / 86%);
  box-shadow: 0 0 15px rgb(61 229 222 / 10%);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.search-box:focus-within {
  border-color: #54e8f4;
  box-shadow: 0 0 0 2px rgb(61 229 222 / 16%), 0 0 20px rgb(61 229 222 / 22%);
}

.search-icon {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  fill: none;
  stroke: #8d8ba1;
  stroke-linecap: round;
  stroke-width: 1.8;
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text-main);
  font: inherit;
  font-size: 13px;
}

.search-box input::placeholder {
  color: #777487;
}

.search-box input::-webkit-search-cancel-button {
  cursor: pointer;
  filter: grayscale(1) brightness(1.8);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}

.avatar-picker {
  display: flex;
  min-height: 54px;
  align-items: center;
  gap: 14px;
  padding: 6px 12px;
  border: 1px solid rgb(181 75 255 / 36%);
  border-radius: 11px;
  background: rgb(17 18 27 / 86%);
  box-shadow: 0 0 15px rgb(181 75 255 / 10%);
}

.avatar-preview {
  width: 26px;
  height: 40px;
  overflow: visible;
  fill: var(--avatar-color);
  stroke: var(--avatar-color);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 4;
}

.avatar-face {
  fill: #171827;
  stroke: #171827;
  stroke-linecap: round;
  stroke-width: 1;
}

.avatar-face path {
  fill: none;
}

.avatar-options {
  display: flex;
  gap: 7px;
}

.avatar-option {
  width: 19px;
  height: 19px;
  padding: 0;
  border: 2px solid rgb(255 255 255 / 36%);
  border-radius: 50%;
  background: var(--avatar-color);
  cursor: pointer;
  transition: transform 140ms ease, box-shadow 140ms ease;
}

.avatar-option:hover,
.avatar-option--selected {
  transform: scale(1.18);
  box-shadow: 0 0 11px var(--avatar-color);
}

.avatar-option--selected {
  border-color: #fff;
}

.avatar-option:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.game-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}

.game-card {
  overflow: hidden;
  border-radius: 16px;
  transition: transform 220ms ease, box-shadow 220ms ease;
}

.game-card:hover,
.game-card:focus-within {
  transform: translateY(-5px);
  box-shadow:
    0 0 0 1px rgb(255 255 255 / 12%),
    0 0 23px rgb(61 229 222 / 24%),
    0 0 48px rgb(181 75 255 / 21%);
}

.empty-state {
  margin: 0;
  padding: 30px 20px;
  border: 1px dashed rgb(61 229 222 / 32%);
  border-radius: 12px;
  color: var(--text-muted);
  font-size: 14px;
  text-align: center;
}

.game-art {
  position: relative;
  height: clamp(215px, 28vw, 300px);
  overflow: hidden;
}

.game-art--race {
  background:
    radial-gradient(ellipse at 50% 80%, rgb(93 63 152 / 35%), transparent 49%),
    linear-gradient(145deg, #161d38, #151226 60%, #29203d);
}

.race-skyline {
  position: absolute;
  right: 0;
  bottom: 60%;
  left: 0;
  opacity: 0.48;
}

.skyline-back {
  height: 67px;
  background: linear-gradient(90deg, transparent 2%, #333251 2% 8%, transparent 8% 12%, #403451 12% 18%, transparent 18% 23%, #333251 23% 29%, transparent 29% 35%, #4a3858 35% 42%, transparent 42% 48%, #383453 48% 54%, transparent 54% 60%, #453451 60% 66%, transparent 66% 72%, #383453 72% 79%, transparent 79% 84%, #493552 84% 90%, transparent 90%);
  clip-path: polygon(0 100%, 0 50%, 6% 50%, 6% 13%, 12% 13%, 12% 66%, 17% 66%, 17% 30%, 25% 30%, 25% 55%, 32% 55%, 32% 4%, 39% 4%, 39% 59%, 45% 59%, 45% 32%, 53% 32%, 53% 63%, 61% 63%, 61% 8%, 69% 8%, 69% 45%, 77% 45%, 77% 25%, 84% 25%, 84% 56%, 91% 56%, 91% 18%, 97% 18%, 97% 100%);
}

.skyline-front {
  bottom: 57%;
  height: 35px;
  background: repeating-linear-gradient(90deg, transparent 0 17px, rgb(105 76 129 / 48%) 17px 33px, transparent 33px 41px);
  clip-path: polygon(0 100%, 0 40%, 9% 40%, 9% 0, 19% 0, 19% 73%, 31% 73%, 31% 21%, 42% 21%, 42% 90%, 54% 90%, 54% 13%, 66% 13%, 66% 64%, 75% 64%, 75% 4%, 88% 4%, 88% 70%, 100% 70%, 100% 100%);
}

.track-outer {
  position: absolute;
  top: 28%;
  left: 50%;
  width: 76%;
  height: 71%;
  border: clamp(20px, 3.7vw, 40px) solid #393647;
  border-bottom-width: clamp(26px, 4vw, 46px);
  border-radius: 50%;
  background: #191526;
  box-shadow: 0 0 25px rgb(0 0 0 / 30%);
  transform: translateX(-50%) rotate(-12deg);
}

.track-inner {
  position: absolute;
  inset: -1px;
  overflow: hidden;
  border: 1px dashed rgb(255 255 255 / 29%);
  border-radius: 50%;
}

.track-center-line {
  position: absolute;
  top: 49%;
  left: -10%;
  width: 120%;
  border-top: 1px dashed rgb(255 255 255 / 23%);
  transform: rotate(12deg);
}

.race-car {
  position: absolute;
  z-index: 1;
  width: 29px;
  height: 14px;
  border-radius: 5px;
  box-shadow: 0 3px 9px rgb(0 0 0 / 40%);
}

.race-car::before,
.race-car::after {
  position: absolute;
  top: 3px;
  width: 5px;
  height: 8px;
  border-radius: 2px;
  background: #191824;
  content: "";
}

.race-car::before {
  left: -2px;
}

.race-car::after {
  right: -2px;
}

.race-car span {
  position: absolute;
  top: 3px;
  left: 8px;
  width: 11px;
  height: 7px;
  border-radius: 3px 3px 1px 1px;
  background: rgb(255 255 255 / 55%);
}

.car-pink {
  top: 17%;
  left: 28%;
  background: #ff559b;
  transform: rotate(16deg);
}

.car-cyan {
  top: 58%;
  left: 69%;
  background: #55e5ed;
  transform: rotate(197deg);
}

.car-yellow {
  top: 9%;
  left: 64%;
  background: #ffe66c;
  transform: rotate(192deg);
}

.art-label {
  display: flex;
  position: absolute;
  bottom: 15px;
  left: 18px;
  align-items: center;
  gap: 8px;
  color: #e7dff4;
  font-size: 9px;
}

.art-label-dot {
  width: 6px;
  height: 6px;
  background: #ff629e;
  box-shadow: 0 0 10px #ff629e;
}

.art-number {
  position: absolute;
  right: 17px;
  bottom: 16px;
  color: rgb(230 220 245 / 57%);
  font-size: 9px;
}

.game-number {
  position: absolute;
  top: 14px;
  left: 15px;
  display: grid;
  width: 30px;
  height: 28px;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 17%);
  border-radius: 7px;
  background: rgb(10 10 18 / 48%);
  color: rgb(255 255 255 / 83%);
  font-family: "Roboto Mono", monospace;
  font-size: 10px;
  backdrop-filter: blur(7px);
}

.game-art--rage {
  background:
    radial-gradient(ellipse at 26% 82%, rgb(79 225 211 / 18%), transparent 38%),
    radial-gradient(ellipse at 80% 16%, rgb(238 97 182 / 20%), transparent 35%),
    linear-gradient(145deg, #252044, #19162b 64%, #25172c);
}

.rage-stars {
  position: absolute;
  top: 19px;
  right: 25px;
  color: rgb(255 228 113 / 76%);
  font-size: 17px;
  letter-spacing: 16px;
}

.rage-stars span:nth-child(1) {
  color: #ff74bc;
  font-size: 12px;
}

.rage-stars span:nth-child(2) {
  color: #76e7d8;
  font-size: 22px;
}

.platform {
  position: absolute;
  height: 11px;
  border: 1px solid rgb(173 253 238 / 65%);
  border-radius: 8px;
  background: linear-gradient(90deg, #4dcdbc, #94f5d6);
  box-shadow: 0 5px 15px rgb(73 218 192 / 28%);
  transform: skewX(-24deg);
}

.platform-one {
  bottom: 27%;
  left: 6%;
  width: 28%;
}

.platform-two {
  bottom: 47%;
  left: 37%;
  width: 25%;
  background: linear-gradient(90deg, #ff74b1, #ffabd1);
  border-color: #ffb4db;
  box-shadow: 0 5px 15px rgb(255 116 177 / 28%);
}

.platform-three {
  right: 5%;
  bottom: 31%;
  width: 29%;
}

.jump-ball {
  position: absolute;
  bottom: 42%;
  left: 20%;
  width: 35px;
  height: 35px;
  border: 2px solid rgb(255 255 255 / 78%);
  border-radius: 50%;
  background: radial-gradient(circle at 34% 28%, #fff8ac, #ffd24d 53%, #ff8e4c);
  box-shadow: 0 0 24px rgb(255 205 87 / 75%);
  animation: ball-bob 1.6s ease-in-out infinite alternate;
}

.jump-ball span {
  position: absolute;
  top: 9px;
  left: 9px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #603b52;
  box-shadow: 10px 0 #603b52, 4px 8px 0 -1px #e67370;
}

.steak-ad {
  display: grid;
  position: absolute;
  z-index: 2;
  top: 18%;
  left: 50%;
  min-width: 190px;
  gap: 5px;
  padding: 13px 15px 12px;
  border: 1px solid rgb(255 159 175 / 60%);
  border-radius: 11px;
  background: rgb(50 23 43 / 90%);
  box-shadow: 0 8px 24px rgb(0 0 0 / 26%), 0 0 21px rgb(255 96 151 / 15%);
  text-align: center;
  transform: translateX(-50%) rotate(-3deg);
}

.ad-kicker {
  color: #e8a4c6;
  font-size: 7px;
}

.steak-ad strong {
  color: #fff1ed;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.steak-ad strong span {
  font-size: 15px;
}

.eat-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin: 2px auto 0;
  padding: 5px 15px;
  border: 0;
  border-radius: 999px;
  background: #ff719b;
  color: #341625;
  cursor: pointer;
  font-family: "Roboto Mono", monospace;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.08em;
  transition: background 160ms ease, transform 160ms ease;
}

.eat-button:hover {
  background: #ffa6bf;
  transform: scale(1.05);
}

.eat-button:focus-visible,
.play-link:focus-visible,
.game-title-button:focus-visible,
.back-to-games:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.generic-scene {
  display: grid;
  height: 100%;
  place-items: center;
  background: radial-gradient(circle, rgb(177 105 255 / 30%), transparent 53%);
  font-size: 60px;
}

.game-details {
  display: flex;
  min-height: 145px;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 21px 22px;
  background: var(--panel-bg);
}

.game-copy {
  min-width: 0;
}

.game-category {
  margin: 0 0 6px;
  color: #a681ce;
  font-size: 9px;
}

.game-copy h3 {
  margin: 0;
  font-size: 23px;
  font-weight: 750;
  letter-spacing: -0.04em;
}

.game-title-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-align: left;
}

.game-title-button:hover {
  color: #d7adff;
}

.game-description {
  margin: 7px 0 0;
  color: var(--text-muted);
  font-size: 12px;
  line-height: 1.5;
}

.play-link {
  display: flex;
  flex: 0 0 auto;
  min-width: 90px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px 13px;
  border: 1px solid rgb(202 150 255 / 41%);
  border-radius: 9px;
  background: rgb(165 105 232 / 10%);
  color: #e5c7ff;
  font-family: "Roboto Mono", monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-decoration: none;
  transition: background 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
}

.play-link:hover {
  border-color: #d6adff;
  background: rgb(165 105 232 / 22%);
  box-shadow: 0 0 16px rgb(165 105 232 / 24%);
}

.game-detail-view {
  padding-top: clamp(32px, 5vw, 52px);
}

.back-to-games {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 16px;
  padding: 8px 0;
  border: 0;
  background: transparent;
  color: #a9a5b8;
  cursor: pointer;
  font-family: "Roboto Mono", monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.back-to-games:hover {
  color: #e5c7ff;
}

.back-to-games span {
  font-size: 16px;
}

.game-detail-card {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(270px, 0.8fr);
  overflow: hidden;
  border-radius: 16px;
}

.game-detail-art {
  min-width: 0;
}

.game-detail-art .game-art {
  height: clamp(350px, 42vw, 520px);
}

.game-detail-content {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  padding: clamp(24px, 4vw, 44px);
  background: var(--panel-bg);
}

.game-detail-content h2 {
  margin: 0 0 30px;
  font-size: clamp(28px, 3.2vw, 38px);
  font-weight: 800;
  letter-spacing: -0.05em;
}

.game-detail-label {
  margin: 0 0 8px;
  color: #a9a5b8;
  font-family: "Roboto Mono", monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.13em;
}

.game-detail-description {
  width: 100%;
  min-height: 84px;
  margin: 0 0 28px;
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1.6;
}

.play-link--large {
  min-width: 180px;
  justify-content: space-between;
  margin-top: auto;
  padding: 17px 20px;
  font-size: 12px;
}

.play-arrow {
  font-size: 15px;
  line-height: 0.8;
}

.hub-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 32px;
  padding: 18px 2px 6px;
  border-top: 1px solid rgb(255 255 255 / 8%);
  color: #777487;
  font-size: 9px;
}

.footer-spark {
  padding-right: 5px;
  color: #c388ff;
  font-size: 13px;
}

.footer-right span {
  color: #a987d1;
}

@keyframes neon-rotate {
  to {
    --neon-angle: 360deg;
  }
}

@keyframes ball-bob {
  to {
    transform: translate(17px, -15px);
  }
}

@keyframes cursor-ripple {
  0% {
    opacity: 0.9;
    transform: scale(0.7);
  }

  100% {
    opacity: 0;
    transform: scale(3.8);
  }
}

@media (max-width: 650px) {
  .game-hub {
    min-height: calc(100vh - 56px);
    padding: 28px 16px 20px;
  }

  .hub-intro {
    min-height: 180px;
    padding: 26px 22px;
  }

  .game-count {
    position: absolute;
    right: 13px;
    bottom: 11px;
    gap: 8px;
    opacity: 0.8;
  }

  .count-number {
    font-size: 27px;
  }

  .count-label {
    font-size: 8px;
  }

  .game-grid {
    grid-template-columns: 1fr;
    gap: 17px;
  }

  .game-art {
    height: clamp(220px, 62vw, 300px);
  }

  .game-details {
    min-height: 126px;
    padding: 18px;
  }

  .game-copy h3 {
    font-size: 21px;
  }

  .game-detail-card {
    grid-template-columns: 1fr;
  }

  .game-detail-art .game-art {
    height: clamp(280px, 80vw, 420px);
  }

  .game-detail-content {
    min-height: 340px;
    padding: 24px 20px;
  }

  .play-link {
    min-width: 77px;
  }

  .play-link--large {
    min-width: 180px;
  }

  .hub-footer {
    align-items: flex-start;
  }

  .game-tools {
    align-items: stretch;
    flex-direction: column;
    gap: 12px;
  }

  .search-box {
    width: 100%;
  }

  .avatar-picker {
    align-self: flex-start;
    flex-direction: column;
    gap: 7px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
