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
    <NuxtLink v-if="items.length" class="drawboard-line" to="/drawboard/gallery" aria-label="Latest prints on the line, open the gallery">
      <PhotoLine :items="items" />
    </NuxtLink>
    <NuxtLink v-else class="drawboard-stack" to="/drawboard/gallery" aria-label="Open the gallery">
      <span class="drawboard-blank">Your doodle<br />could be here</span>
    </NuxtLink>
  </section>
</template>

<script>
import { drawboardReady, listBoothPrints, listDrawings } from '../data/drawboard';
import PhotoLine from './booth/PhotoLine.vue';

const LATEST = 4;

export default {
  name: 'DrawboardTeaser',
  components: { PhotoLine },
  data: () => ({ items: [] }),
  async mounted() {
    if (!drawboardReady) return;
    try {
      const [drawings, prints] = await Promise.all([listDrawings(0, LATEST), listBoothPrints(0, LATEST)]);
      this.items = [
        ...drawings.map(item => ({ ...item, kind: 'drawing' })),
        ...prints.map(item => ({ ...item, kind: 'booth' }))
      ].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, LATEST);
    } catch (error) { /* keep the blank sheet */ }
  }
};
</script>

<style scoped>
.drawboard-line { display: block; min-width: 0; }
</style>
