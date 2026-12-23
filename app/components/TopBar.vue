<template>
  <header class="top-bar" :class="{ 'is-overlay': overlay, 'is-scrolled': overlay && scrolled, 'has-phone-links': keepLinksOnPhone }">
    <NuxtLink class="top-identity" :to="homeTo" aria-label="Syahra Zulya, home">
      <img src="/avatar-syahraazly.png" alt="" width="40" height="40" />
      <span>Syahra Zulya</span>
    </NuxtLink>
    <div class="top-actions">
      <nav class="top-links" :class="{ 'keep-on-phone': keepLinksOnPhone }" :aria-label="linksLabel">
        <template v-for="link in links" :key="link.label">
          <NuxtLink v-if="link.to" :to="link.to">{{ link.label }}</NuxtLink>
          <a v-else :href="link.href" :aria-current="link.current ? 'location' : undefined"
            v-bind="link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {}">{{ link.label }}</a>
        </template>
      </nav>
      <button class="top-theme" type="button" :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="$emit('toggle-theme')">
        <AppIcon :name="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'" size="18" />
      </button>
    </div>
  </header>
</template>

<script>
import AppIcon from './AppIcon.vue';

// The identity bar shared by every page: portrait and name, a few links, the theme toggle.
// On the home page it stays fixed over the garden (overlay) and gains a blurred backdrop once
// the page scrolls; elsewhere it sits in the flow.
export default {
  name: 'TopBar',
  components: { AppIcon },
  props: {
    isDark: Boolean,
    overlay: Boolean,
    scrolled: Boolean,
    homeTo: { type: String, default: '/' },
    links: { type: Array, default: () => [] },
    linksLabel: { type: String, default: 'Links' },
    keepLinksOnPhone: Boolean
  },
  emits: ['toggle-theme']
};
</script>

<style scoped>
.top-bar { position: relative; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px max(var(--page-gutter), calc((100% - var(--page-width)) / 2)); padding-top: calc(18px + env(safe-area-inset-top, 0px)); }
.top-bar.is-overlay { position: fixed; top: 0; left: 0; right: 0; border-bottom: 1px solid transparent; transition: background-color 200ms ease, border-color 200ms ease, padding 200ms ease; }
.top-bar.is-scrolled { padding-block: 8px; padding-top: calc(8px + env(safe-area-inset-top, 0px)); border-bottom-color: var(--border); background: color-mix(in srgb, var(--background) 80%, transparent); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.top-identity { display: inline-flex; align-items: center; gap: 12px; min-height: 44px; color: var(--text); font-size: .875rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
.top-identity img { width: 40px; height: 40px; border: 1px solid var(--border); border-radius: 50%; background: #fff; object-fit: cover; }
.top-actions { display: flex; align-items: center; gap: 8px; }
.top-links { display: flex; align-items: center; gap: 4px; }
.top-links a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 10px; color: var(--muted); font-size: .8125rem; letter-spacing: .12em; text-transform: uppercase; }
.top-links a:hover, .top-links a.router-link-exact-active { color: var(--primary); }
.top-links a[aria-current] { color: var(--text); font-weight: 700; }
.top-theme { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; color: var(--muted); background: transparent; }
.top-theme:hover { color: var(--primary); background: var(--surface-soft); }
.top-identity:focus-visible, .top-links a:focus-visible, .top-theme:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
@media (max-width: 640px) {
  .top-bar { padding-inline: 16px; gap: 8px; }
  .top-links:not(.keep-on-phone) { display: none; }
  .top-links a { padding: 0 6px; font-size: .75rem; letter-spacing: .08em; }
  .top-identity { gap: 10px; font-size: .8125rem; letter-spacing: .12em; }
}
@media (max-width: 640px) {
  .has-phone-links .top-identity span { display: none; }
  .has-phone-links .top-links a { padding: 0 5px; letter-spacing: .04em; }
}
@media (max-width: 400px) {
  .top-identity span { display: none; }
  .has-phone-links .top-links a { font-size: .6875rem; }
}
</style>
