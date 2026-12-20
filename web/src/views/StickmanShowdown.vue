<template>
  <main class="showdown">
    <header class="topbar">
      <a class="wordmark" href="/" aria-label="Stickman Showdown home">
        <span class="wordmark-icon">S</span>
        <span>STICKMAN <b>SHOWDOWN</b></span>
      </a>
      <div class="topbar-note"><span class="live-dot" /> ONE PLAYER <span class="topbar-divider">/</span> VS CPU</div>
    </header>

    <section class="game-shell" aria-label="Stickman Showdown game">
      <div class="arena-heading">
        <div>
          <p class="eyebrow">{{ selectedMap.headline }}</p>
          <h1>Ready to <span>throw down?</span></h1>
        </div>
        <p class="arena-tip"><span class="tip-icon">↗</span> Jump between platforms to dodge incoming attacks.</p>
      </div>

      <div class="scoreboard">
        <div class="fighter-card player-card">
          <div class="fighter-name"><span class="team-dot blue-dot" /> YOU <span class="fighter-tag">PLAYER 1</span></div>
          <div class="health-track"><div class="health-fill blue-fill" :style="{ width: `${player.hp}%` }" /></div>
          <div class="health-caption"><strong>{{ player.hp }}</strong><span> / 100 HP</span></div>
        </div>
        <div class="round-info">
          <span class="round-label">{{ finisherActive ? 'SLOW MOTION FINISHER' : gameStarted ? 'FIGHT IN PROGRESS' : 'READY WHEN YOU ARE' }}</span>
          <span class="versus">VS</span>
          <span class="round-sub">{{ gameOver ? resultMessage : 'ROUND 01' }}</span>
        </div>
        <div class="fighter-card enemy-card">
          <div class="fighter-name"><span class="team-dot red-dot" /> DUMMY <span class="fighter-tag">CPU</span></div>
          <div class="health-track"><div class="health-fill red-fill" :style="{ width: `${enemy.hp}%` }" /></div>
          <div class="health-caption"><strong>{{ enemy.hp }}</strong><span> / 100 HP</span></div>
        </div>
      </div>

      <section
        v-if="gameOver || (!gameStarted && keepStatsAcrossRounds)"
        class="fight-statistics"
        aria-labelledby="fight-statistics-title"
      >
        <div class="fight-statistics-heading">
          <h2 id="fight-statistics-title">FIGHT STATISTICS</h2>
          <span>{{ keepStatsAcrossRounds ? 'SESSION TOTALS' : gameOver ? 'MATCH RESULTS' : 'LAST MATCH' }}</span>
        </div>
        <dl class="fight-statistics-grid">
          <div class="fight-stat">
            <dt>WINS</dt><dd>{{ fightStats.wins }}</dd>
          </div>
          <div class="fight-stat">
            <dt>LOSSES</dt><dd>{{ fightStats.losses }}</dd>
          </div>
          <div class="fight-stat">
            <dt>KNOCKOUTS</dt><dd>{{ fightStats.knockouts }}</dd>
          </div>
          <div class="fight-stat">
            <dt>DAMAGE DEALT</dt><dd>{{ fightStats.damageDealt }}</dd>
          </div>
          <div class="fight-stat">
            <dt>LONGEST COMBO</dt><dd>x{{ fightStats.longestCombo }}</dd>
          </div>
        </dl>
      </section>

      <div class="arena" :class="[`arena-${selectedMap.id}`, { 'arena-running': gameStarted && !gameOver, 'arena-finisher': finisherActive }]">
        <div class="arena-sky" />
        <div class="sun-glow" />
        <template v-if="selectedMap.id === 'city-rooftop'">
          <div class="distant-city city-back" />
          <div class="distant-city city-front" />
        </template>
        <div v-else-if="selectedMap.id === 'lava-arena'" class="map-scenery lava-ridge" />
        <div v-else-if="selectedMap.id === 'forest'" class="map-scenery forest-line">
          <span class="forest-tree forest-tree-one" />
          <span class="forest-tree forest-tree-two" />
          <span class="forest-tree forest-tree-three" />
          <span class="forest-tree forest-tree-four" />
        </div>
        <div v-else class="map-scenery dojo-wall">
          <span class="dojo-panel dojo-panel-one" />
          <span class="dojo-panel dojo-panel-two" />
          <span class="dojo-panel dojo-panel-three" />
        </div>
        <div class="arena-grid" />
        <div
          v-for="(platform, index) in selectedMap.platforms"
          :key="`${selectedMap.id}-${index}`"
          class="platform"
          :style="platformStyle(platform)"
        ><i /></div>
        <div class="ground">
          <span class="ground-line" />
          <span class="ground-label">{{ selectedMap.groundLabel }}</span>
        </div>

        <div class="arena-callout" v-if="!gameStarted && !gameOver">
          <div class="callout-kicker">YOUR FIGHT STARTS HERE</div>
          <h2>Step into the arena.</h2>
          <p>Outplay the dummy, land your hits, and watch your footing.</p>
          <button class="start-button" @click="startGame">
            <span>START FIGHT</span><span class="button-arrow">→</span>
          </button>
          <span class="start-hint">NOTHING STARTS UNTIL YOU DO</span>
        </div>

        <div v-if="gameOver && !finisherActive" class="arena-callout gameover-callout">
          <div class="callout-kicker">{{ player.hp > 0 ? 'FIGHT COMPLETE' : 'KNOCKED OUT' }}</div>
          <h2>{{ resultMessage }}</h2>
          <p>{{ player.hp > 0 ? 'This arena is yours. Ready for another round?' : 'Get back up and give it another shot.' }}</p>
          <div class="gameover-actions">
            <button class="start-button" @click="startGame">
              <span>FIGHT AGAIN</span><span class="button-arrow">→</span>
            </button>
            <button class="start-button menu-button" @click="returnToMainMenu">
              <span>MAIN MENU</span><span class="button-arrow">⌂</span>
            </button>
          </div>
          <label class="keep-stats-toggle">
            <input
              v-model="keepStatsAcrossRounds"
              type="checkbox"
              aria-label="Keep statistics across rounds"
              title="Keep statistics across rounds"
            >
          </label>
        </div>

        <div class="fighter fighter-player" :class="fighterClasses(player)" :style="fighterStyle(player)" role="img" aria-label="Blue player stickman">
          <span v-if="now < player.tornadoUntil" class="tornado-effect" aria-hidden="true">
            <span class="tornado-cloud" />
            <span class="tornado-funnel" />
            <span class="tornado-dust" />
          </span>
          <span class="stickman-sprite" :style="spriteStyle(player)" />
          <span v-if="player.blocking && player.blockHits > 0" class="block-ring" />
        </div>

        <div class="fighter fighter-enemy" :class="fighterClasses(enemy)" :style="fighterStyle(enemy)" role="img" aria-label="Red dummy stickman">
          <span v-if="now < enemy.tornadoUntil" class="tornado-effect" aria-hidden="true">
            <span class="tornado-cloud" />
            <span class="tornado-funnel" />
            <span class="tornado-dust" />
          </span>
          <span class="stickman-sprite" :style="spriteStyle(enemy)" />
          <span v-if="enemy.blocking && enemy.blockHits > 0" class="block-ring" />
        </div>

        <div v-if="debugHitboxes" class="hitbox-overlay" aria-hidden="true">
          <div class="hitbox-legend">F3 HITBOXES <span>BODY</span><span>ACTIVE ATTACK</span></div>
          <div class="debug-hurtbox player-hitbox" :style="hurtboxStyle(player)"><span>YOU</span></div>
          <div class="debug-hurtbox enemy-hitbox" :style="hurtboxStyle(enemy)"><span>CPU</span></div>
          <div
            v-if="player.lastAction === 'punch' && now < player.attackUntil"
            class="debug-attack-hitbox player-hitbox"
            :style="attackHitboxStyle(player, punchRange, punchVerticalReach, punchVerticalBelow)"
          ><span>PUNCH · 12</span></div>
          <div
            v-if="player.lastAction === 'kick' && now < player.kickUntil"
            class="debug-attack-hitbox player-hitbox"
            :style="attackHitboxStyle(player, kickRange, kickVerticalRange, kickVerticalRange)"
          ><span>KICK · 12</span></div>
          <div
            v-if="now < player.tornadoUntil"
            class="debug-attack-hitbox tornado-hitbox"
            :style="attackHitboxStyle(player, tornadoRange, tornadoVerticalReach, tornadoVerticalBelow)"
          ><span>TORNADO · 10 / 0.25 SEC</span></div>
          <div
            v-if="enemy.lastAction === 'punch' && now < enemy.attackUntil"
            class="debug-attack-hitbox enemy-hitbox"
            :style="attackHitboxStyle(enemy, punchRange, punchVerticalReach, punchVerticalBelow)"
          ><span>PUNCH · 12</span></div>
          <div
            v-if="enemy.lastAction === 'kick' && now < enemy.kickUntil"
            class="debug-attack-hitbox enemy-hitbox"
            :style="attackHitboxStyle(enemy, kickRange, kickVerticalRange, kickVerticalRange)"
          ><span>KICK · 12</span></div>
          <div
            v-if="now < enemy.tornadoUntil"
            class="debug-attack-hitbox tornado-hitbox"
            :style="attackHitboxStyle(enemy, tornadoRange, tornadoVerticalReach, tornadoVerticalBelow)"
          ><span>TORNADO · 10 / 0.25 SEC</span></div>
        </div>

        <div class="arena-status" v-if="gameStarted && !gameOver">
          <span class="status-pip" /> {{ statusMessage }}
        </div>
        <div v-if="finisherActive" class="finisher-banner" aria-live="polite">
          <span>FINAL HIT</span><strong>SLOW MOTION</strong>
        </div>
        <div class="combo-indicator" v-if="gameStarted && !gameOver && player.comboHits > 0 && comboRemaining > 0">
          <span>COMBO</span><strong>x{{ player.comboHits }}</strong><small>+{{ comboBonus }} DMG</small>
        </div>
      </div>

      <div class="battle-footer">
        <div class="controls">
          <div class="controls-title">YOUR CONTROLS <span>·</span> MAKE YOUR MOVE</div>
          <div class="control-list">
            <div class="control-item"><span class="keycap">A</span><span class="keycap">D</span><span class="control-label">MOVE</span></div>
            <div class="control-item"><span class="keycap">W</span><span class="keycap wide-key">SPACE</span><span class="control-label">JUMP</span></div>
            <div class="control-item"><span class="keycap mouse-key">LMB</span><span class="control-label">PUNCH <b>12+ DMG</b></span></div>
            <div class="control-item"><span class="keycap">X</span><span class="control-label">KICK <b>12+ DMG</b></span></div>
            <div class="control-item"><span class="keycap">S</span><span class="control-label">BLOCK <b>2 HITS</b></span></div>
          </div>
          <p class="parkour-note"><span>COMBO</span> Land punch/kick hits within 5s for +2 damage per hit (max 22).</p>
          <p class="parkour-note"><span>F3</span> Toggle hitboxes. · Use platforms to escape and wait out the tornado cooldown.</p>
        </div>

        <div class="attack-panel">
          <div class="attack-panel-heading"><span>ATTACKS</span><span class="attack-heading-line" /></div>
          <div class="attack-buttons">
            <button class="attack-button punch-button" :disabled="!gameStarted || gameOver || punchRemaining > 0" @click="punch">
              <span class="attack-key mouse-key">LMB</span>
              <span class="attack-copy"><strong>PUNCH</strong><small>{{ punchRemaining > 0 ? `RELOAD ${punchRemaining.toFixed(2)}S` : '12+ DAMAGE' }}</small></span>
              <span class="attack-cooldown" v-if="punchRemaining > 0">{{ punchRemaining.toFixed(2) }}s</span>
              <span class="attack-arrow" v-else>↗</span>
            </button>
            <button class="attack-button kick-button" :disabled="!gameStarted || gameOver || kickRemaining > 0" @click="kick">
              <span class="attack-key">X</span>
              <span class="attack-copy"><strong>KICK</strong><small>{{ kickRemaining > 0 ? `RELOAD ${kickRemaining.toFixed(2)}S` : '12+ DAMAGE' }}</small></span>
              <span class="attack-cooldown" v-if="kickRemaining > 0">{{ kickRemaining.toFixed(2) }}s</span>
              <span class="attack-arrow" v-else>↗</span>
            </button>
            <button class="attack-button block-button" :class="{ 'block-ready': blockRemaining === 0 }" :disabled="!gameStarted || gameOver || player.blocking || blockRemaining > 0" @click="useBlock">
              <span class="attack-key">S</span>
              <span class="attack-copy"><strong>BLOCK</strong><small>{{ player.blocking ? `${player.blockHits} HIT${player.blockHits === 1 ? '' : 'S'} COVERED` : blockRemaining > 0 ? `RELOAD ${blockRemaining.toFixed(1)}S` : '2 HITS / 2.50 SEC' }}</small></span>
              <span class="attack-cooldown" v-if="blockRemaining > 0">{{ blockRemaining.toFixed(1) }}s</span>
              <span class="attack-arrow" v-else>↗</span>
            </button>
            <button class="attack-button tornado-button" :class="{ 'tornado-ready': tornadoRemaining === 0 }" :disabled="!gameStarted || gameOver || tornadoRemaining > 0" @click="useTornado">
              <span class="attack-key">F</span>
              <span class="attack-copy"><strong>TORNADO</strong><small>{{ tornadoRemaining > 0 ? `RELOAD ${tornadoRemaining.toFixed(1)}S` : '10 DMG / 0.25 SEC' }}</small></span>
              <span class="attack-cooldown" v-if="tornadoRemaining > 0">{{ tornadoRemaining.toFixed(1) }}s</span>
              <span class="attack-arrow" v-else>↗</span>
            </button>
          </div>
        </div>
      </div>
      <footer class="game-footer"><span>STICKMAN SHOWDOWN <b>·</b> {{ selectedMap.name.toUpperCase() }}</span><span>BUILT FOR THE BOLD <i>✳</i></span></footer>
    </section>
  </main>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'

interface Fighter {
  x: number
  y: number
  hp: number
  velocityY: number
  moving: boolean
  facing: 1 | -1
  blocking: boolean
  blockHits: number
  blockUntil: number
  blockReadyAt: number
  punchReadyAt: number
  kickReadyAt: number
  comboHits: number
  lastComboAt: number
  attackUntil: number
  kickUntil: number
  lastKickAt: number
  lastAction: 'punch' | 'kick' | null
  hurtUntil: number
  jumpStartedAt: number
  deathStartedAt: number
  tornadoUntil: number
  tornadoReadyAt: number
  nextTornadoHitAt: number
  lastAttackAt: number
}

interface ArenaPlatform {
  left: number
  right: number
  top: number
}

interface ArenaMap {
  id: 'city-rooftop' | 'lava-arena' | 'forest' | 'fighting-dojo'
  name: string
  headline: string
  groundLabel: string
  platforms: ArenaPlatform[]
}

const createFighter = (x: number): Fighter => ({
  x,
  y: 430,
  hp: 100,
  velocityY: 0,
  moving: false,
  facing: x < 500 ? 1 : -1,
  blocking: false,
  blockHits: 0,
  blockUntil: 0,
  blockReadyAt: 0,
  punchReadyAt: 0,
  kickReadyAt: 0,
  comboHits: 0,
  lastComboAt: 0,
  attackUntil: 0,
  kickUntil: 0,
  lastKickAt: 0,
  lastAction: null,
  hurtUntil: 0,
  jumpStartedAt: 0,
  deathStartedAt: 0,
  tornadoUntil: 0,
  tornadoReadyAt: 0,
  nextTornadoHitAt: 0,
  lastAttackAt: 0,
})

const createFightStats = () => ({
  wins: 0,
  losses: 0,
  knockouts: 0,
  damageDealt: 0,
  longestCombo: 0,
})

const animations = {
  idle: { x: 128, y: 0, frames: 4, duration: 250, loops: true },
  walk: { x: 128, y: 77, frames: 8, duration: 100, loops: true },
  run: { x: 128, y: 153, frames: 8, duration: 75, loops: true },
  jump: { x: 128, y: 230, frames: 7, duration: 100, loops: false },
  punch: { x: 192, y: 384, frames: 6, duration: 55, loops: false },
  kick: { x: 192, y: 461, frames: 6, duration: 55, loops: false },
  hurt: { x: 192, y: 615, frames: 3, duration: 100, loops: false },
  death: { x: 192, y: 692, frames: 4, duration: 130, loops: false },
} as const

const player = reactive(createFighter(190))
const enemy = reactive(createFighter(810))
const fightStats = reactive(createFightStats())
const gameStarted = ref(false)
const gameOver = ref(false)
const keepStatsAcrossRounds = ref(false)
const debugHitboxes = ref(false)
const now = ref(0)
const slowMotionStartedAt = ref(0)
const keysDown = new Set<string>()
let gameTimer: number | undefined
let botNextMoveAt = 0
let botNextBlockAt = 0
let enemyJumpAt = 0
let statusMessage = 'Find your opening.'

const maps: ArenaMap[] = [
  {
    id: 'city-rooftop',
    name: 'City Rooftop',
    headline: 'THE ROOFTOP RUMBLE',
    groundLabel: 'ROOFTOP 09 · TRAINING GROUNDS',
    platforms: [
      { left: 75, right: 245, top: 350 },
      { left: 390, right: 555, top: 318 },
      { left: 700, right: 890, top: 350 },
    ],
  },
  {
    id: 'lava-arena',
    name: 'Lava Arena',
    headline: 'THE CALDERA CLASH',
    groundLabel: 'CALDERA 03 · LAVA PIT',
    platforms: [
      { left: 65, right: 230, top: 355 },
      { left: 300, right: 430, top: 305 },
      { left: 565, right: 700, top: 345 },
      { left: 790, right: 945, top: 315 },
    ],
  },
  {
    id: 'forest',
    name: 'Forest',
    headline: 'THE WILDWOOD RUMBLE',
    groundLabel: 'WILDWOOD 12 · CANOPY',
    platforms: [
      { left: 45, right: 220, top: 365 },
      { left: 290, right: 440, top: 325 },
      { left: 555, right: 710, top: 345 },
      { left: 790, right: 960, top: 365 },
    ],
  },
  {
    id: 'fighting-dojo',
    name: 'Fighting Dojo',
    headline: 'THE DOJO SHOWDOWN',
    groundLabel: 'DOJO 01 · INNER COURT',
    platforms: [
      { left: 80, right: 260, top: 355 },
      { left: 360, right: 510, top: 320 },
      { left: 650, right: 800, top: 320 },
      { left: 840, right: 970, top: 355 },
    ],
  },
]

const punchRange = 42
const kickRange = 48
const tornadoRange = 45
const comboWindowMs = 5000
const comboDamageStep = 2
const maxComboHits = 6
const finisherDurationMs = 1600
const finisherTimeScale = 0.25
const punchVerticalReach = 64
const punchVerticalBelow = 0
const kickVerticalRange = 34
const tornadoVerticalReach = 280
const tornadoVerticalBelow = 10

const selectedMap = ref(maps[Math.floor(Math.random() * maps.length)])
const punchRemaining = computed(() => Math.max(0, (player.punchReadyAt - now.value) / 1000))
const kickRemaining = computed(() => Math.max(0, (player.kickReadyAt - now.value) / 1000))
const tornadoRemaining = computed(() => Math.max(0, (player.tornadoReadyAt - now.value) / 1000))
const blockRemaining = computed(() => Math.max(0, (player.blockReadyAt - now.value) / 1000))
const comboRemaining = computed(() => Math.max(0, (player.lastComboAt + comboWindowMs - now.value) / 1000))
const comboBonus = computed(() => Math.max(0, (Math.min(player.comboHits, maxComboHits) - 1) * comboDamageStep))
const finisherActive = computed(() =>
  slowMotionStartedAt.value > 0 && now.value - slowMotionStartedAt.value < finisherDurationMs,
)
const resultMessage = computed(() => player.hp > 0 ? 'YOU WIN!' : 'DUMMY WINS')

function fighterStyle(fighter: Fighter) {
  return {
    left: `${fighter.x / 10}%`,
    top: `${fighter.y / 5}%`,
  }
}

function hurtboxStyle(fighter: Fighter) {
  return {
    left: `${(fighter.x - 24) / 10}%`,
    top: `${(fighter.y - 52) / 5}%`,
  }
}

function attackHitboxStyle(fighter: Fighter, range: number, verticalTop: number, verticalBottom: number) {
  return {
    left: `${(fighter.x - range) / 10}%`,
    top: `${(fighter.y - verticalTop) / 5}%`,
    width: `${(range * 2) / 10}%`,
    height: `${(verticalTop + verticalBottom) / 5}%`,
  }
}

function platformStyle(platform: ArenaPlatform) {
  return {
    left: `${platform.left / 10}%`,
    top: `${platform.top / 5}%`,
    width: `${(platform.right - platform.left) / 10}%`,
  }
}

function fighterAnimation(fighter: Fighter): keyof typeof animations {
  if (fighter.hp === 0) return 'death'
  if (now.value < fighter.hurtUntil) return 'hurt'
  if (fighter.lastAction === 'punch' && now.value < fighter.attackUntil) return 'punch'
  if (fighter.lastAction === 'kick' && now.value < fighter.kickUntil) return 'kick'
  if (now.value < fighter.tornadoUntil) return 'run'
  if (fighter.velocityY !== 0) return 'jump'
  if (fighter.moving) return fighter === player ? 'run' : 'walk'
  return 'idle'
}

function spriteStyle(fighter: Fighter) {
  const animationName = fighterAnimation(fighter)
  const animation = animations[animationName]
  const startedAt = animationName === 'punch'
    ? fighter.lastAttackAt
    : animationName === 'kick'
      ? fighter.lastKickAt
      : animationName === 'hurt'
        ? fighter.hurtUntil - 300
        : animationName === 'death'
          ? fighter.deathStartedAt
          : animationName === 'jump'
            ? fighter.jumpStartedAt
            : 0
  const frame = animation.loops
    ? Math.floor(now.value / animation.duration) % animation.frames
    : Math.min(animation.frames - 1, Math.max(0, Math.floor(animationElapsed(startedAt) / animation.duration)))

  return {
    backgroundPosition: `-${animation.x + frame * 64 + 2}px -${animation.y + 12}px`,
  }
}

function animationElapsed(startedAt: number) {
  const finisherStartedAt = slowMotionStartedAt.value
  if (finisherStartedAt === 0 || now.value <= finisherStartedAt) return now.value - startedAt

  const slowedFrom = Math.max(startedAt, finisherStartedAt)
  const slowedTo = Math.min(now.value, finisherStartedAt + finisherDurationMs)
  const slowedDuration = Math.max(0, slowedTo - slowedFrom)
  return now.value - startedAt - slowedDuration * (1 - finisherTimeScale)
}

function fighterClasses(fighter: Fighter) {
  const animation = fighterAnimation(fighter)
  return {
    [`fighter-${animation}`]: true,
    'fighter-facing-left': fighter.facing === -1,
    'fighter-blocking': fighter.blocking && fighter.blockHits > 0,
    'fighter-tornado': now.value < fighter.tornadoUntil,
  }
}

function startGame() {
  if (gameOver.value) selectedMap.value = maps[Math.floor(Math.random() * maps.length)]
  if (!keepStatsAcrossRounds.value) Object.assign(fightStats, createFightStats())
  Object.assign(player, createFighter(190))
  Object.assign(enemy, createFighter(810))
  now.value = Date.now()
  slowMotionStartedAt.value = 0
  gameOver.value = false
  gameStarted.value = true
  statusMessage = 'Find your opening.'
  botNextMoveAt = now.value + 350
  botNextBlockAt = now.value + 800
  enemy.blockHits = 2
  enemyJumpAt = now.value + 2200
  keysDown.clear()
}

function returnToMainMenu() {
  gameOver.value = false
  gameStarted.value = false
  slowMotionStartedAt.value = 0
  keysDown.clear()
  Object.assign(player, createFighter(190))
  Object.assign(enemy, createFighter(810))
}

function stopGameLoop() {
  if (gameTimer !== undefined) {
    window.clearInterval(gameTimer)
    gameTimer = undefined
  }
}

function endGame() {
  gameOver.value = true
  gameStarted.value = false
  keysDown.clear()
  player.blocking = false
  enemy.blocking = false
}

function attack(target: Fighter, amount: number, source?: Fighter, damageOwner: Fighter | undefined = source) {
  if (!gameStarted.value || gameOver.value) return
  if (target.blocking && target.blockHits > 0) {
    if (source) resetCombo(source)
    target.blockHits -= 1
    if (target.blockHits === 0) {
      target.blocking = false
      target.blockUntil = 0
      statusMessage = target === enemy ? 'Their block absorbed two hits.' : 'Your block absorbed two hits. Reloading.'
    } else {
      statusMessage = target === enemy ? 'Blocked! They can take one more hit.' : 'Blocked! One hit of cover remains.'
    }
    return
  }

  let damage = amount
  if (source) {
    const time = Date.now()
    source.comboHits = source.comboHits > 0 && time - source.lastComboAt < comboWindowMs
      ? Math.min(maxComboHits, source.comboHits + 1)
      : 1
    source.lastComboAt = time
    damage += (source.comboHits - 1) * comboDamageStep
    if (source === player) fightStats.longestCombo = Math.max(fightStats.longestCombo, source.comboHits)
  }

  const previousHealth = target.hp
  target.hp = Math.max(0, target.hp - damage)
  if (damageOwner === player) fightStats.damageDealt += previousHealth - target.hp
  target.hurtUntil = Date.now() + 300
  statusMessage = source === player && player.comboHits > 1
    ? `COMBO x${player.comboHits}! ${damage} damage landed.`
    : target === enemy
      ? `${damage} damage landed!`
      : `You took ${damage} damage!`
  if (target.hp === 0) {
    if (target === enemy) {
      fightStats.wins += 1
      fightStats.knockouts += 1
    } else if (target === player) {
      fightStats.losses += 1
    }
    slowMotionStartedAt.value = Date.now()
    target.deathStartedAt = slowMotionStartedAt.value
    endGame()
  }
}

function inRange(first: Fighter, second: Fighter, range: number, verticalTop: number, verticalBottom: number) {
  const verticalOffset = second.y - first.y
  return Math.abs(first.x - second.x) <= range && verticalOffset >= -verticalTop && verticalOffset <= verticalBottom
}

function resetCombo(fighter: Fighter) {
  fighter.comboHits = 0
  fighter.lastComboAt = 0
}

function punch() {
  if (!gameStarted.value || gameOver.value) return
  const time = Date.now()
  if (time < player.punchReadyAt) return
  now.value = time
  player.punchReadyAt = time + 10
  player.lastAction = 'punch'
  player.attackUntil = time + 330
  player.kickUntil = 0
  player.lastAttackAt = time
  if (inRange(player, enemy, punchRange, punchVerticalReach, punchVerticalBelow)) attack(enemy, 12, player)
  else resetCombo(player)
}

function kick() {
  if (!gameStarted.value || gameOver.value) return
  const time = Date.now()
  if (time < player.kickReadyAt) return
  now.value = time
  player.kickReadyAt = time + 10
  player.lastAction = 'kick'
  player.kickUntil = time + 330
  player.attackUntil = 0
  player.lastAttackAt = time
  player.lastKickAt = time
  if (inRange(player, enemy, kickRange, kickVerticalRange, kickVerticalRange)) attack(enemy, 12, player)
  else resetCombo(player)
}

function useTornado() {
  activateTornado(player)
}

function useBlock() {
  if (!gameStarted.value || gameOver.value || player.blocking || Date.now() < player.blockReadyAt) return
  startBlock(player)
  statusMessage = 'Blocking: your next two hits are covered.'
}

function activateTornado(fighter: Fighter) {
  const time = Date.now()
  if (!gameStarted.value || gameOver.value || time < fighter.tornadoReadyAt) return
  fighter.tornadoUntil = time + 1800
  fighter.tornadoReadyAt = time + 2500
  fighter.nextTornadoHitAt = time + 250
  fighter.lastAttackAt = time
  statusMessage = fighter === player ? 'Tornado! Keep them in range.' : 'The dummy is spinning up a tornado!'
}

function startBlock(fighter: Fighter) {
  const time = Date.now()
  if (fighter.blocking || time < fighter.blockReadyAt) return
  fighter.blocking = true
  fighter.blockHits = 2
  fighter.blockUntil = time + 2500
  fighter.blockReadyAt = time + 2500
}

function jump(fighter: Fighter) {
  if (fighter.velocityY === 0) {
    fighter.velocityY = -16
    fighter.jumpStartedAt = Date.now()
  }
}

function updateFighterPhysics(fighter: Fighter, direction: number, speed: number) {
  fighter.moving = direction !== 0
  if (direction !== 0) fighter.facing = direction > 0 ? 1 : -1
  fighter.x = Math.min(965, Math.max(35, fighter.x + direction * speed))
  const previousY = fighter.y
  if (fighter.velocityY !== 0 || fighter.y < 430) {
    fighter.velocityY += 0.68
    fighter.y = Math.min(430, fighter.y + fighter.velocityY)
    for (const platform of selectedMap.value.platforms) {
      if (fighter.velocityY > 0 && previousY <= platform.top && fighter.y >= platform.top &&
        fighter.x > platform.left - 10 && fighter.x < platform.right + 10) {
        fighter.y = platform.top
        fighter.velocityY = 0
        break
      }
    }
    if (fighter.y >= 430) {
      fighter.y = 430
      fighter.velocityY = 0
    }
  }
}

function updateGame() {
  now.value = Date.now()
  if (!gameStarted.value) return
  for (const fighter of [player, enemy]) {
    if (fighter.comboHits > 0 && now.value - fighter.lastComboAt >= comboWindowMs) resetCombo(fighter)
  }

  const playerDirection = Number(keysDown.has('d')) - Number(keysDown.has('a'))
  updateFighterPhysics(player, playerDirection, player.blocking ? 3.2 : 5.2)

  const distance = enemy.x - player.x
  const absoluteDistance = Math.abs(distance)
  let enemyDirection = 0
  if (absoluteDistance > 40) enemyDirection = distance > 0 ? -1 : 1
  if (now.value > botNextMoveAt) {
    if (absoluteDistance < 220 && enemy.y >= 420 && Math.random() < 0.32) jump(enemy)
    botNextMoveAt = now.value + 170
  }
  if (now.value > enemyJumpAt && enemy.y >= 420) {
    jump(enemy)
    enemyJumpAt = now.value + 3400 + Math.random() * 1700
  }
  updateFighterPhysics(enemy, enemyDirection, 3.15)

  if (player.blocking && now.value >= player.blockUntil) player.blocking = false
  if (enemy.blocking && now.value >= enemy.blockUntil) enemy.blocking = false
  const playerRecentlyAttacked = now.value - player.lastAttackAt < 360
  if (!enemy.blocking && enemy.blockHits === 0 && now.value >= botNextBlockAt) enemy.blockHits = 2
  if (absoluteDistance < 145 && playerRecentlyAttacked && enemy.blockHits > 0 && now.value >= botNextBlockAt) {
    startBlock(enemy)
    botNextBlockAt = now.value + 2500
  }

  if (now.value >= botNextMoveAt && absoluteDistance < 110 && now.value >= enemy.attackUntil && now.value >= enemy.kickUntil) {
    if (Math.random() < 0.52) {
      enemy.lastAction = 'punch'
      enemy.attackUntil = now.value + 330
      enemy.kickUntil = 0
      enemy.lastAttackAt = now.value
      if (inRange(enemy, player, punchRange, punchVerticalReach, punchVerticalBelow)) attack(player, 12, enemy)
      else resetCombo(enemy)
    } else {
      enemy.lastAction = 'kick'
      enemy.kickUntil = now.value + 330
      enemy.attackUntil = 0
      enemy.lastAttackAt = now.value
      enemy.lastKickAt = now.value
      if (inRange(enemy, player, kickRange, kickVerticalRange, kickVerticalRange)) attack(player, 12, enemy)
      else resetCombo(enemy)
    }
    botNextMoveAt = now.value + 850
  }

  if (now.value >= enemy.tornadoReadyAt && absoluteDistance < 190 && Math.random() < 0.035) activateTornado(enemy)
  applyTornadoDamage(player, enemy)
  applyTornadoDamage(enemy, player)

  if (gameStarted.value && enemy.blocking && now.value >= enemy.blockUntil) enemy.blocking = false
}

function applyTornadoDamage(source: Fighter, target: Fighter) {
  if (now.value >= source.tornadoUntil || now.value < source.nextTornadoHitAt) return
  source.nextTornadoHitAt += 250
  if (inRange(source, target, tornadoRange, tornadoVerticalReach, tornadoVerticalBelow)) {
    const previousHealth = target.hp
    attack(target, 10, undefined, source)
    if (target.hp < previousHealth) {
      target.velocityY = Math.min(target.velocityY, -18)
      target.jumpStartedAt = now.value
    }
  }
}

function handleKeyDown(event: KeyboardEvent) {
  const key = event.key.toLowerCase()
  if (key === 'f3') {
    event.preventDefault()
    if (!event.repeat) debugHitboxes.value = !debugHitboxes.value
    return
  }
  if ([' ', 'arrowleft', 'arrowright'].includes(key) && gameStarted.value) event.preventDefault()
  if (!gameStarted.value || gameOver.value) return
  keysDown.add(key)
  if (key === 'w' || key === ' ') jump(player)
  if (key === 'x') kick()
  if (key === 'f') useTornado()
  if (key === 's' && !event.repeat) useBlock()
}

function handleKeyUp(event: KeyboardEvent) {
  const key = event.key.toLowerCase()
  keysDown.delete(key)
}

function handleMouseDown(event: MouseEvent) {
  if (event.button === 0 && (event.target as HTMLElement).closest('.arena')) punch()
}

onMounted(() => {
  now.value = Date.now()
  gameTimer = window.setInterval(updateGame, 30)
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  window.addEventListener('mousedown', handleMouseDown)
})

onUnmounted(() => {
  stopGameLoop()
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  window.removeEventListener('mousedown', handleMouseDown)
})
</script>

<style scoped>
:global(body) {
  margin: 0;
  background: #080d13;
}

.showdown {
  --paper: #f3f4f1;
  --muted: #818d98;
  --line: #202a32;
  min-height: 100%;
  padding: 0 5.3vw 32px;
  color: var(--paper);
  font-family: "Roboto", sans-serif;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(35, 67, 82, .18), transparent 55%),
    #080d13;
}

.topbar {
  height: 73px;
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(151, 174, 187, .13);
}

.wordmark {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--paper);
  text-decoration: none;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 1.35px;
}

.wordmark b { color: #43b9e8; font-weight: 700; }
.wordmark-icon {
  display: grid;
  width: 31px;
  height: 31px;
  place-items: center;
  border: 1px solid #45b9e8;
  border-radius: 9px;
  color: #67cff5;
  font-size: 17px;
  font-weight: 800;
}
.topbar-note, .eyebrow, .callout-kicker, .start-hint, .round-label, .round-sub,
.controls-title, .game-footer, .ground-label, .attack-panel-heading, .fighter-tag {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.35px;
}
.topbar-note { display: flex; align-items: center; gap: 9px; color: #9aa8b2; }
.live-dot, .status-pip { width: 6px; height: 6px; border-radius: 50%; background: #61d9aa; box-shadow: 0 0 11px #61d9aa8c; }
.topbar-divider { color: #42505b; padding: 0 3px; }

.game-shell { max-width: 1180px; margin: 0 auto; padding-top: 37px; }
.arena-heading { display: flex; justify-content: space-between; align-items: end; margin-bottom: 23px; }
.eyebrow { color: #50c2ea; margin: 0 0 10px; }
h1 { margin: 0; font-size: clamp(25px, 3vw, 37px); letter-spacing: -1.65px; font-weight: 700; }
h1 span { color: #63c8ed; }
.arena-tip { color: #8d9aa4; font-size: 11px; margin: 0 1px 5px 16px; }
.tip-icon { color: #62c8ee; font-size: 15px; padding-right: 7px; }

.scoreboard {
  display: grid;
  grid-template-columns: 1fr 132px 1fr;
  align-items: center;
  padding: 15px 20px 14px;
  background: #10171e;
  border: 1px solid #202a32;
  border-bottom: 0;
  border-radius: 9px 9px 0 0;
}
.fight-statistics { padding: 11px 17px 13px; border: 1px solid #202a32; border-top: 1px solid #27333b; background: #0e151b; }
.fight-statistics-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.fight-statistics-heading h2 { margin: 0; color: #9ba8b0; font-size: 8px; letter-spacing: 1.35px; }
.fight-statistics-heading span { color: #56636d; font-size: 7px; font-weight: 700; letter-spacing: 1px; }
.fight-statistics-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); margin: 0; }
.fight-stat { display: flex; flex-direction: column; gap: 4px; padding-left: 13px; border-left: 1px solid #26323a; }
.fight-stat:first-child { padding-left: 0; border-left: 0; }
.fight-stat dt { color: #71818b; font-size: 7px; font-weight: 700; letter-spacing: .8px; }
.fight-stat dd { margin: 0; color: #e7eef0; font-size: 15px; font-weight: 800; font-variant-numeric: tabular-nums; }
.fighter-card { min-width: 0; }
.enemy-card { text-align: right; }
.fighter-name { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; font-size: 10px; font-weight: 800; letter-spacing: 1px; }
.enemy-card .fighter-name { justify-content: flex-end; }
.team-dot { width: 7px; height: 7px; border-radius: 50%; }
.blue-dot { background: #37aef1; box-shadow: 0 0 10px #37aef177; }
.red-dot { background: #fc5b64; box-shadow: 0 0 10px #fc5b6477; }
.fighter-tag { color: #63727e; font-size: 8px; margin-left: 3px; }
.health-track { width: 100%; height: 6px; border-radius: 8px; background: #273139; overflow: hidden; }
.health-fill { height: 100%; border-radius: inherit; transition: width .22s ease; }
.blue-fill { background: linear-gradient(90deg, #218bd1, #4bc7f4); box-shadow: 0 0 13px #35a9eb55; }
.red-fill { margin-left: auto; background: linear-gradient(90deg, #ff7774, #ec4556); box-shadow: 0 0 13px #ec455655; }
.health-caption { margin-top: 5px; font-size: 9px; color: #73818c; }
.health-caption strong { color: #e7eef1; font-size: 11px; }
.round-info { display: flex; align-items: center; flex-direction: column; gap: 4px; }
.round-label { color: #687783; font-size: 7px; white-space: nowrap; }
.versus { font-size: 18px; font-weight: 900; font-style: italic; color: #f1f3f0; line-height: 1.1; }
.round-sub { color: #4a5964; font-size: 7px; }

.arena {
  position: relative;
  height: clamp(255px, 35vw, 390px);
  overflow: hidden;
  border: 1px solid #26333b;
  border-radius: 0 0 7px 7px;
  isolation: isolate;
  background: #111f2a;
}
.arena-sky {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 52% 43%, rgba(57, 91, 112, .31), transparent 48%),
    linear-gradient(180deg, #152430 0%, #172631 54%, #18242a 100%);
  z-index: -5;
}
.sun-glow { position: absolute; width: 230px; height: 230px; left: 50%; top: 2%; transform: translateX(-50%); border-radius: 50%; background: #6286990c; box-shadow: 0 0 100px 70px #6286990c; }
.distant-city { position: absolute; bottom: 60px; left: 0; width: 100%; opacity: .43; }
.city-back {
  height: 155px;
  background: #1d3039;
  clip-path: polygon(0 41%, 5% 41%, 5% 13%, 11% 13%, 11% 42%, 17% 42%, 17% 23%, 23% 23%, 23% 46%, 29% 46%, 29% 6%, 35% 6%, 35% 41%, 41% 41%, 41% 26%, 47% 26%, 47% 44%, 55% 44%, 55% 11%, 61% 11%, 61% 47%, 68% 47%, 68% 24%, 75% 24%, 75% 40%, 81% 40%, 81% 5%, 87% 5%, 87% 42%, 94% 42%, 94% 19%, 100% 19%, 100% 100%, 0 100%);
}
.city-front {
  height: 94px;
  bottom: 57px;
  opacity: .5;
  background: repeating-linear-gradient(90deg, #192831 0 56px, transparent 56px 66px);
  clip-path: polygon(0 40%, 8% 40%, 8% 10%, 18% 10%, 18% 39%, 24% 39%, 24% 22%, 32% 22%, 32% 42%, 41% 42%, 41% 5%, 50% 5%, 50% 41%, 59% 41%, 59% 17%, 68% 17%, 68% 45%, 78% 45%, 78% 12%, 87% 12%, 87% 41%, 94% 41%, 94% 18%, 100% 18%, 100% 100%, 0 100%);
}
.map-scenery { position: absolute; z-index: -2; pointer-events: none; }
.lava-ridge {
  bottom: 13%;
  left: 0;
  width: 100%;
  height: 58%;
  opacity: .82;
  background: linear-gradient(180deg, #44252c, #251c24);
  clip-path: polygon(0 51%, 12% 27%, 21% 47%, 35% 8%, 49% 49%, 62% 20%, 76% 50%, 88% 25%, 100% 48%, 100% 100%, 0 100%);
}
.lava-ridge::after {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 15%;
  background: linear-gradient(180deg, transparent, #ff672b88);
  content: "";
}
.forest-line {
  bottom: 13%;
  left: 0;
  display: flex;
  width: 100%;
  height: 66%;
  align-items: flex-end;
  justify-content: space-around;
  opacity: .82;
}
.forest-tree {
  display: block;
  width: 21%;
  height: 91%;
  background: linear-gradient(90deg, #183d30, #214a36);
  clip-path: polygon(50% 0, 68% 24%, 59% 24%, 82% 51%, 69% 51%, 100% 84%, 59% 84%, 59% 100%, 41% 100%, 41% 84%, 0 84%, 31% 51%, 18% 51%, 41% 24%, 32% 24%);
}
.forest-tree-one { height: 78%; }
.forest-tree-two { height: 100%; }
.forest-tree-three { height: 84%; }
.forest-tree-four { height: 96%; }
.dojo-wall {
  top: 9%;
  right: 8%;
  left: 8%;
  height: 58%;
  border: 2px solid #58433a;
  background: linear-gradient(180deg, #40342e, #302a28);
  box-shadow: 0 0 0 5px #201d1c55;
}
.dojo-wall::before, .dojo-wall::after {
  position: absolute;
  right: 0;
  left: 0;
  height: 7px;
  background: #74523b;
  content: "";
}
.dojo-wall::before { top: 0; }
.dojo-wall::after { bottom: 0; }
.dojo-panel {
  position: absolute;
  top: 10%;
  bottom: 10%;
  width: 24%;
  border: 2px solid #886746;
  background:
    repeating-linear-gradient(90deg, transparent 0 5px, #b5905b2e 5px 7px),
    linear-gradient(90deg, #aa8a5b18, #d7bd8522 50%, #aa8a5b18);
}
.dojo-panel-one { left: 7%; }
.dojo-panel-two { left: 38%; }
.dojo-panel-three { right: 7%; }
.arena-lava-arena .arena-sky {
  background:
    radial-gradient(ellipse at 50% 75%, #a4412d55, transparent 50%),
    linear-gradient(180deg, #261d29 0%, #38232b 55%, #4b2929 100%);
}
.arena-lava-arena .sun-glow {
  background: #ff6a291c;
  box-shadow: 0 0 100px 70px #ff5b241c;
}
.arena-lava-arena .ground {
  border-top: 2px solid #f47b38;
  background: linear-gradient(180deg, #422b29, #211d22);
  box-shadow: 0 -7px 24px #f35e2930;
}
.arena-lava-arena .ground-line { background: #ffb05b66; }
.arena-lava-arena .ground-label { color: #e49a5d; }
.arena-lava-arena .platform {
  border-color: #9d5438;
  background: linear-gradient(180deg, #694034, #402d2d);
  box-shadow: 0 7px 0 #211d22, 0 10px 24px #070d1080;
}
.arena-lava-arena .platform i { background: #ffb35a66; }
.arena-forest .arena-sky {
  background:
    radial-gradient(ellipse at 50% 42%, #5d8a5c4d, transparent 50%),
    linear-gradient(180deg, #162e2b 0%, #1c3b32 56%, #213d30 100%);
}
.arena-forest .sun-glow {
  background: #b6d98214;
  box-shadow: 0 0 100px 70px #a4d47b16;
}
.arena-forest .ground {
  border-top-color: #6d9c5e;
  background: linear-gradient(180deg, #304a32, #1d3028);
}
.arena-forest .ground-line { background: #b7d7874d; }
.arena-forest .ground-label { color: #9bbd79; }
.arena-forest .platform {
  border-color: #719255;
  background: linear-gradient(180deg, #65864b, #3e603e);
  box-shadow: 0 7px 0 #1b3028, 0 10px 24px #070d1080;
}
.arena-forest .platform i { background: #c6df8b70; }
.arena-fighting-dojo .arena-sky {
  background:
    radial-gradient(ellipse at 50% 43%, #c39b6340, transparent 52%),
    linear-gradient(180deg, #282727 0%, #3b342e 58%, #302a26 100%);
}
.arena-fighting-dojo .sun-glow {
  background: #f0c77e13;
  box-shadow: 0 0 100px 70px #f0c77e12;
}
.arena-fighting-dojo .ground {
  border-top-color: #b48b58;
  background:
    repeating-linear-gradient(90deg, transparent 0 70px, #d2a56d16 70px 72px),
    linear-gradient(180deg, #614832, #382d27);
}
.arena-fighting-dojo .ground-line { background: #e6c48b4d; }
.arena-fighting-dojo .ground-label { color: #d3b17a; }
.arena-fighting-dojo .platform {
  border-color: #b18b5a;
  background: linear-gradient(180deg, #8b6945, #5b4534);
  box-shadow: 0 7px 0 #302820, 0 10px 24px #070d1080;
}
.arena-fighting-dojo .platform i { background: #f4d19778; }
.arena-grid {
  position: absolute;
  inset: 30% 0 0;
  z-index: -1;
  opacity: .21;
  background-image: linear-gradient(#74a2b11b 1px, transparent 1px), linear-gradient(90deg, #74a2b11b 1px, transparent 1px);
  background-size: 50px 38px;
  transform: perspective(350px) rotateX(38deg) scale(1.7);
  transform-origin: bottom;
}
.ground {
  position: absolute;
  bottom: 0;
  width: 100%;
  height: 13%;
  min-height: 35px;
  background: linear-gradient(180deg, #23343a, #172329);
  border-top: 1px solid #42585c;
}
.ground-line { position: absolute; top: 5px; width: 100%; height: 1px; background: #8be1d426; }
.ground-label { position: absolute; right: 14px; bottom: 9px; color: #6f888b; font-size: 7px; letter-spacing: 1.1px; }
.platform {
  position: absolute;
  z-index: 1;
  height: 12px;
  border: 1px solid #5b7876;
  border-bottom: 0;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(180deg, #506a67, #344b4c);
  box-shadow: 0 7px 0 #152329, 0 10px 24px #070d1080;
}
.platform i { position: absolute; left: 12%; right: 12%; top: 3px; height: 1px; background: #b6d2b63f; }
.fighter {
  position: absolute;
  z-index: 3;
  left: 0;
  top: 0;
  width: 64px;
  height: 64px;
  transform: translate(-50%, -100%);
  pointer-events: none;
}
.stickman-sprite {
  position: absolute;
  top: 0;
  left: 2px;
  width: 60px;
  height: 64px;
  background-image: url('/stickman-animations.png');
  background-repeat: no-repeat;
  background-size: 768px 768px;
  image-rendering: pixelated;
}
.fighter-player .stickman-sprite {
  filter: brightness(0) saturate(100%) invert(61%) sepia(75%) saturate(1022%) hue-rotate(163deg) brightness(101%) contrast(100%);
}
.fighter-facing-left .stickman-sprite {
  transform: scaleX(-1);
}
.block-ring {
  position: absolute;
  top: 46%;
  left: 50%;
  border-radius: 50%;
  transform: translate(-50%, -50%);
}
.block-ring {
  width: 54px;
  height: 54px;
  border: 2px dashed #b5eaff;
  background: #63d6ff12;
}
.fighter-enemy .stickman-sprite {
  filter: brightness(0) saturate(100%) invert(44%) sepia(77%) saturate(1724%) hue-rotate(315deg) brightness(99%) contrast(102%);
}
.tornado-effect {
  position: absolute;
  z-index: 0;
  right: auto;
  bottom: -6px;
  left: 50%;
  width: 190px;
  height: 220px;
  transform: translateX(-50%);
}
.tornado-cloud {
  position: absolute;
  top: 0;
  left: 7%;
  width: 86%;
  height: 29%;
  border-radius: 50%;
  background:
    radial-gradient(ellipse at 24% 65%, #787e79 0 22%, transparent 23%),
    radial-gradient(ellipse at 43% 40%, #969990 0 31%, transparent 32%),
    radial-gradient(ellipse at 70% 59%, #666d6a 0 29%, transparent 30%),
    radial-gradient(ellipse at 51% 69%, #727873 0 34%, transparent 35%);
  filter: drop-shadow(0 3px 5px #11191bb0);
  animation: tornado-cloud-churn 1.1s ease-in-out infinite alternate;
}
.tornado-funnel {
  position: absolute;
  top: 13%;
  left: 50%;
  width: 70%;
  height: 82%;
  transform: translateX(-50%);
  clip-path: polygon(8% 0, 92% 0, 80% 25%, 68% 51%, 59% 77%, 54% 100%, 46% 100%, 41% 77%, 32% 51%, 20% 25%);
  background: linear-gradient(90deg, #4b5352 0%, #777d78 24%, #b4b2a7 45%, #747b78 66%, #454e50 100%);
  filter: drop-shadow(0 0 8px #d0cfc34a);
  opacity: .9;
}
.tornado-funnel::after {
  position: absolute;
  inset: -10% 0;
  background: repeating-linear-gradient(174deg, transparent 0 14px, #e1dfd568 16px 19px, transparent 22px 33px);
  background-size: 100% 54px;
  content: "";
  animation: tornado-funnel-swirl .42s linear infinite;
}
.tornado-dust {
  position: absolute;
  bottom: 0;
  left: 4%;
  width: 92%;
  height: 15%;
  border-radius: 50%;
  background:
    radial-gradient(ellipse at 50% 50%, #c4c3b98a 0 24%, transparent 68%),
    radial-gradient(ellipse at 26% 62%, #777d7780 0 17%, transparent 45%),
    radial-gradient(ellipse at 75% 62%, #898b8180 0 18%, transparent 46%);
  filter: blur(2px);
  animation: tornado-dust-sweep .32s ease-in-out infinite alternate;
}
@keyframes tornado-cloud-churn {
  to { transform: translateX(5px) scale(1.04); }
}
@keyframes tornado-funnel-swirl {
  to { background-position: 0 54px; }
}
@keyframes tornado-dust-sweep {
  to { transform: translateX(4px) scaleX(.94); opacity: .72; }
}
@media (prefers-reduced-motion: reduce) {
  .tornado-cloud, .tornado-funnel::after, .tornado-dust { animation: none; }
}

.hitbox-overlay {
  position: absolute;
  z-index: 4;
  inset: 0;
  pointer-events: none;
  font-variant-numeric: tabular-nums;
}
.hitbox-legend {
  position: absolute;
  top: 11px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 9px;
  border: 1px solid #ffffff20;
  border-radius: 4px;
  background: #0a1119d9;
  color: #f0f3f4;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: .8px;
}
.hitbox-legend span { color: #96a6b0; font-size: 7px; }
.debug-hurtbox, .debug-attack-hitbox {
  position: absolute;
  box-sizing: border-box;
  border: 1px dashed;
}
.debug-hurtbox {
  width: 4.8%;
  height: 10.4%;
  background: #ffffff12;
}
.debug-hurtbox span, .debug-attack-hitbox span {
  position: absolute;
  top: -15px;
  left: 0;
  padding: 2px 4px;
  border-radius: 2px;
  background: #0a1119e8;
  font-size: 7px;
  font-weight: 800;
  letter-spacing: .55px;
  white-space: nowrap;
}
.player-hitbox { border-color: #4bc7f4; color: #8bdefd; }
.enemy-hitbox { border-color: #ff626b; color: #ff9a9f; }
.debug-attack-hitbox { background: #46bce51a; }
.debug-attack-hitbox span { color: inherit; }
.tornado-hitbox { border-color: #ffc966; color: #ffd98e; background: #ffc96619; }

.arena-callout {
  position: absolute;
  z-index: 5;
  left: 50%;
  top: 48%;
  width: min(390px, 90%);
  padding: 23px 26px 20px;
  transform: translate(-50%, -50%);
  text-align: center;
  border: 1px solid #63798450;
  border-radius: 9px;
  background: rgba(11, 19, 25, .92);
  box-shadow: 0 20px 70px #06090cb0, inset 0 1px #ffffff08;
  backdrop-filter: blur(12px);
}
.callout-kicker { color: #64c8ed; font-size: 8px; }
.arena-callout h2 { margin: 9px 0 5px; font-size: 24px; letter-spacing: -.8px; }
.arena-callout p { margin: 0 0 18px; color: #93a2ac; font-size: 11px; line-height: 1.6; }
.start-button {
  display: flex;
  width: 100%;
  height: 42px;
  align-items: center;
  justify-content: space-between;
  padding: 0 15px;
  border: 0;
  border-radius: 5px;
  background: #38aee1;
  color: #07131b;
  font: inherit;
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 1.2px;
  cursor: pointer;
  transition: background .16s, transform .16s;
}
.start-button:hover { background: #65cef2; transform: translateY(-1px); }
.button-arrow { font-size: 18px; font-weight: 400; }
.start-hint { display: block; margin-top: 12px; color: #63717a; font-size: 7px; }
.gameover-callout { border-color: #efb86555; }
.gameover-callout .callout-kicker { color: #f3ba68; }
.gameover-callout .start-button { background: #edb45e; }
.gameover-actions { display: grid; gap: 8px; }
.gameover-callout .menu-button { border: 1px solid #59666b; background: #192329; color: #d7e0e1; }
.gameover-callout .menu-button:hover { background: #26363d; }
.keep-stats-toggle { display: flex; align-items: center; justify-content: center; gap: 7px; margin-top: 13px; color: #a4b0b4; font-size: 9px; cursor: pointer; }
.keep-stats-toggle input { margin: 0; accent-color: #edb45e; }
.finisher-banner { position: absolute; top: 14px; left: 50%; z-index: 6; display: flex; align-items: center; gap: 8px; padding: 8px 12px; transform: translateX(-50%); border: 1px solid #efb86588; border-radius: 4px; background: #191714e8; color: #f1bd70; font-size: 8px; letter-spacing: 1px; white-space: nowrap; }
.finisher-banner strong { color: #fff1d2; font-size: 10px; }
.arena-status { position: absolute; left: 15px; bottom: 13px; z-index: 5; display: flex; align-items: center; gap: 8px; padding: 7px 10px; border: 1px solid #b1c2c51c; border-radius: 4px; background: #111d22bb; color: #bfd0d1; font-size: 9px; }
.status-pip { width: 5px; height: 5px; }
.combo-indicator { position: absolute; right: 15px; bottom: 13px; z-index: 5; display: flex; align-items: baseline; gap: 7px; padding: 7px 10px; border: 1px solid #64d5ff5c; border-radius: 4px; background: #10232bd9; color: #a9eaff; font-size: 8px; letter-spacing: .6px; }
.combo-indicator strong { color: #fff; font-size: 13px; }
.combo-indicator small { color: #65d6ff; font-size: 8px; font-weight: 800; }

.battle-footer { display: grid; grid-template-columns: 1fr 310px; gap: 38px; padding: 23px 2px 17px; }
.controls-title, .attack-panel-heading { margin-bottom: 14px; color: #9ba8b0; font-size: 8px; }
.controls-title span { margin: 0 4px; color: #44535c; }
.control-list { display: flex; flex-wrap: wrap; gap: 13px 15px; }
.control-item { display: flex; align-items: center; gap: 5px; white-space: nowrap; }
.keycap, .attack-key {
  display: inline-flex;
  min-width: 23px;
  height: 23px;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  border: 1px solid #37434a;
  border-bottom-width: 2px;
  border-radius: 4px;
  background: #151e24;
  color: #e0e8e9;
  font-size: 9px;
  font-weight: 800;
}
.wide-key { min-width: 39px; font-size: 7px; }
.mouse-key { min-width: 30px; font-size: 7px; }
.control-label { margin-left: 3px; color: #abb6bc; font-size: 8px; font-weight: 700; letter-spacing: .45px; }
.control-label b { color: #55bde7; font-size: 7px; font-weight: 700; }
.parkour-note { margin: 13px 0 0; color: #71818b; font-size: 9px; }
.parkour-note span { padding-right: 5px; color: #58c8cf; }
.attack-panel-heading { display: flex; align-items: center; gap: 11px; margin-bottom: 8px; }
.attack-heading-line { height: 1px; flex: 1; background: #27333b; }
.attack-buttons { display: grid; gap: 6px; }
.attack-button {
  display: flex;
  align-items: center;
  min-height: 41px;
  gap: 10px;
  padding: 5px 10px;
  border: 1px solid #27333b;
  border-radius: 5px;
  background: #111920;
  color: var(--paper);
  text-align: left;
  cursor: pointer;
  transition: border-color .15s, background .15s, opacity .15s;
}
.attack-button:hover:not(:disabled) { border-color: #4b8599; background: #17252d; }
.attack-button:disabled { opacity: .48; cursor: default; }
.attack-key { min-width: 25px; height: 25px; }
.attack-copy { display: flex; flex: 1; flex-direction: column; gap: 3px; }
.attack-copy strong { font-size: 8px; letter-spacing: .8px; }
.attack-copy small { color: #74838e; font-size: 7px; letter-spacing: .6px; }
.attack-arrow { color: #6e7c86; font-size: 15px; }
.block-button .attack-key { border-color: #39728a; color: #70c7ed; }
.block-ready .attack-key { border-color: #58a5c4; background: #18303d; }
.tornado-button .attack-key { border-color: #765d37; color: #f2bf6a; }
.tornado-ready .attack-key { border-color: #a77a3d; background: #332919; }
.attack-cooldown { color: #e9b65f; font-size: 9px; font-variant-numeric: tabular-nums; }
.game-footer { display: flex; justify-content: space-between; padding-top: 13px; border-top: 1px solid #202a32; color: #5d6b74; font-size: 7px; letter-spacing: 1px; }
.game-footer b { color: #3aafb9; padding: 0 3px; }
.game-footer i { padding-left: 4px; color: #52bacc; font-size: 10px; font-style: normal; }

@media (max-width: 760px) {
  .showdown { padding: 0 16px 25px; }
  .topbar { height: 58px; }
  .wordmark { gap: 8px; font-size: 10px; letter-spacing: .8px; }
  .wordmark-icon { width: 27px; height: 27px; }
  .topbar-note { gap: 6px; font-size: 7px; letter-spacing: .7px; }
  .game-shell { padding-top: 27px; }
  .arena-heading { align-items: start; flex-direction: column; gap: 10px; margin-bottom: 17px; }
  .arena-tip { margin: 0; font-size: 10px; }
  .scoreboard { grid-template-columns: 1fr 60px 1fr; padding: 12px 10px; }
  .round-label { font-size: 6px; letter-spacing: .6px; }
  .round-sub { font-size: 6px; }
  .fight-statistics { padding-right: 10px; padding-left: 10px; }
  .fight-statistics-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 11px; }
  .fight-stat:nth-child(4) { padding-left: 0; border-left: 0; }
  .fighter-name { font-size: 8px; gap: 5px; }
  .fighter-tag { font-size: 6px; }
  .arena { height: 300px; }
  .arena-callout { padding: 19px 18px 16px; }
  .arena-callout h2 { font-size: 21px; }
  .battle-footer { grid-template-columns: 1fr; gap: 20px; padding-top: 18px; }
  .control-list { gap: 10px 12px; }
  .attack-buttons { grid-template-columns: repeat(4, 1fr); gap: 5px; }
  .attack-button { min-width: 0; gap: 6px; padding: 5px 6px; }
  .attack-copy strong { font-size: 7px; }
  .attack-copy small { font-size: 6px; }
  .attack-arrow { display: none; }
}

@media (max-width: 390px) {
  .showdown { padding-right: 11px; padding-left: 11px; }
  .attack-button { gap: 4px; padding: 4px; }
  .attack-key { min-width: 22px; }
  .attack-cooldown { font-size: 7px; }
  .game-footer { font-size: 6px; letter-spacing: .5px; }
  .fight-statistics-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fight-stat:nth-child(3), .fight-stat:nth-child(5) { padding-left: 0; border-left: 0; }
  .fight-stat:nth-child(4) { padding-left: 13px; border-left: 1px solid #26323a; }
}
</style>
