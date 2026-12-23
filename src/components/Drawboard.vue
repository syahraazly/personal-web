<template>
  <section id="drawboard" class="drawboard-teaser section" aria-labelledby="drawboard-heading">
    <div class="section-heading">
      <h2 id="drawboard-heading">Draw something about me</h2>
      <p>Met me at work, in class, or just through this page? Step into the syahramatics photo booth or leave a doodle. It can be a first impression, an inside joke, or a tiny portrait.</p>
      <div class="drawboard-actions">
        <router-link class="board-post" to="/drawboard">Open the booth</router-link>
        <router-link class="resource-link" to="/drawboard/gallery">See the gallery →</router-link>
      </div>
    </div>
    <router-link v-if="items.length" class="drawboard-line" to="/drawboard/gallery" aria-label="Latest prints on the line, open the gallery">
      <PhotoLine :items="items" />
    </router-link>
    <router-link v-else class="drawboard-stack" to="/drawboard/gallery" aria-label="Open the gallery">
      <span class="drawboard-blank">Your doodle<br />could be here</span>
    </router-link>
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
