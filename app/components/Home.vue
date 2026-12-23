<template>
  <section id="home" class="home" aria-labelledby="hero-heading">
    <div class="home-introduction">
      <p class="garden-preamble"><span class="bio-ink">PRODUCT &amp; PROJECT MANAGEMENT · JAKARTA<span class="preamble-sep"> · </span></span><span class="preamble-age"><span class="bio-ink"><AgeCounter /> YRS</span></span></p>
      <div class="hero-copy">
        <h1 id="hero-heading" ref="scramble" class="scramble-title"
          @pointerenter="replayScramble" @focusin="replayScramble" tabindex="0" role="text" aria-label="Hi, I'm Syahra."><span aria-hidden="true">{{ scrambledTitle }}</span><span class="scramble-caret" aria-hidden="true"></span></h1>
        <p class="hero-about"><span class="bio-ink">I’m a
          <HeroChip :order="0" tile="chip-role" icon="mdi-chart-gantt">product &amp; project manager</HeroChip>
          who started out as a
          <HeroChip :order="1" tile="chip-code" icon="mdi-code-tags">software engineer</HeroChip>,
          based in
          <HeroChip :order="2" tile="chip-city"><template #icon><svg viewBox="0 0 24 24"><rect width="24" height="24" fill="#fbe3ee" /><circle cx="18.5" cy="5.5" r="2.4" fill="#f3d36b" /><rect x="5" y="19" width="14" height="3" rx=".6" fill="#a3386a" /><path d="M10.7 19 11.4 9.6h1.2l.7 9.4Z" fill="#6b2346" /><rect x="10.4" y="8.8" width="3.2" height=".9" rx=".3" fill="#6b2346" /><ellipse cx="12" cy="7.2" rx="1.2" ry="1.7" fill="#d9a441" /></svg></template>Jakarta</HeroChip>.
          <a class="hero-about-link hero-open" href="#contact">Open to new roles<span class="hero-status" aria-hidden="true"></span></a></span></p>
        <p class="hero-context"><span class="bio-ink">I work with teams to understand what people need, decide what to build, and plan the work. Currently learning DevOps.</span></p>
      </div>
      <div class="hero-make" aria-label="Leave something for me">
        <NuxtLink class="garden-hint" :to="{ path: '/drawboard', query: { mode: 'booth' } }">
          <AppIcon name="mdi-camera-outline" size="18" aria-hidden="true" /> Photo booth
        </NuxtLink>
        <NuxtLink class="garden-hint" :to="{ path: '/drawboard', query: { mode: 'draw' } }">
          <AppIcon name="mdi-draw" size="18" aria-hidden="true" /> Draw something
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script>
import AppIcon from './AppIcon.vue';
import AgeCounter from './AgeCounter.vue';
import HeroChip from './HeroChip.vue';

export default {
  name: 'HomeView',
  components: { AppIcon, AgeCounter, HeroChip },
  // The full title is in the server HTML; the scramble only replays it in the browser.
  data: () => ({ phrase: "Hi, I'm Syahra.", scrambledTitle: "Hi, I'm Syahra.", clock: 0, cells: [], animation: null, reducedMotion: false }),
  mounted() {
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.decode(this.phrase);
  },
  beforeUnmount() { cancelAnimationFrame(this.animation); },
  methods: {
    replayScramble() { if (!this.cells.some(cell => !cell.done)) this.decode(this.phrase); },
    decode(text) {
      cancelAnimationFrame(this.animation);
      this.cells = [...text].map((character, index) => ({
        character, at: this.clock + (this.reducedMotion ? 0 : .18 + index * .035 + Math.random() * .28),
        tick: this.clock, done: character === ' ', shown: character === ' ' ? ' ' : ''
      }));
      this.draw();
      this.animation = requestAnimationFrame(this.step);
    },
    step(now) {
      const elapsed = this.lastFrame ? Math.min((now - this.lastFrame) / 1000, 1 / 30) : 0;
      this.lastFrame = now;
      this.clock += elapsed;
      const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=/<>@';
      this.cells.forEach(cell => {
        if (cell.done) return;
        if (this.clock >= cell.at) { cell.done = true; cell.shown = cell.character; }
        else if (this.clock >= cell.tick) {
          cell.shown = glyphs[Math.floor(Math.random() * glyphs.length)];
          cell.tick = this.clock + .055;
        }
      });
      this.draw();
      if (this.cells.some(cell => !cell.done)) this.animation = requestAnimationFrame(this.step);
      else { this.lastFrame = null; this.animation = null; }
    },
    draw() { this.scrambledTitle = this.cells.map(cell => cell.shown).join(''); }
  }
};
</script>

<style scoped>
.hero-make { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 14px; }
.hero-make .garden-hint { gap: 8px; font-size: .875rem; }
.hero-make .garden-hint .app-icon { color: var(--primary); }
.hero-about { line-height: 2; }
.hero-about-link { text-decoration: underline; text-decoration-color: var(--control-border); text-underline-offset: 5px; }
.hero-about-link:hover { color: var(--primary); text-decoration-color: currentColor; }
.hero-about-link:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; border-radius: 4px; }
.hero-open { white-space: nowrap; }
.hero-status { display: inline-block; width: .5em; height: .5em; margin-left: .35em; border-radius: 50%; background: #2fbf71; box-shadow: 0 0 0 .18em rgb(47 191 113 / .25); vertical-align: .08em; }
:deep(.chip-role) { color: #fff; background: linear-gradient(160deg, #f3a9c8, #d9558f); }
:deep(.chip-code) { color: #6b2346; background: #f2dbe6; }
@media (prefers-reduced-motion: no-preference) {
  .hero-status { animation: hero-status-pulse 2.4s ease-in-out infinite; }
}
@keyframes hero-status-pulse { 50% { box-shadow: 0 0 0 .32em rgb(47 191 113 / 0); } }
.preamble-age { white-space: nowrap; }
/* Phones: keep both hero buttons on one line so they clear the dock on a typical screen. */
@media (max-width: 640px) {
  .preamble-sep { display: none; }
  .preamble-age { display: block; margin-top: 2px; }
  .hero-about { line-height: 1.8; }
  .hero-make { flex-wrap: nowrap; gap: 8px; }
  .hero-make .garden-hint { padding: 4px 12px; font-size: .8125rem; white-space: nowrap; }
}
</style>
