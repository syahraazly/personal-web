<template>
  <header class="island-wrap" :class="{ 'is-overlay': overlay }">
    <div ref="island" class="island" :class="{ 'is-compact': compact, 'is-open': menuOpen }"
      :style="width ? { width: `${width}px` } : null" @mouseenter="hovering = true" @mouseleave="hovering = false"
      @focusin="hovering = true" @focusout="leave" @keydown.esc="close">
      <div ref="row" class="island-row">
        <NuxtLink class="island-identity" :to="homeTo" aria-label="Syahra Zulya, home">
          <img src="/avatar-syahraazly.svg" alt="" width="30" height="30" />
          <span v-if="!compact">Syahra Zulya</span>
        </NuxtLink>
        <button v-if="compact" class="island-now" type="button" :aria-expanded="String(menuOpen)" aria-controls="island-menu"
          :aria-label="`${currentLabel}, open the menu`" @click="menuOpen = !menuOpen">
          <span v-if="hasCurrent" class="island-dot" aria-hidden="true"></span>{{ currentLabel }}
        </button>
        <nav v-else class="island-links" :aria-label="linksLabel">
          <template v-for="link in links" :key="link.label">
            <NuxtLink v-if="link.to" :to="link.to">{{ link.label }}</NuxtLink>
            <a v-else :href="link.href" :aria-current="link.current ? 'location' : undefined">{{ link.label }}</a>
          </template>
        </nav>
        <a v-if="cta && !compact" class="island-cta" :href="cta.href">{{ cta.label }}</a>
        <button class="island-theme" type="button" :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="$emit('toggle-theme')">
          <AppIcon :name="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'" size="17" />
        </button>
      </div>
      <nav v-if="compact && menuOpen" id="island-menu" class="island-menu" :aria-label="linksLabel" @click="close">
        <template v-for="link in links" :key="link.label">
          <NuxtLink v-if="link.to" :to="link.to">{{ link.label }}</NuxtLink>
          <a v-else :href="link.href" :aria-current="link.current ? 'location' : undefined">{{ link.label }}</a>
        </template>
        <a v-if="cta" class="island-cta" :href="cta.href">{{ cta.label }}</a>
      </nav>
    </div>
  </header>
</template>

<script>
import AppIcon from './AppIcon.vue';

// The navigation shared by every page, shaped like the island around a Mac's notch, the same
// shape as CallIsland and Sela, in the colours of the current theme. At the top of a wide page it shows every link; once the page
// scrolls, and always on a phone, it shrinks to the section in view and opens into a menu.
export default {
  name: 'TopBar',
  components: { AppIcon },
  props: {
    isDark: Boolean,
    overlay: Boolean,
    homeTo: { type: String, default: '/' },
    links: { type: Array, default: () => [] },
    linksLabel: { type: String, default: 'Links' },
    cta: { type: Object, default: null }
  },
  emits: ['toggle-theme'],
  data: () => ({ scrolled: false, narrow: false, hovering: false, menuOpen: false, width: 0 }),
  computed: {
    compact() { return this.narrow || (this.scrolled && !this.hovering); },
    hasCurrent() { return this.links.some(link => link.current); },
    currentLabel() { return this.links.find(link => link.current)?.label || 'Menu'; }
  },
  watch: {
    compact() { this.menuOpen = false; },
    currentLabel() { this.$nextTick(this.measure); },
    menuOpen() { this.$nextTick(this.measure); }
  },
  mounted() {
    this.phone = window.matchMedia('(max-width: 640px)');
    this.narrow = this.phone.matches;
    this.phone.addEventListener('change', this.updateNarrow);
    this.onScroll();
    window.addEventListener('scroll', this.onScroll, { passive: true });
    document.addEventListener('pointerdown', this.outside);
    // The island's width follows its content, so it can animate between the two shapes.
    this.resize = new ResizeObserver(this.measure);
    this.resize.observe(this.$refs.row);
  },
  beforeUnmount() {
    this.phone.removeEventListener('change', this.updateNarrow);
    window.removeEventListener('scroll', this.onScroll);
    document.removeEventListener('pointerdown', this.outside);
    this.resize.disconnect();
  },
  methods: {
    measure() {
      const row = this.$refs.row;
      if (!row) return;
      const style = getComputedStyle(this.$refs.island);
      const width = row.scrollWidth + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + 2;
      this.width = this.menuOpen ? Math.max(width, 200) : width;
    },
    onScroll() { this.scrolled = window.scrollY > 24; },
    updateNarrow(event) { this.narrow = event.matches; },
    leave(event) { if (!this.$refs.island.contains(event.relatedTarget)) this.hovering = false; },
    close() { this.menuOpen = false; },
    outside(event) { if (this.menuOpen && !this.$refs.island.contains(event.target)) this.menuOpen = false; }
  }
};
</script>

<style scoped>
/* The island takes the page's theme: a light card on the light garden, a dark one at night. */
.island-wrap { --island-bg: color-mix(in srgb, var(--surface) 92%, #fff); --island-text: var(--text); --island-muted: var(--muted); --island-accent: var(--primary); --island-hover: var(--surface-soft); --island-line: var(--border); position: relative; z-index: 30; height: calc(76px + env(safe-area-inset-top, 0px)); }
.island-wrap.is-overlay { position: fixed; inset: 0 0 auto; height: 0; }
.island { position: fixed; top: calc(14px + env(safe-area-inset-top, 0px)); left: 50%; z-index: 30; max-width: calc(100% - 32px); padding: 6px; overflow: hidden; border: 1px solid var(--island-line); border-radius: 24px; color: var(--island-text); background: var(--island-bg); box-shadow: 0 8px 24px rgb(60 20 45 / .12); transform: translateX(-50%); transition: width 260ms var(--motion-ease-out), border-radius 260ms var(--motion-ease-out); }
.island.is-open { border-radius: 22px; }
.island-row { display: flex; align-items: center; gap: 2px; width: max-content; }
.island-identity { display: inline-flex; align-items: center; gap: 10px; min-height: 40px; padding-right: 10px; color: var(--island-text); font-size: .875rem; font-weight: 700; white-space: nowrap; border-radius: 20px; }
.island-identity img { width: 30px; height: 30px; margin-left: 4px; border: 1px solid var(--island-line); border-radius: 50%; background: #fff; }
.island-links { display: flex; align-items: center; }
.island-links a, .island-menu a { display: inline-flex; align-items: center; min-height: 40px; padding: 0 12px; color: var(--island-muted); font-size: .8125rem; white-space: nowrap; border-radius: 20px; }
.island-links a:hover, .island-menu a:hover { color: var(--island-text); background: var(--island-hover); }
.island-links a[aria-current], .island-links a.router-link-exact-active, .island-menu a[aria-current] { color: var(--island-text); }
.island-links a[aria-current]::before, .island-menu a[aria-current]::before { content: ''; width: 6px; height: 6px; margin-right: 8px; border-radius: 50%; background: var(--island-accent); }
.island-now { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 12px 0 4px; border: 0; color: var(--island-text); background: transparent; font: inherit; font-size: .8125rem; white-space: nowrap; border-radius: 20px; cursor: pointer; }
.island-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--island-accent); }
.island-cta { display: inline-flex; align-items: center; min-height: 32px; margin: 0 4px; padding: 0 12px; border-radius: 16px; color: var(--background); background: var(--island-accent); font-size: .8125rem; font-weight: 700; white-space: nowrap; }
.island-cta:hover, .island .island-cta:hover { color: var(--background); background: var(--primary-hover); }
.island-menu .island-cta { color: var(--background); background: var(--island-accent); }
.island-theme { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; color: var(--island-muted); background: transparent; }
.island-theme:hover { color: var(--island-text); background: var(--island-hover); }
.island-menu { display: grid; gap: 2px; padding: 6px 0 2px; margin-top: 4px; border-top: 1px solid var(--island-line); }
.island-menu a { justify-content: flex-start; min-height: 44px; }
.island-menu .island-cta { justify-content: center; min-height: 40px; margin: 6px 4px 2px; border-radius: 18px; }
.island a:focus-visible, .island button:focus-visible { outline: 2px solid var(--island-accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .island { transition: none; } }
@media (max-width: 640px) { .island-wrap:not(.is-overlay) { height: calc(68px + env(safe-area-inset-top, 0px)); } .island { top: calc(10px + env(safe-area-inset-top, 0px)); } }
</style>

<style>
/* Outside the scoped block, like PageHeader's theme rules: at night the island casts a deeper shadow. */
:root[data-theme="dark"] .island { box-shadow: 0 8px 24px rgb(0 0 0 / .35); }
</style>
