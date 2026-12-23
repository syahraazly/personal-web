<template>
  <TopBar overlay keep-links-on-phone home-to="/#home" :scrolled="scrolled" :is-dark="isDark" :links="sectionLinks"
    links-label="Sections" @toggle-theme="$emit('toggle-theme')" />
</template>

<script>
import TopBar from './TopBar.vue';

// The home page's navigation: the shared top bar, fixed over the garden, linking to each
// section and marking the one in view.
const SECTIONS = [
  { label: 'Work', href: '#project', sections: ['project'] },
  { label: 'Experience', href: '#experience', sections: ['experience', 'skills'] },
  { label: 'Draw', href: '#drawboard', sections: ['drawboard'] },
  { label: 'Contact', href: '#contact', sections: ['contact'] }
];

export default {
  name: 'NavbarView',
  components: { TopBar },
  props: { isDark: Boolean, scrolled: Boolean, activeSection: { type: String, default: 'home' } },
  emits: ['toggle-theme'],
  computed: {
    sectionLinks() {
      return SECTIONS.map(({ label, href, sections }) => ({ label, href, current: sections.includes(this.activeSection) }));
    }
  }
};
</script>
