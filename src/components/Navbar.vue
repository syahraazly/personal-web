<template>
  <header class="site-header">
    <a class="brand" href="#home" aria-label="Syahra's garden" @click="closeMenu">syahra.</a>
    <nav id="primary-navigation" aria-label="Main navigation" :class="{ active: isMenuActive }">
      <a v-for="item in menuItems" :key="item.section" :href="item.href"
        :aria-current="activeSection === item.section ? 'page' : undefined"
        @click="closeMenu">{{ item.label }}</a>
    </nav>
    <div class="header-actions">
      <button class="theme-toggle" type="button"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="$emit('toggle-theme')">
        <v-icon size="18" aria-hidden="true">{{ isDark ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
      </button>
      <button ref="menuToggle" class="menu-toggle" type="button" :aria-expanded="isMenuActive"
        aria-controls="primary-navigation" @click="isMenuActive = !isMenuActive">
        {{ isMenuActive ? 'Close' : 'Menu' }}
      </button>
    </div>
  </header>
</template>

<script>
export default {
  name: 'NavbarView',
  props: { isDark: Boolean, activeSection: { type: String, default: 'home' } },
  emits: ['toggle-theme'],
  data() {
    return {
      isMenuActive: false,
      menuItems: [
        { label: 'garden', href: '#home', section: 'home' },
        { label: 'projects', href: '#project', section: 'project' },
        { label: 'about', href: '#experience', section: 'experience' },
        { label: 'contact', href: '#contact', section: 'contact' }
      ]
    };
  },
  mounted() { document.addEventListener('keydown', this.handleEscape); },
  beforeUnmount() { document.removeEventListener('keydown', this.handleEscape); },
  methods: {
    closeMenu() { this.isMenuActive = false; },
    handleEscape(event) {
      if (event.key === 'Escape' && this.isMenuActive) {
        this.closeMenu();
        this.$refs.menuToggle.focus();
      }
    }
  }
};
</script>
