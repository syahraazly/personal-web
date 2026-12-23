<template>
  <div class="site-shell drawboard-page">
    <PageHeader :links="[{ label: 'Drawboard', to: '/drawboard' }, { label: 'Portfolio', to: '/#drawboard' }]" />
    <main class="section drawboard-main">
      <h1>Doodles about me</h1>
      <p class="detail-purpose">Drawings and photo booth prints from visitors to this site, newest first. If a drawing is unkind or inappropriate, report it and it will be taken down.</p>

      <p v-if="!ready" class="board-status">The gallery is not connected yet.</p>
      <p v-else-if="error" class="board-status" role="alert">{{ error }}</p>
      <div v-else-if="loaded && !items.length" class="gallery-empty">
        <p>Nothing on the line yet. Be the first.</p>
        <NuxtLink to="/drawboard" class="key is-primary">Draw something</NuxtLink>
      </div>

      <div v-if="items.length" class="text-switch gallery-filter" role="radiogroup" aria-label="Show">
        <template v-for="(option, index) in filters" :key="option.id">
          <span v-if="index" class="text-switch-sep" aria-hidden="true">/</span>
          <button type="button" role="radio" :aria-checked="filter === option.id" @click="filter = option.id">{{ option.label }}</button>
        </template>
      </div>
      <div v-if="items.length" class="gallery-lines">
        <PhotoLine v-for="(line, index) in lines" :key="filter + index" :items="line" reportable :reported="reported" @report="report" />
        <p v-if="!lines.length" class="board-status">Nothing here yet.</p>
      </div>

      <!-- Scrolling near the end loads the next lines; the button is there for anyone who
           gets here without scrolling (keyboard, very tall screens). -->
      <div ref="more" class="gallery-more">
        <button v-if="hasMore" type="button" class="key" :disabled="loading" @click="load">{{ loading ? 'Loading…' : 'Load more' }}</button>
        <p v-else-if="items.length > PAGE_SIZE" class="board-status">That’s everything on the line.</p>
      </div>
      <p class="board-status" role="status">{{ status }}</p>
    </main>
    <footer class="site-footer"><NuxtLink to="/drawboard">Back to the drawboard</NuxtLink><span>Syahra Zulya Shania Maghfiroh</span></footer>
  </div>
</template>

<script>
import { useAsyncData, useSeoMeta } from '#imports';
import { createLineFeed, drawboardReady, reportDrawing } from '~/data/drawboard';
import PhotoLine from '~/components/booth/PhotoLine.vue';
import PageHeader from '~/components/PageHeader.vue';

const PAGE_SIZE = 18;
const PER_LINE = 6;
const REPORTED_KEY = 'syahraazly-drawboard-reported';


export default {
  name: 'DrawboardGallery',
  components: { PageHeader, PhotoLine },
  // The first page is fetched on the server for every request, so the line is in the HTML.
  // The browser then re-reads it with its own feed (picking up anything posted since) and
  // keeps loading as the visitor scrolls.
  async setup() {
    useSeoMeta({
      title: 'Drawboard gallery | Syahra Zulya',
      description: 'Drawings and photo booth prints left by visitors to Syahra Zulya’s portfolio.'
    });
    const { data, error } = await useAsyncData('gallery-first-page', () => (drawboardReady
      ? createLineFeed(PAGE_SIZE).next(PAGE_SIZE)
      : Promise.resolve([])));
    return { firstPage: data.value || [], firstPageFailed: !!error.value, PAGE_SIZE };
  },
  data() {
    return {
      ready: drawboardReady, items: this.firstPage, reported: [], loaded: true, loading: false,
      hasMore: this.firstPage.length === PAGE_SIZE,
      error: this.firstPageFailed ? 'Could not load the gallery right now.' : '', status: '',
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
    // Drawings this visitor reported stay hidden for them.
    try { this.reported = JSON.parse(localStorage.getItem(REPORTED_KEY)) || []; } catch (error) { /* storage blocked */ }
    if (this.reported.length) this.items = this.items.filter(this.visible);
    if (!this.ready) return;
    this.feed = createLineFeed(PAGE_SIZE);
    this.refresh();
    this.observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && this.hasMore) this.load();
    }, { rootMargin: '600px 0px' });
    this.observer.observe(this.$refs.more);
  },
  beforeUnmount() { this.observer?.disconnect(); },
  methods: {
    visible(item) { return item.kind !== 'drawing' || !this.reported.includes(item.id); },
    // Replace the server's first page with a fresh read from the browser's own feed.
    async refresh() {
      this.loading = true;
      try {
        const fresh = await this.feed.next(Math.max(this.items.length, PAGE_SIZE));
        this.items = fresh.filter(this.visible);
        this.hasMore = !this.feed.done;
        this.error = '';
      } catch (error) {
        if (!this.items.length) this.error = 'Could not load the gallery right now.';
      } finally {
        this.loading = false;
        this.$nextTick(this.keepFilling);
      }
    },
    // The observer only fires when the end marker crosses into view, so after each load,
    // keep going while the marker is still near the screen (short pages, tall windows).
    keepFilling() {
      const more = this.$refs.more;
      if (this.hasMore && more && more.getBoundingClientRect().top < innerHeight + 600) this.load();
    },
    async load() {
      if (this.loading || !this.feed) return;
      this.loading = true;
      try {
        const incoming = await this.feed.next(PAGE_SIZE);
        this.items = [...this.items, ...incoming.filter(this.visible)];
        this.hasMore = !this.feed.done;
      } catch (error) {
        this.status = 'Could not load more right now.';
      } finally {
        this.loading = false;
        this.loaded = true;
        this.$nextTick(this.keepFilling);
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
.gallery-filter { margin-top: 24px; }
.gallery-more { display: flex; min-height: 44px; margin-top: 24px; }
.gallery-lines { display: flex; flex-direction: column; gap: 28px; margin-top: 20px; }
</style>
