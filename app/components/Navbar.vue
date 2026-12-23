<template>
  <header class="top-bar">
    <a class="top-identity" href="#home" aria-label="Syahra Zulya, back to the top">
      <img src="/avatar-syahraazly.png" alt="" width="40" height="40" />
      <span>Syahra Zulya</span>
    </a>
    <div class="top-actions">
      <nav class="top-links" aria-label="Profile links">
        <a href="https://www.linkedin.com/in/syahraazly" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="mailto:syahraazly@gmail.com">Email</a>
        <a :href="careerLinks.cv" target="_blank" rel="noopener noreferrer">CV</a>
      </nav>
      <button class="top-theme" type="button" :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="$emit('toggle-theme')">
        <AppIcon :name="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'" size="18" aria-hidden="true" />
      </button>
    </div>
  </header>

  <nav class="dock" aria-label="Sections">
    <a v-for="item in dockItems" :key="item.href" class="dock-item" :href="item.href"
      :aria-current="item.sections.includes(activeSection) ? 'location' : undefined">
      <span class="dock-tile" :class="item.tile" aria-hidden="true">
        <img v-if="item.avatar" src="/avatar-syahraazly.png" alt="" width="44" height="44" />
        <AppIcon :name="item.icon" v-else size="26" />
      </span>
      <span class="dock-label">{{ item.label }}</span>
    </a>
  </nav>
</template>

<script>
import AppIcon from './AppIcon.vue';
import { careerLinks } from '../data/profile';

// A quiet identity bar at the top and an app-style dock at the bottom of the screen.
export default {
  name: 'NavbarView',
  components: { AppIcon },
  props: { isDark: Boolean, activeSection: { type: String, default: 'home' } },
  emits: ['toggle-theme'],
  data: () => ({
    careerLinks,
    dockItems: [
      { label: 'work', href: '#project', icon: 'mdi-folder', tile: 'tile-work', sections: ['project'] },
      { label: 'experience', href: '#experience', icon: 'mdi-briefcase-variant-outline', tile: 'tile-experience', sections: ['experience', 'skills'] },
      { label: 'draw', href: '#drawboard', icon: 'mdi-camera-outline', tile: 'tile-draw', sections: ['drawboard'] },
      { label: 'say hi', href: '#contact', avatar: true, tile: 'tile-avatar', sections: ['contact'] }
    ]
  })
};
</script>

<style scoped>
.top-bar { position: absolute; z-index: 30; top: 0; left: 0; right: 0; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px max(var(--page-gutter), calc((100% - var(--page-width)) / 2)); padding-top: calc(18px + env(safe-area-inset-top, 0px)); }
.top-identity { display: inline-flex; align-items: center; gap: 12px; min-height: 44px; color: var(--text); font-size: .875rem; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
.top-identity img { width: 40px; height: 40px; border: 1px solid var(--border); border-radius: 50%; background: #fff; object-fit: cover; }
.top-actions { display: flex; align-items: center; gap: 8px; }
.top-links { display: flex; align-items: center; gap: 4px; }
.top-links a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 10px; color: var(--muted); font-size: .8125rem; letter-spacing: .12em; text-transform: uppercase; }
.top-links a:hover { color: var(--primary); }
.top-theme { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; color: var(--muted); background: transparent; }
.top-theme:hover { color: var(--primary); background: var(--surface-soft); }
.top-identity:focus-visible, .top-links a:focus-visible, .top-theme:focus-visible, .dock-item:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }

.dock { position: fixed; z-index: 40; left: 50%; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); display: flex; align-items: flex-end; gap: 6px; padding: 8px 10px 6px; border: 1px solid var(--border); border-radius: 20px; background: var(--surface); box-shadow: 0 12px 32px rgb(38 20 31 / .18), 0 2px 6px rgb(38 20 31 / .08); transform: translateX(-50%); }
.dock-item { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 64px; padding: 2px 4px; color: var(--muted); border-radius: 12px; }
.dock-tile { display: grid; place-items: center; width: 48px; height: 48px; overflow: hidden; border-radius: 14px; }
.dock-tile img { width: 100%; height: 100%; object-fit: cover; }
.tile-work { color: #fff; background: linear-gradient(160deg, #f3a9c8, #d9558f); }
.tile-experience { color: #6b2346; background: linear-gradient(160deg, #fbe3ee, #f2c3d7); }
.tile-draw { color: #fff; background: linear-gradient(160deg, #c46a93, #8f2f5c); }
.tile-avatar { border: 1px solid var(--border); background: #fff; }
.dock-label { font-size: .75rem; line-height: 1.2; white-space: nowrap; }
.dock-item[aria-current] { color: var(--text); font-weight: 700; }
.dock-item[aria-current] .dock-label::after { content: ''; display: block; width: 4px; height: 4px; margin: 3px auto 0; border-radius: 50%; background: var(--primary); }
.dock-item:not([aria-current]) .dock-label::after { content: ''; display: block; height: 4px; margin-top: 3px; }
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .dock-tile { transition: transform 200ms var(--motion-ease-out); }
  .dock-item:hover .dock-tile { transform: translateY(-4px) scale(1.06); }
}
@media (max-width: 640px) {
  .top-bar { padding-inline: 16px; }
  .top-links { display: none; }
  .dock { gap: 2px; padding: 8px 6px 6px; }
  .dock-item { min-width: 60px; }
}
</style>
