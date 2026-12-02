<template>
  <div class="site-shell" :class="{ 'content-open': activeSection !== 'home' }">
    <a class="skip-link" href="#main-content" @click.prevent="focusMain">Skip to content</a>
    <LilyGarden :is-dark="isDark" :paused="isPaused" :active="activeSection === 'home'" />
    <Navbar :is-dark="isDark" :active-section="activeSection" @toggle-theme="toggleTheme" />
    <main id="main-content" ref="main" tabindex="-1">
      <Home v-if="activeSection === 'home'" />
      <Project v-else-if="activeSection === 'project'" />
      <Experience v-else-if="activeSection === 'experience'" />
      <Contact v-else />
    </main>
    <footer v-if="activeSection === 'home'" class="garden-footer">
      <span class="garden-hint">a little room to bloom.</span>
    </footer>
    <footer v-else class="site-footer">
      <a href="#home">back to the garden</a>
      <span>Syahra Zulya Shania Maghfiroh</span>
    </footer>
  </div>
</template>

<script>
import Navbar from '../components/Navbar.vue';
import LilyGarden from '../components/LilyGarden.vue';
import Home from '../components/Home.vue';
import Experience from '../components/Experience.vue';
import Project from '../components/Project.vue';
import Contact from '../components/Contact.vue';

export default {
  name: 'PortfolioView',
  components: { Navbar, LilyGarden, Home, Experience, Project, Contact },
  data() {
    return { isDark: true, isPaused: false, activeSection: 'home', motionPreference: null };
  },
  created() {
    const savedTheme = localStorage.getItem('syahraazly-theme');
    this.isDark = savedTheme ? savedTheme === 'dark' : true;
    this.motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.isPaused = this.motionPreference.matches;
    this.activeSection = this.sectionFromHash();
    this.applyTheme();
  },
  mounted() {
    window.addEventListener('hashchange', this.changeSection);
    this.motionPreference.addEventListener('change', this.handleMotionPreference);
  },
  beforeUnmount() {
    window.removeEventListener('hashchange', this.changeSection);
    this.motionPreference.removeEventListener('change', this.handleMotionPreference);
  },
  methods: {
    sectionFromHash() {
      const sections = { home: 'home', garden: 'home', project: 'project', projects: 'project', experience: 'experience', about: 'experience', contact: 'contact' };
      return sections[window.location.hash.slice(1)] || 'home';
    },
    changeSection() {
      this.activeSection = this.sectionFromHash();
      const titles = { home: 'Product & Project Management', project: 'Product & Project Work', experience: 'About', contact: 'Contact' };
      document.title = `Syahra Zulya | ${titles[this.activeSection]}`;
      this.$nextTick(() => { window.scrollTo({ top: 0, behavior: 'instant' }); this.focusMain(); });
    },
    focusMain() { this.$refs.main.focus({ preventScroll: true }); },
    handleMotionPreference(event) { this.isPaused = event.matches; },
    applyTheme() { document.documentElement.dataset.theme = this.isDark ? 'dark' : 'light'; },
    toggleTheme() {
      this.isDark = !this.isDark;
      localStorage.setItem('syahraazly-theme', this.isDark ? 'dark' : 'light');
      this.applyTheme();
    }
  }
};
</script>
