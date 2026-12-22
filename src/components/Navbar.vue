<template>
  <header class="site-header">
    <a class="brand" href="#home" aria-label="Syahra Zulya, home" @click="closeMenu">Syahra Zulya<span> / Product &amp; Project</span></a>
    <nav ref="navigation" id="primary-navigation" aria-label="Main navigation"
      :class="{ active: isMenuActive }" :inert="isMobile && !isMenuActive">
      <a v-for="item in menuItems" :key="item.section" :href="item.href"
        :aria-current="activeSection === item.section ? 'location' : undefined"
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
      isMobile: false,
      mobileQuery: null,
      menuItems: [
        { label: 'Home', href: '#home', section: 'home' },
        { label: 'Selected work', href: '#project', section: 'project' },
        { label: 'Experience', href: '#experience', section: 'experience' },
        { label: 'Draw', href: '#drawboard', section: 'drawboard' },
        { label: 'Contact', href: '#contact', section: 'contact' }
      ]
    };
  },
  mounted() {
    this.mobileQuery = window.matchMedia('(max-width: 760px)');
    this.handleViewport(this.mobileQuery);
    this.mobileQuery.addEventListener('change', this.handleViewport);
    document.addEventListener('keydown', this.handleEscape);
  },
  beforeUnmount() {
    this.mobileQuery.removeEventListener('change', this.handleViewport);
    document.removeEventListener('keydown', this.handleEscape);
  },
  methods: {
    closeMenu() {
      if (this.isMenuActive && this.$refs.navigation.contains(document.activeElement)) {
        this.$refs.menuToggle.focus({ preventScroll: true });
      }
      this.isMenuActive = false;
    },
    handleViewport(event) {
      this.isMobile = event.matches;
      if (!this.isMobile) this.isMenuActive = false;
      else if (this.$refs.navigation.contains(document.activeElement)) {
        this.$refs.menuToggle.focus({ preventScroll: true });
      }
    },
    handleEscape(event) {
      if (event.key === 'Escape' && this.isMenuActive) {
        this.closeMenu();
        this.$refs.menuToggle.focus();
      }
    }
  }
};
</script>
