<template>
  <svg class="app-icon" :width="dimension" :height="dimension" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path :d="path" fill="currentColor" />
  </svg>
</template>

<script>
import { ICONS } from '../data/icons';

// Inline SVG icon (replaces Vuetify's icon font). `size` is pixels or any CSS length.
export default {
  name: 'AppIcon',
  props: {
    name: { type: String, required: true },
    size: { type: [Number, String], default: 24 }
  },
  computed: {
    path() { return ICONS[this.name] || ''; },
    dimension() { return /^\d+$/.test(String(this.size)) ? `${this.size}px` : this.size; }
  }
};
</script>

<style scoped>
.app-icon { display: inline-block; flex: none; vertical-align: middle; }
</style>
