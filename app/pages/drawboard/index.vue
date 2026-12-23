<template>
  <div class="site-shell drawboard-page">
    <PageHeader :links="[{ label: 'Gallery', to: '/drawboard/gallery' }, { label: 'Portfolio', to: '/#drawboard' }]" />
    <main class="section drawboard-main">
      <h1>Draw something about me</h1>
      <p class="detail-purpose">Take a strip in the retromatics booth or draw on the board. Drawings go on the line in the gallery right away; booth frames you hang wait until I’ve seen them.</p>

      <div class="mode-switch" role="radiogroup" aria-label="Booth or drawing board">
        <template v-for="(item, index) in modes" :key="item.id">
          <span v-if="index" class="mode-sep" aria-hidden="true">/</span>
          <button type="button" class="mode-tab" role="radio" :aria-checked="mode === item.id" @click="mode = item.id">{{ item.label }}</button>
        </template>
      </div>

      <PhotoBooth v-if="mode === 'booth'" />

      <div v-show="mode === 'draw'">
      <div ref="desk" class="board-desk">
        <div class="board-toolbar" role="toolbar" aria-label="Drawing tools">
          <div class="tool-group" role="radiogroup" aria-label="Paper">
            <button v-for="(item, index) in papers" :key="item.label" type="button" class="tool-chip"
              role="radio" :aria-checked="paper === index" @click="setPaper(index)">{{ item.label }}</button>
          </div>
          <div class="tool-group" role="radiogroup" aria-label="Pen">
            <button v-for="(item, index) in pens" :key="item.label" type="button" class="tool-icon-button"
              role="radio" :aria-checked="pen === index" :aria-label="item.label" :title="item.label" @click="pen = index">
              <AppIcon :name="item.icon" size="18" aria-hidden="true" />
            </button>
          </div>
          <label class="size-control">Size
            <input v-model.number="size" type="range" min="1" max="60" />
            <output>{{ size }}</output>
          </label>
          <div class="tool-group swatches" role="radiogroup" aria-label="Ink colour">
            <button v-for="ink in inks" :key="ink.value" type="button" class="swatch" role="radio"
              :aria-checked="color === ink.value" :aria-label="ink.label" :title="ink.label"
              :style="{ '--swatch': ink.value }" @click="pickColor(ink.value)"></button>
          </div>
          <div class="tool-group">
            <button type="button" class="tool-icon-button" aria-label="Undo" title="Undo" :disabled="!pastCount" @click="undo">
              <AppIcon name="mdi-undo" size="18" aria-hidden="true" />
            </button>
            <button type="button" class="tool-icon-button" aria-label="Redo" title="Redo" :disabled="!futureCount" @click="redo">
              <AppIcon name="mdi-redo" size="18" aria-hidden="true" />
            </button>
            <button type="button" class="tool-icon-button" aria-label="Clear" title="Clear" :disabled="!strokeCount" @click="clear">
              <AppIcon name="mdi-delete-outline" size="18" aria-hidden="true" />
            </button>
            <button type="button" class="tool-icon-button" aria-label="Download PNG" title="Download PNG" :disabled="!strokeCount" @click="download">
              <AppIcon name="mdi-download" size="18" aria-hidden="true" />
            </button>
            <button v-if="canFullscreen" type="button" class="tool-icon-button" :aria-label="fullscreen ? 'Exit fullscreen' : 'Fullscreen'"
              :title="fullscreen ? 'Exit fullscreen' : 'Fullscreen'" @click="toggleFullscreen">
              <AppIcon :name="fullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'" size="18" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div class="board-sheet">
          <canvas ref="paper" class="board-paper" :width="board.width" :height="board.height" aria-hidden="true"></canvas>
          <canvas ref="ink" class="board-ink" :width="board.width" :height="board.height" data-native-cursor
            role="img" aria-label="Drawing surface. Draw with a mouse, pen or finger."
            @pointerdown="startStroke" @pointermove="extendStroke" @pointerup="endStroke" @pointercancel="endStroke"></canvas>
        </div>
      </div>

      <form class="board-publish" @submit.prevent="publish">
        <label class="board-sign">
          <input v-model="artist" maxlength="28" autocomplete="off" placeholder="Your name (optional)" />
          <span>signed</span>
        </label>
        <button type="submit" class="key is-primary board-submit" :disabled="!canPost">{{ posting ? 'Posting…' : 'Post drawing' }}</button>
        <p class="board-status" role="status">
          {{ status }}
          <NuxtLink v-if="posted" to="/drawboard/gallery">Open the gallery</NuxtLink>
        </p>
      </form>
      </div>
    </main>
    <footer class="site-footer"><NuxtLink to="/">Back to the portfolio</NuxtLink><span>Syahra Zulya Shania Maghfiroh</span></footer>
  </div>
</template>

<script>
import AppIcon from '~/components/AppIcon.vue';
import { BOARD, INKS, MAX_POINTS, PAPERS, PENS, drawboardReady, paintPaper, paintStroke, postDrawing } from '~/data/drawboard';
import PhotoBooth from '~/components/booth/PhotoBooth.vue';
import PageHeader from '~/components/PageHeader.vue';
import { useSeoMeta } from '#imports';

const COOLDOWN_KEY = 'syahraazly-drawboard-posted';
const COOLDOWN_MS = 30000;

export default {
  name: 'DrawboardView',
  components: { AppIcon, PageHeader, PhotoBooth },
  // Camera and canvas only exist in the browser, so this route is client-rendered (see routeRules).
  setup() {
    useSeoMeta({
      title: 'Drawboard | Syahra Zulya',
      description: 'Step into the retromatics photo booth or leave a drawing for Syahra.'
    });
  },
  data() {
    return {
      board: BOARD, papers: PAPERS, pens: PENS, inks: INKS,
      // The hero links open a mode directly with ?mode=booth or ?mode=draw.
      mode: this.$route.query.mode === 'draw' ? 'draw' : 'booth',
      modes: [{ id: 'booth', label: 'Photo booth' }, { id: 'draw', label: 'Drawing board' }],
      paper: 0, pen: 0, size: 6, color: INKS[0].value, artist: '',
      strokeCount: 0, pastCount: 0, futureCount: 0,
      posting: false, posted: false, fullscreen: false,
      status: drawboardReady ? '' : 'Posting is not connected yet, but you can still draw and download.'
    };
  },
  watch: {
    // Keep the address in step with the chosen mode so it can be shared or reloaded.
    mode(value) {
      if (this.$route.query.mode !== value) this.$router.replace({ query: { ...this.$route.query, mode: value } });
    }
  },
  computed: {
    canPost() { return drawboardReady && this.strokeCount > 0 && !this.posting; },
    canFullscreen() { return typeof document !== 'undefined' && !!document.documentElement.requestFullscreen; }
  },
  created() {
    // Drawing state lives outside Vue's reactivity; only the counts drive the template.
    this.strokes = [];
    this.past = [];
    this.future = [];
    this.current = null;
  },
  mounted() {
    this.committed = document.createElement('canvas');
    this.committed.width = BOARD.width;
    this.committed.height = BOARD.height;
    this.inkCtx = this.$refs.ink.getContext('2d');
    paintPaper(this.$refs.paper.getContext('2d'), this.paper);
    document.addEventListener('keydown', this.onKey);
    document.addEventListener('fullscreenchange', this.onFullscreen);
  },
  beforeUnmount() {
    document.removeEventListener('keydown', this.onKey);
    document.removeEventListener('fullscreenchange', this.onFullscreen);
  },
  methods: {
    setPaper(index) {
      this.paper = index;
      paintPaper(this.$refs.paper.getContext('2d'), index);
    },
    pickColor(value) {
      this.color = value;
      if (PENS[this.pen].erase) this.pen = 0;
    },
    point(event) {
      const rect = this.$refs.ink.getBoundingClientRect();
      return [
        Math.round((event.clientX - rect.left) / rect.width * BOARD.width),
        Math.round((event.clientY - rect.top) / rect.height * BOARD.height)
      ];
    },
    startStroke(event) {
      if (event.button !== 0 || this.current) return;
      event.preventDefault();
      this.$refs.ink.setPointerCapture(event.pointerId);
      this.current = { p: this.pen, c: this.color, s: this.size, d: this.point(event) };
      this.redrawLive();
    },
    extendStroke(event) {
      if (!this.current) return;
      const events = event.getCoalescedEvents ? event.getCoalescedEvents() : [event];
      const d = this.current.d;
      (events.length ? events : [event]).forEach(sample => {
        const [x, y] = this.point(sample);
        if (Math.hypot(x - d[d.length - 2], y - d[d.length - 1]) >= 1.5) d.push(x, y);
      });
      this.redrawLive();
    },
    endStroke() {
      if (!this.current) return;
      const stroke = this.current;
      this.current = null;
      const used = this.strokes.reduce((total, item) => total + item.d.length, 0);
      if (used + stroke.d.length > MAX_POINTS || this.strokes.length >= 2000) {
        this.status = 'The sheet is full. Post it or undo a few strokes first.';
        this.redrawLive();
        return;
      }
      this.remember();
      this.strokes = [...this.strokes, stroke];
      paintStroke(this.committed.getContext('2d'), stroke);
      this.redrawLive();
      this.sync();
    },
    redrawLive() {
      const ctx = this.inkCtx;
      ctx.clearRect(0, 0, BOARD.width, BOARD.height);
      ctx.drawImage(this.committed, 0, 0);
      if (this.current) paintStroke(ctx, this.current);
    },
    rebuild() {
      const ctx = this.committed.getContext('2d');
      ctx.clearRect(0, 0, BOARD.width, BOARD.height);
      this.strokes.forEach(stroke => paintStroke(ctx, stroke));
      this.redrawLive();
      this.sync();
    },
    remember() {
      this.past.push(this.strokes);
      this.future = [];
      this.posted = false;
    },
    undo() {
      if (!this.past.length) return;
      this.future.push(this.strokes);
      this.strokes = this.past.pop();
      this.rebuild();
    },
    redo() {
      if (!this.future.length) return;
      this.past.push(this.strokes);
      this.strokes = this.future.pop();
      this.rebuild();
    },
    clear() {
      if (!this.strokes.length) return;
      this.remember();
      this.strokes = [];
      this.rebuild();
    },
    sync() {
      this.strokeCount = this.strokes.length;
      this.pastCount = this.past.length;
      this.futureCount = this.future.length;
    },
    onKey(event) {
      if (this.mode !== 'draw') return;
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return;
      if (event.target.matches('input, textarea')) return;
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
    },
    download() {
      const canvas = document.createElement('canvas');
      canvas.width = BOARD.width;
      canvas.height = BOARD.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(this.$refs.paper, 0, 0);
      ctx.drawImage(this.committed, 0, 0);
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'drawing-for-syahra.png';
      link.click();
    },
    toggleFullscreen() {
      if (document.fullscreenElement) document.exitFullscreen();
      else this.$refs.desk.requestFullscreen().catch(() => {});
    },
    onFullscreen() { this.fullscreen = document.fullscreenElement === this.$refs.desk; },
    async publish() {
      if (!this.canPost) return;
      let last = 0;
      try { last = Number(localStorage.getItem(COOLDOWN_KEY)) || 0; } catch (error) { /* storage blocked */ }
      const wait = Math.ceil((last + COOLDOWN_MS - Date.now()) / 1000);
      if (wait > 0) {
        this.status = `You just posted one. Give it ${wait}s before the next.`;
        return;
      }
      this.posting = true;
      this.status = '';
      try {
        await postDrawing({ name: this.artist.trim() || null, paper: this.paper, strokes: this.strokes });
        try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch (error) { /* storage blocked */ }
        this.strokes = [];
        this.past = [];
        this.future = [];
        this.rebuild();
        this.posted = true;
        this.status = 'Posted, thank you!';
      } catch (error) {
        this.status = error.message || 'Could not post right now. Try again in a moment.';
      } finally {
        this.posting = false;
      }
    }
  }
};
</script>

<style scoped>
/* Two words, not two cards: the asterisk marks the active one, like a typed menu. */
.mode-switch { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin-top: 28px; font-size: clamp(1.05rem, 2.4vw, 1.3rem); }
.mode-tab { min-height: 44px; padding: 0 2px; border: 0; color: var(--muted); background: transparent; font: inherit; }
.mode-tab::before { content: '* '; color: transparent; }
.mode-tab:first-of-type { margin-left: -2ch; }
.mode-tab[aria-checked="true"] { color: var(--text); font-weight: 700; }
.mode-tab[aria-checked="true"]::before { color: var(--primary); }
@media (max-width: 640px) { .mode-tab:first-of-type { margin-left: 0; } }
.mode-tab:hover { color: var(--primary); }
.mode-tab:focus-visible { outline: 2px solid var(--primary); outline-offset: 4px; border-radius: 3px; }
.mode-sep { color: var(--border); }

/* Free drawing: a flat strip of tools above the paper instead of a boxed panel. */
.board-toolbar { padding: 0 0 10px; border: 0; border-bottom: 1px dashed var(--border); border-radius: 0; background: transparent; }
.board-toolbar :deep(.swatch) { border-radius: 3px; }
.board-toolbar :deep(.tool-chip), .board-toolbar :deep(.tool-icon-button) { border-radius: 3px; }
.board-sheet { border-radius: 2px; }

/* Signing the drawing, the same gesture as the back of a booth print. */
.board-sign { display: flex; flex-direction: column; gap: 2px; width: min(280px, 100%); }
.board-sign input { min-height: 44px; padding: 0 2px; border: 0; border-bottom: 1.5px solid var(--control-border); color: var(--text); background: transparent; font-size: 1rem; }
.board-sign input::placeholder { color: var(--muted); }
.board-sign input:focus-visible { outline: 2px solid var(--primary); outline-offset: 4px; }
.board-sign span { color: var(--muted); font-size: .75rem; }
</style>
