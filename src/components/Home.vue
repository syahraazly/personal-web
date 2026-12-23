<template>
  <section id="home" class="home" aria-labelledby="hero-heading">
    <div class="home-introduction">
      <p class="garden-preamble"><span class="bio-ink">PRODUCT &amp; PROJECT MANAGEMENT · JAKARTA</span></p>
      <div class="hero-copy">
        <h1 id="hero-heading" ref="scramble" class="scramble-title"
          @pointerenter="replayScramble" @focusin="replayScramble" tabindex="0" role="text" aria-label="Hi, I'm Syahra."><span aria-hidden="true">{{ scrambledTitle }}</span><span class="scramble-caret" aria-hidden="true"></span></h1>
        <p><span class="bio-ink">I started out as a software engineer. Now I work with teams to understand what people need, decide what to build, and plan the work.</span></p>
        <p class="hero-context"><span class="bio-ink">At the Apple Developer Academy in Jakarta, I’ve worked on a volunteering app, a puzzle game, and a pregnancy companion.</span></p>
      </div>
      <div class="hero-links" aria-label="Find me and explore my work">
        <a href="#project"><span class="bio-ink">Selected work</span></a>
        <span aria-hidden="true">/</span>
        <a :href="careerLinks.cv" target="_blank" rel="noopener noreferrer"><span class="bio-ink">CV</span></a>
        <span aria-hidden="true">/</span>
        <a href="https://www.linkedin.com/in/syahraazly" target="_blank" rel="noopener noreferrer"><span class="bio-ink">LinkedIn</span></a>
        <span aria-hidden="true">/</span>
        <a href="mailto:syahraazly@gmail.com"><span class="bio-ink">Email</span></a>
      </div>
      <div class="hero-make" aria-label="Leave something for me">
        <router-link class="garden-hint" :to="{ path: '/drawboard', query: { mode: 'booth' } }">
          <v-icon size="18" aria-hidden="true">mdi-camera-outline</v-icon> Photo booth
        </router-link>
        <router-link class="garden-hint" :to="{ path: '/drawboard', query: { mode: 'draw' } }">
          <v-icon size="18" aria-hidden="true">mdi-draw</v-icon> Draw something
        </router-link>
      </div>
    </div>
  </section>
</template>

<script>
import { careerLinks } from '../data/profile';

export default {
  name: 'HomeView',
  data: () => ({ careerLinks, phrase: "Hi, I'm Syahra.", scrambledTitle: '', clock: 0, cells: [], animation: null, reducedMotion: false }),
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
.hero-make .garden-hint .v-icon { color: var(--primary); }
</style>
