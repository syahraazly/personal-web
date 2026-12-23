<template>
  <div class="site-shell" :style="{ '--garden-opacity': gardenOpacity }">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <LilyGarden ref="garden" :is-dark="isDark" :active="gardenVisible" :depth="gardenDepth" :quiet="writing" :interactive="activeSection === 'home' || activeSection === 'contact'" :paused="reducedMotion" />
    <Navbar :is-dark="isDark" :scrolled="scrolled" :active-section="activeSection" @toggle-theme="toggleTheme" />
    <main id="main-content" ref="main" tabindex="-1">
      <div class="garden-opening">
        <Home />
      </div>
      <div class="reading-sections">
        <Project />
        <Experience />
        <Skills />
        <Drawboard />
      </div>
      <div class="garden-contact" @focusin="writing = $event.target.matches('input, textarea')" @focusout="writing = false">
        <Contact />
        <footer class="site-footer">
          <a href="#home">Back to the garden ↑</a>
          <span>Syahra Zulya Shania Maghfiroh</span>
        </footer>
      </div>
    </main>
  </div>
</template>

<script>
import Navbar from '~/components/Navbar.vue';
import { isDarkTheme, setDarkTheme } from '~/data/theme';
import LilyGarden from '~/components/LilyGarden.vue';
import Home from '~/components/Home.vue';
import Experience from '~/components/Experience.vue';
import Project from '~/components/Project.vue';
import Contact from '~/components/Contact.vue';
import Drawboard from '~/components/Drawboard.vue';
import Skills from '~/components/Skills.vue';

export default {
  name: 'PortfolioView',
  components: { Navbar, LilyGarden, Home, Experience, Project, Skills, Drawboard, Contact },
  // Rendered on the server: anything that needs window, localStorage or layout waits for
  // mounted(). The theme itself is already on <html> from the head script in nuxt.config.
  data() {
    return { isDark: true, activeSection: 'home', scrolled: false, gardenOpacity: 1,
      writing: false, gardenVisible: true, gardenDepth: 0, reducedMotion: false, frame: null };
  },
  mounted() {
    this.isDark = isDarkTheme();
    this.motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = this.motionPreference.matches;
    this.sections = Array.from(this.$refs.main.querySelectorAll('section[id]'));
    this.followFragment();
    this.measureScroll();
    this.resizeObserver = new ResizeObserver(this.queueScroll);
    this.sections.forEach(section => this.resizeObserver.observe(section));
    window.addEventListener('scroll', this.queueScroll, { passive: true });
    window.addEventListener('resize', this.queueScroll);
    window.addEventListener('hashchange', this.followAlias);
    this.motionPreference.addEventListener('change', this.updateMotion);
  },
  beforeUnmount() {
    this.resizeObserver.disconnect();
    window.removeEventListener('scroll', this.queueScroll);
    window.removeEventListener('resize', this.queueScroll);
    window.removeEventListener('hashchange', this.followAlias);
    this.motionPreference.removeEventListener('change', this.updateMotion);
    cancelAnimationFrame(this.frame);
  },
  methods: {
    followAlias() {
      const aliases = { '#garden': 'home', '#projects': 'project', '#about': 'experience' };
      const target = aliases[location.hash];
      if (target) document.getElementById(target).scrollIntoView();
    },
    followFragment() {
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'instant' });
      else this.followAlias();
    },
    queueScroll() {
      if (this.frame === null) this.frame = requestAnimationFrame(this.measureScroll);
    },
    measureScroll() {
      this.frame = null;
      const viewport = window.innerHeight;
      const bounds = this.sections.map(section => section.getBoundingClientRect());
      const visible = this.sections.filter((_, index) => bounds[index].top <= viewport * .38);
      this.activeSection = visible.length ? visible[visible.length - 1].id : 'home';
      const home = bounds[0];
      const contact = bounds[bounds.length - 1];
      // The garden stays behind every section but dims past the hero, and only animates
      // while the hero or the contact section is on screen.
      const heroProgress = Math.min(1, Math.max(0, -home.top / Math.min(home.height, viewport)));
      // The camera only dips slightly, so the meadow stays at the bottom of the screen
      // instead of rising behind the text as a band of colour.
      this.gardenOpacity = Number((1 - .7 * heroProgress).toFixed(3));
      this.gardenVisible = home.bottom > 0 || contact.top < viewport;
      this.gardenDepth = this.reducedMotion ? 0 : heroProgress * .18;
      this.scrolled = window.scrollY > 24;
    },
    updateMotion(event) { this.reducedMotion = event.matches; this.queueScroll(); },
    toggleTheme() {
      this.isDark = !this.isDark;
      setDarkTheme(this.isDark);
    }
  }
};
</script>

<style scoped>
.garden-contact { padding-bottom: env(safe-area-inset-bottom, 0px); }
</style>
