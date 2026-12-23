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
      <p class="detail-purpose">Drawings and photo booth prints from visitors to this site. Booth prints hang here once I approve them. If a drawing is unkind or inappropriate, report it and it will be taken down.</p>

      <p v-if="!ready" class="board-status">The gallery is not connected yet.</p>
      <p v-else-if="error" class="board-status" role="alert">{{ error }}</p>
      <div v-else-if="loaded && !items.length" class="gallery-empty">
        <p>Nothing on the line yet. Be the first.</p>
        <router-link to="/drawboard" class="resource-link">Draw something →</router-link>
      </div>

      <div v-if="items.length" class="tool-group gallery-filter" role="radiogroup" aria-label="Show">
        <button v-for="option in filters" :key="option.id" type="button" class="tool-chip" role="radio"
          :aria-checked="filter === option.id" @click="filter = option.id">{{ option.label }}</button>
      </div>
      <div v-if="items.length" class="gallery-lines">
        <PhotoLine v-for="(line, index) in lines" :key="filter + index" :items="line" reportable :reported="reported" @report="report" />
        <p v-if="!lines.length" class="board-status">Nothing here yet.</p>
      </div>

      <button v-if="hasMore" type="button" class="garden-hint gallery-more" :disabled="loading" @click="load">
        {{ loading ? 'Loading…' : 'Load more' }}
      </button>
      <p class="board-status" role="status">{{ status }}</p>
    </main>
    <footer class="site-footer"><router-link to="/drawboard">← Back to the drawboard</router-link><span>Syahra Zulya Shania Maghfiroh</span></footer>
  </div>
</template>

<script>
import { drawboardReady, listBoothPrints, listDrawings, reportDrawing } from '../data/drawboard';
import PhotoLine from '../components/booth/PhotoLine.vue';

const PAGE_SIZE = 18;
const PER_LINE = 6;
const REPORTED_KEY = 'syahraazly-drawboard-reported';

export default {
  name: 'DrawboardGallery',
  components: { PhotoLine },
  data() {
    let reported = [];
    try { reported = JSON.parse(localStorage.getItem(REPORTED_KEY)) || []; } catch (error) { /* storage blocked */ }
    return {
      ready: drawboardReady, items: [], reported, loaded: false, loading: false,
      hasMore: false, error: '', status: '', offsets: { drawing: 0, booth: 0 },
      filter: 'all',
      filters: [{ id: 'all', label: 'All' }, { id: 'booth', label: 'Photo booth' }, { id: 'drawing', label: 'Drawings' }]
    };
  },
  computed: {
    lines() {
      const shown = this.filter === 'all' ? this.items : this.items.filter(item => item.kind === this.filter);
      const lines = [];
      for (let i = 0; i < shown.length; i += PER_LINE) lines.push(shown.slice(i, i + PER_LINE));
      return lines;
    }
  },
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
        // Drawings and booth prints page separately, then merge newest first.
        const [drawings, prints] = await Promise.all([
          listDrawings(this.offsets.drawing, PAGE_SIZE),
          listBoothPrints(this.offsets.booth, PAGE_SIZE)
        ]);
        this.offsets = { drawing: this.offsets.drawing + drawings.length, booth: this.offsets.booth + prints.length };
        const incoming = [
          ...drawings.filter(item => !this.reported.includes(item.id)).map(item => ({ ...item, kind: 'drawing' })),
          ...prints.map(item => ({ ...item, kind: 'booth' }))
        ];
        this.items = [...this.items, ...incoming].sort((a, b) => b.created_at.localeCompare(a.created_at));
        this.hasMore = drawings.length === PAGE_SIZE || prints.length === PAGE_SIZE;
      } catch (error) {
        this.error = 'Could not load the gallery right now.';
      } finally {
        this.loading = false;
        this.loaded = true;
      }
    },
    async report(item) {
      this.reported = [...this.reported, item.id];
      try { localStorage.setItem(REPORTED_KEY, JSON.stringify(this.reported)); } catch (error) { /* storage blocked */ }
      try {
        await reportDrawing(item.id);
        this.status = 'Thanks, the drawing was reported.';
      } catch (error) {
        this.reported = this.reported.filter(id => id !== item.id);
        this.status = 'Could not send the report. Try again in a moment.';
      }
    }
  }
};
</script>

<style scoped>
.gallery-filter { margin-top: 32px; }
.gallery-lines { display: flex; flex-direction: column; gap: 28px; margin-top: 20px; }
</style>
