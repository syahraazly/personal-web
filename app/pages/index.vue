<template>
  <div class="site-shell">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <LilyGarden ref="garden" :is-dark="isDark" :active="gardenVisible" :depth="gardenDepth" :quiet="writing" :interactive="activeSection === 'home' || activeSection === 'contact'" :paused="reducedMotion" />
    <div v-if="activeSection === 'project' || activeSection === 'experience'" class="reading-butterflies" aria-hidden="true">
      <span class="garden-butterfly garden-butterfly-one"></span>
      <span class="garden-butterfly garden-butterfly-two"></span>
    </div>
    <Navbar :is-dark="isDark" :active-section="activeSection" @toggle-theme="toggleTheme" />
    <main id="main-content" ref="main" tabindex="-1">
      <div class="garden-opening">
        <Home />
      </div>
      <div class="reading-sections">
        <div class="projects-section">
          <Project />
        </div>
        <div class="experience-section">
          <Experience />
        </div>
        <div class="skills-band">
          <Skills />
        </div>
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
    return { isDark: true, activeSection: 'home',
      writing: false, gardenVisible: true, gardenDepth: 0, reducedMotion: false, frame: null };
  },
  mounted() {
    this.isDark = document.documentElement.dataset.theme !== 'light';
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
      const activeReading = ['project', 'experience'].includes(this.activeSection);
      this.gardenVisible = home.bottom > 0 || contact.top < viewport || activeReading;
      this.gardenDepth = this.reducedMotion ? 0 :
        Math.min(1, Math.max(0, -home.top / Math.min(home.height, viewport)));
    },
    updateMotion(event) { this.reducedMotion = event.matches; this.queueScroll(); },
    applyTheme() { document.documentElement.dataset.theme = this.isDark ? 'dark' : 'light'; },
    toggleTheme() {
      this.isDark = !this.isDark;
      try { localStorage.setItem('syahraazly-theme', this.isDark ? 'dark' : 'light'); } catch (error) { /* storage blocked */ }
      this.applyTheme();
    }
  }
};
</script>

<style scoped>
.skills-band { background: var(--background); border-bottom: 1px solid var(--border); }
/* Room for the fixed dock so it never covers the footer. */
.garden-contact { padding-bottom: calc(128px + env(safe-area-inset-bottom, 0px)); }
</style>
