<template>
  <span class="hero-chip-word"><span class="hero-chip" :class="tile" :style="{ '--i': order }" aria-hidden="true">
    <slot name="icon">
      <span v-if="brand" class="hero-chip-mask" :style="{ '--icon': `url(/tool-icons/brand-${brand}.svg)` }"></span>
      <AppIcon :name="icon" v-else size="0.8em" />
    </slot>
  </span><slot /></span>
</template>

<script>
import AppIcon from './AppIcon.vue';
// A small rounded icon that sits in front of a word in the hero sentence.
export default {
  name: 'HeroChip',
  components: { AppIcon },
  props: {
    icon: { type: String, default: '' },
    brand: { type: String, default: '' },
    tile: { type: String, default: '' },
    order: { type: Number, default: 0 }
  }
};
</script>

<style scoped>
.hero-chip-word { white-space: nowrap; }
.hero-chip { display: inline-grid; place-items: center; width: 1.3em; height: 1.3em; margin-right: .3em; overflow: hidden; border-radius: .34em; vertical-align: -.3em; }
.hero-chip :deep(svg) { display: block; width: 100%; height: 100%; }
.hero-chip-mask { width: .8em; height: .8em; background: #1d1d1f; -webkit-mask: var(--icon) center / contain no-repeat; mask: var(--icon) center / contain no-repeat; }
@media (prefers-reduced-motion: no-preference) {
  .hero-chip { animation: hero-chip-in 520ms var(--motion-ease-out) both; animation-delay: calc(var(--i) * 80ms + 350ms); }
}
@keyframes hero-chip-in {
  from { opacity: 0; filter: blur(4px); transform: scale(.6); }
  to { opacity: 1; filter: blur(0); transform: none; }
}
</style>
