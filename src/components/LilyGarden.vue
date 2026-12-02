<template>
  <div class="garden-layer" aria-hidden="true">
    <iframe ref="garden" :src="source" class="garden-frame" title="Pink lily ASCII garden"
      tabindex="-1" @load="syncScene"></iframe>
  </div>
</template>

<script>
export default {
  name: 'LilyGarden',
  props: { isDark: Boolean, paused: Boolean, active: Boolean },
  data() {
    return {
      source: `/lily-garden.html?embed=1&theme=${this.isDark ? 'dark' : 'light'}`,
      observer: null,
      lastPointer: 0
    };
  },
  watch: {
    isDark() { this.syncScene(); },
    paused() { this.syncScene(); },
    active() { this.$nextTick(this.syncScene); }
  },
  mounted() {
    window.addEventListener('resize', this.syncScene);
    window.addEventListener('pointermove', this.handlePointer, { passive: true });
    window.addEventListener('pointerdown', this.handleRipple, { passive: true });
    this.observer = new ResizeObserver(this.syncScene);
    this.observer.observe(document.querySelector('main'));
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.syncScene);
    window.removeEventListener('pointermove', this.handlePointer);
    window.removeEventListener('pointerdown', this.handleRipple);
    this.observer?.disconnect();
  },
  methods: {
    post(data) { this.$refs.garden?.contentWindow?.postMessage(data, window.location.origin); },
    syncScene() {
      const intro = document.querySelector('.home-introduction');
      const rect = intro?.getBoundingClientRect();
      this.post({
        type: 'garden-state', theme: this.isDark ? 'dark' : 'light',
        playing: !this.paused && this.active,
        reserve: rect ? { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom } : null
      });
    },
    handlePointer(event) {
      if (!this.active || this.paused || event.timeStamp - this.lastPointer < 50) return;
      this.lastPointer = event.timeStamp;
      this.post({ type: 'garden-pointer', x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight });
    },
    handleRipple(event) {
      if (!this.active || this.paused || event.target.closest('a, button, summary, nav')) return;
      this.post({ type: 'garden-ripple', x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight });
    }
  }
};
</script>
