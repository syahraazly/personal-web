<template>
  <TopBar overlay home-to="/#home" :is-dark="isDark" :links="sectionLinks" :cta="cta"
    links-label="Sections" @toggle-theme="$emit('toggle-theme')" />
</template>

<script>
import TopBar from './TopBar.vue';

// The home page's navigation: the shared island, fixed over the garden, linking to each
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
  props: { isDark: Boolean, activeSection: { type: String, default: 'home' } },
  emits: ['toggle-theme'],
  // Variants to compare: null, or a call to action at the end of the island.
  data: () => ({ cta: null }),
  computed: {
    sectionLinks() {
      return SECTIONS.map(({ label, href, sections }) => ({ label, href, current: sections.includes(this.activeSection) }));
    }
  }
};
</script>
