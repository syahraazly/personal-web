<template>
  <section id="drawboard" class="drawboard-teaser section" aria-labelledby="drawboard-heading">
    <div class="drawboard-copy">
      <div class="section-label">
        <h2 id="drawboard-heading">Draw something about me</h2>
        <NuxtLink to="/drawboard/gallery">Gallery</NuxtLink>
      </div>
      <p class="section-body">Met me at work, in class, or just through this page? Take a strip in the retromatics booth or leave a doodle. A first impression, an inside joke, a tiny portrait.</p>
      <div class="drawboard-actions">
        <NuxtLink class="key is-primary" :to="{ path: '/drawboard', query: { mode: 'booth' } }">Photo booth</NuxtLink>
        <NuxtLink class="key" :to="{ path: '/drawboard', query: { mode: 'draw' } }">Drawing board</NuxtLink>
      </div>
    </div>
    <!-- Newest first; scrolling toward the end of the line loads older prints. -->
    <PhotoLine v-if="items.length" class="drawboard-line" :items="items" aria-label="Latest drawings and booth prints" @scroll.passive="onScroll" />
    <NuxtLink v-else class="drawboard-stack" to="/drawboard/gallery" aria-label="Open the gallery">
      <span class="drawboard-blank">Your doodle<br />could be here</span>
    </NuxtLink>
  </section>
</template>

<script>
import { createLineFeed, drawboardReady } from '../data/drawboard';
import PhotoLine from './booth/PhotoLine.vue';

const FIRST = 8;
const MORE = 6;

export default {
  name: 'DrawboardTeaser',
  components: { PhotoLine },
  data: () => ({ items: [], loading: false }),
  async mounted() {
    if (!drawboardReady) return;
    this.feed = createLineFeed(12);
    await this.load(FIRST);
  },
  methods: {
    async load(count) {
      if (this.loading || this.feed.done) return;
      this.loading = true;
      try {
        this.items = [...this.items, ...await this.feed.next(count)];
      } catch (error) { /* keep what is already on the line */ } finally {
        this.loading = false;
      }
    },
    onScroll(event) {
      const line = event.currentTarget;
      if (line.scrollLeft + line.clientWidth > line.scrollWidth - 400) this.load(MORE);
    }
  }
};
</script>

<style scoped>
.drawboard-line { display: block; min-width: 0; }
</style>
