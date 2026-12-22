<template>
  <section id="drawboard" class="drawboard-teaser section" aria-labelledby="drawboard-heading">
    <div class="section-heading">
      <h2 id="drawboard-heading">Draw something about me</h2>
      <p>Met me at work, in class, or just through this page? Leave a doodle. It can be a first impression, an inside joke, or a tiny portrait.</p>
      <div class="drawboard-actions">
        <router-link class="board-post" to="/drawboard">Open the drawboard</router-link>
        <router-link class="resource-link" to="/drawboard/gallery">See the gallery →</router-link>
      </div>
    </div>
    <router-link class="drawboard-stack" to="/drawboard/gallery" :aria-label="drawings.length ? 'Latest drawings, open the gallery' : 'Open the gallery'">
      <template v-if="drawings.length">
        <canvas v-for="drawing in drawings" :key="drawing.id" :ref="el => paint(el, drawing)"
          :width="thumb.width" :height="thumb.height" aria-hidden="true"></canvas>
      </template>
      <span v-else class="drawboard-blank">Your doodle<br />could be here</span>
    </router-link>
  </section>
</template>

<script>
import { BOARD, drawboardReady, listDrawings, renderDrawing } from '../data/drawboard';

export default {
  name: 'DrawboardTeaser',
  data: () => ({ drawings: [], thumb: { width: BOARD.width / 3, height: BOARD.height / 3 } }),
  created() { this.painted = new WeakSet(); },
  async mounted() {
    if (!drawboardReady) return;
    try { this.drawings = (await listDrawings(0, 3)).reverse(); } catch (error) { /* keep the blank sheet */ }
  },
  methods: {
    paint(canvas, drawing) {
      if (!canvas || this.painted.has(canvas)) return;
      this.painted.add(canvas);
      renderDrawing(canvas, drawing);
    }
  }
};
</script>
