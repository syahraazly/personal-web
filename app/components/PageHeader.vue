<template>
  <div class="page-top">
    <div class="page-banner" aria-hidden="true" style="--banner: url(/lily-ascii-terang-1280.jpg)"></div>
    <TopBar :is-dark="isDark" :links="links" links-label="Page links" keep-links-on-phone @toggle-theme="toggleTheme" />
  </div>
</template>

<script>
import TopBar from './TopBar.vue';
import { isDarkTheme, setDarkTheme } from '../data/theme';

// Header for the inner pages: the shared top bar over a strip of the ASCII lily artwork
// that fades into the page, so every page carries the same garden motif.
export default {
  name: 'PageHeader',
  components: { TopBar },
  props: { links: { type: Array, default: () => [] } },
  data: () => ({ isDark: true }),
  mounted() { this.isDark = isDarkTheme(); },
  methods: {
    toggleTheme() {
      this.isDark = !this.isDark;
      setDarkTheme(this.isDark);
    }
  }
};
</script>

<style scoped>
.page-top { position: relative; }
.page-banner { position: absolute; inset: 0 0 auto; height: 200px; background: var(--banner) center 78% / cover no-repeat; opacity: .5; pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgb(0 0 0 / .5) 55%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, rgb(0 0 0 / .5) 55%, transparent 100%); }
@media (max-width: 640px) { .page-banner { height: 150px; } }
</style>

<style>
/* Theme variants live outside the scoped block: in scoped CSS, :global(:root[...]) .x compiles
   to the bare :root selector and would style the whole page. */
:root[data-theme="light"] .page-banner { opacity: .85; }
/* Dark theme: invert the light artwork and turn the hue back, so the lilies stay pink on a
   night-purple ground like the garden on the home page instead of a washed-out pink strip. */
:root[data-theme="dark"] .page-banner { opacity: .7; filter: invert(1) hue-rotate(180deg) saturate(1.2); }
</style>
