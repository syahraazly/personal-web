<template>
  <span class="tool-glyph" aria-hidden="true">
    <span v-if="icon.brand && icon.mono" class="tool-mask" :style="{ '--icon': `url(/tool-icons/brand-${icon.brand}.svg)` }"></span>
    <img v-else-if="icon.brand" :src="`/tool-icons/brand-${icon.brand}.svg`" alt="" />
    <AppIcon :name="icon.mdi" v-else-if="icon.mdi" size="16" />
    <span v-else class="tool-initial">{{ icon.initial }}</span>
  </span>
</template>

<script>
import AppIcon from './AppIcon.vue';
import { iconFor } from '../data/skills';

export default {
  name: 'ToolIcon',
  components: { AppIcon },
  props: { name: { type: String, required: true } },
  computed: { icon() { return iconFor(this.name); } }
};
</script>

<style scoped>
.tool-glyph { flex: none; display: inline-grid; place-items: center; width: 18px; height: 18px; color: var(--primary); }
.tool-glyph img { width: 16px; height: 16px; object-fit: contain; }
.tool-mask { width: 16px; height: 16px; background: var(--text); -webkit-mask: var(--icon) center / contain no-repeat; mask: var(--icon) center / contain no-repeat; }
.tool-initial { display: grid; place-items: center; width: 16px; height: 16px; border-radius: 3px; color: var(--background); background: var(--primary); font-size: .625rem; font-weight: 700; line-height: 1; }
</style>
