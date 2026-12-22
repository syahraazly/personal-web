<template>
  <div class="site-shell drawboard-page">
    <header class="detail-header">
      <router-link class="brand" to="/#home">Syahra Zulya <span> / Drawboard</span></router-link>
      <nav class="drawboard-nav" aria-label="Drawboard">
        <router-link to="/drawboard" class="detail-back">Draw something</router-link>
        <router-link to="/#contact" class="detail-back">← Home</router-link>
      </nav>
    </header>
    <main class="section drawboard-main">
      <p class="case-category">Gallery</p>
      <h1>Doodles about me</h1>
      <p class="detail-purpose">Drawn by visitors to this site. If something here is unkind or inappropriate, report it and it will be taken down.</p>

      <p v-if="!ready" class="board-status">The gallery is not connected yet.</p>
      <p v-else-if="error" class="board-status" role="alert">{{ error }}</p>
      <div v-else-if="loaded && !drawings.length" class="gallery-empty">
        <p>No drawings yet. Be the first.</p>
        <router-link to="/drawboard" class="resource-link">Draw something →</router-link>
      </div>

      <ul v-if="drawings.length" class="drawing-grid">
        <li v-for="drawing in drawings" :key="drawing.id" class="drawing-card">
          <canvas :ref="el => paint(el, drawing)" :width="thumb.width" :height="thumb.height"
            role="img" :aria-label="`Drawing by ${drawing.name || 'anonymous'}`"></canvas>
          <div class="drawing-meta">
            <span><strong>{{ drawing.name || 'anonymous' }}</strong> · {{ formatDate(drawing.created_at) }}</span>
            <span v-if="reported.includes(drawing.id)" class="drawing-reported">Reported</span>
            <button v-else type="button" class="drawing-report" @click="report(drawing)">Report</button>
          </div>
        </li>
      </ul>

      <button v-if="hasMore" type="button" class="garden-hint gallery-more" :disabled="loading" @click="load">
        {{ loading ? 'Loading…' : 'Load more' }}
      </button>
      <p class="board-status" role="status">{{ status }}</p>
    </main>
    <footer class="site-footer"><router-link to="/drawboard">← Back to the drawboard</router-link><span>Syahra Zulya Shania Maghfiroh</span></footer>
  </div>
</template>

<script>
import { BOARD, drawboardReady, listDrawings, renderDrawing, reportDrawing } from '../data/drawboard';

const PAGE_SIZE = 24;
const REPORTED_KEY = 'syahraazly-drawboard-reported';

export default {
  name: 'DrawboardGallery',
  data() {
    let reported = [];
    try { reported = JSON.parse(localStorage.getItem(REPORTED_KEY)) || []; } catch (error) { /* storage blocked */ }
    return {
      ready: drawboardReady, drawings: [], reported, loaded: false, loading: false,
      hasMore: false, error: '', status: '',
      thumb: { width: BOARD.width / 3, height: BOARD.height / 3 }
    };
  },
  created() { this.painted = new WeakSet(); },
  mounted() {
    document.documentElement.dataset.theme = localStorage.getItem('syahraazly-theme') === 'light' ? 'light' : 'dark';
    document.title = 'Drawboard gallery | Syahra Zulya';
    window.scrollTo(0, 0);
    if (this.ready) this.load();
  },
  methods: {
    async load() {
      this.loading = true;
      try {
        const page = await listDrawings(this.drawings.length, PAGE_SIZE);
        this.drawings = [...this.drawings, ...page.filter(item => !this.reported.includes(item.id))];
        this.hasMore = page.length === PAGE_SIZE;
      } catch (error) {
        this.error = 'Could not load the gallery right now.';
      } finally {
        this.loading = false;
        this.loaded = true;
      }
    },
    paint(canvas, drawing) {
      if (!canvas || this.painted.has(canvas)) return;
      this.painted.add(canvas);
      renderDrawing(canvas, drawing);
    },
    async report(drawing) {
      this.reported = [...this.reported, drawing.id];
      try { localStorage.setItem(REPORTED_KEY, JSON.stringify(this.reported)); } catch (error) { /* storage blocked */ }
      try {
        await reportDrawing(drawing.id);
        this.status = 'Thanks, the drawing was reported.';
      } catch (error) {
        this.reported = this.reported.filter(id => id !== drawing.id);
        this.status = 'Could not send the report. Try again in a moment.';
      }
    },
    formatDate(value) {
      return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  }
};
</script>
