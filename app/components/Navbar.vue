<template>
  <TopBar overlay home-to="/#home" :is-dark="isDark" :links="profileLinks" links-label="Profile links" @toggle-theme="$emit('toggle-theme')" />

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
import TopBar from './TopBar.vue';
import { careerLinks } from '../data/profile';

// The home page's navigation: the shared top bar floating over the garden, and an
// app-style dock fixed to the bottom of the screen.
export default {
  name: 'NavbarView',
  components: { AppIcon, TopBar },
  props: { isDark: Boolean, activeSection: { type: String, default: 'home' } },
  emits: ['toggle-theme'],
  data: () => ({
    profileLinks: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/syahraazly' },
      { label: 'Email', href: 'mailto:syahraazly@gmail.com' },
      { label: 'CV', href: careerLinks.cv }
    ],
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
.dock-item:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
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
  .dock { gap: 2px; padding: 8px 6px 6px; }
  .dock-item { min-width: 60px; }
}
</style>
