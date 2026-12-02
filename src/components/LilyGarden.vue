<template>
  <div class="garden-layer" aria-hidden="true">
    <iframe ref="garden" :src="source" class="garden-frame" title="Pink lily ASCII garden"
      tabindex="-1" @load="handleLoad"></iframe>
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
      introduction: null,
      frameId: null,
      lastScene: null,
      sceneDirty: false,
      pendingPointer: null
    };
  },
  watch: {
    isDark() { this.syncScene(); },
    paused() { this.syncScene(); },
    active() { this.syncScene(); }
  },
  mounted() {
    window.addEventListener('resize', this.syncScene);
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('pointermove', this.handlePointer, { passive: true });
    window.addEventListener('pointerdown', this.handleRipple, { passive: true });
    this.observer = new ResizeObserver(this.syncScene);
    this.observer.observe(document.querySelector('main'));
    this.syncScene();
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.syncScene);
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('pointermove', this.handlePointer);
    window.removeEventListener('pointerdown', this.handleRipple);
    this.observer?.disconnect();
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
  },
  methods: {
    post(data) { this.$refs.garden?.contentWindow?.postMessage(data, window.location.origin); },
    handleLoad() {
      this.lastScene = null;
      this.syncScene();
    },
    handleScroll() {
      if (this.active) this.syncScene();
    },
    syncScene() {
      this.sceneDirty = true;
      this.scheduleFrame();
    },
    scheduleFrame() {
      if (this.frameId !== null) return;
      this.frameId = requestAnimationFrame(() => {
        this.frameId = null;
        if (this.sceneDirty) {
          this.sceneDirty = false;
          this.sendScene();
        }
        if (this.pendingPointer !== null && this.active && !this.paused) {
          this.post({ type: 'garden-pointer', x: this.pendingPointer });
        }
        this.pendingPointer = null;
      });
    },
    sendScene() {
      const intro = this.active ? document.querySelector('.home-introduction') : null;
      if (this.introduction !== intro) {
        if (this.introduction) this.observer?.unobserve(this.introduction);
        if (intro) this.observer?.observe(intro);
        this.introduction = intro;
      }
      const rect = intro?.getBoundingClientRect();
      const state = {
        type: 'garden-state', theme: this.isDark ? 'dark' : 'light',
        playing: !this.paused && this.active,
        reserve: rect ? { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom } : null
      };
      const snapshot = JSON.stringify(state);
      if (snapshot === this.lastScene) return;
      this.lastScene = snapshot;
      this.post(state);
    },
    handlePointer(event) {
      if (!this.active || this.paused) return;
      this.pendingPointer = event.clientX / window.innerWidth;
      this.scheduleFrame();
    },
    handleRipple(event) {
      if (!this.active || this.paused || event.target.closest('a, button, summary, nav')) return;
      this.post({ type: 'garden-ripple', x: event.clientX / window.innerWidth, y: event.clientY / window.innerHeight });
    }
  }
};
</script>
