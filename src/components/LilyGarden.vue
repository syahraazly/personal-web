<template>
  <div class="garden-layer" aria-hidden="true">
    <iframe ref="garden" :src="source" class="garden-frame" title="Pink lily ASCII garden"
      tabindex="-1" @load="syncScene"></iframe>
  </div>
</template>

<script>
export default {
  name: 'LilyGarden',
  props: { isDark: Boolean, paused: Boolean, active: Boolean, depth: Number, quiet: Boolean, interactive: Boolean },
  data() {
    return {
      source: `/lily-garden.html?embed=1&theme=${this.isDark ? 'dark' : 'light'}`,
      frameId: null,
      pendingPointer: null
    };
  },
  watch: {
    isDark() { this.syncScene(); },
    paused() { this.syncScene(); },
    depth() { this.syncScene(); },
    quiet() { this.syncScene(); },
    active() { this.syncScene(); }
  },
  mounted() {
    window.addEventListener('pointermove', this.handlePointer, { passive: true });
    window.addEventListener('pointerdown', this.handleRipple, { passive: true });
    this.syncScene();
  },
  beforeUnmount() {
    window.removeEventListener('pointermove', this.handlePointer);
    window.removeEventListener('pointerdown', this.handleRipple);
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
  },
  methods: {
    post(data) { this.$refs.garden?.contentWindow?.postMessage(data, window.location.origin); },
    syncScene() {
      this.post({
        type: 'garden-state', theme: this.isDark ? 'dark' : 'light',
        depth: this.depth, quiet: this.quiet, playing: !this.paused && this.active
      });
    },
    scheduleFrame() {
      if (this.frameId !== null) return;
      this.frameId = requestAnimationFrame(() => {
        this.frameId = null;
        if (this.pendingPointer !== null && this.active && !this.paused) {
          this.post({ type: 'garden-pointer', ...this.pendingPointer });
        }
        this.pendingPointer = null;
      });
    },
    handlePointer(event) {
      if (!this.active || this.paused || !this.interactive) return;
      this.pendingPointer = { x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight };
      this.scheduleFrame();
    },
    waterGarden() {
      if (!this.active || this.paused || !this.interactive) return;
      this.post({ type: 'garden-ripple', x: window.innerWidth < 700 ? .91 : .88, y: window.innerWidth < 700 ? .18 : .72 });
    },
    handleRipple(event) {
      if (!this.active || this.paused || !this.interactive || event.target.closest('a, button, summary, nav')) return;
      this.post({ type: 'garden-ripple', x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight });
    }
  }
};
</script>
