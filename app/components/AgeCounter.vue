<template>
  <span ref="root" class="age-counter"><span aria-hidden="true">{{ display }}</span><span class="sr-only">{{ whole }} years old</span></span>
</template>

<script>
import { birthDate } from '../data/profile';

const YEAR_MS = 365.2425 * 24 * 60 * 60 * 1000;
const BORN = new Date(birthDate.year, birthDate.month - 1, birthDate.day).getTime();
const age = () => (Date.now() - BORN) / YEAR_MS;

// Age in years, ticking to nine decimals. It only animates while visible on screen
// in a visible tab; with reduced motion it shows two decimals and refreshes each minute.
export default {
  name: 'AgeCounter',
  // Whole years on the server and the first client render (they agree); decimals start on mount.
  data: () => ({ display: String(Math.floor(age())), whole: Math.floor(age()) }),
  mounted() {
    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.visible = true;
    this.frame = null;
    this.observer = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; this.sync(); });
    this.observer.observe(this.$refs.root);
    document.addEventListener('visibilitychange', this.sync);
    this.motion.addEventListener('change', this.sync);
    this.sync();
  },
  beforeUnmount() {
    this.stop();
    this.observer.disconnect();
    document.removeEventListener('visibilitychange', this.sync);
    this.motion.removeEventListener('change', this.sync);
  },
  methods: {
    update() {
      const years = age();
      this.whole = Math.floor(years);
      this.display = years.toFixed(this.motion.matches ? 2 : 9);
    },
    stop() {
      if (this.frame !== null) cancelAnimationFrame(this.frame);
      clearInterval(this.timer);
      this.frame = null;
      this.timer = null;
    },
    sync() {
      this.stop();
      this.update();
      if (!this.visible || document.hidden) return;
      if (this.motion.matches) { this.timer = setInterval(this.update, 60000); return; }
      const tick = () => { this.update(); this.frame = requestAnimationFrame(tick); };
      this.frame = requestAnimationFrame(tick);
    }
  }
};
</script>

<style scoped>
.age-counter { font-variant-numeric: tabular-nums; white-space: nowrap; }
</style>
