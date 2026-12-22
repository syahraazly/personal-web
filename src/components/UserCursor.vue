<template>
  <div v-if="enabled" class="user-cursor" aria-hidden="true">
    <div ref="label" class="user-cursor-label" :class="{ visible }">{{ label }}</div>
    <svg ref="arrow" class="user-cursor-arrow" :class="{ visible }" :width="size" :height="size" viewBox="0 0 28 28">
      <path d="M4 3 L24 13.5 L14.5 15.5 L10.5 25 Z" />
    </svg>
  </div>
</template>

<script>
// Multiplayer-style cursor: the arrow tracks the pointer on a stiff spring, the name
// label trails on a softer one and tilts with horizontal speed. Fine pointers only.
const ARROW = { k: 380, c: 32, m: .6 };
const LABEL = { k: 220, c: 26, m: .7 };
const PRESS = { k: 500, c: 28, m: .5 };
const TILT = { k: 200, c: 24, m: .6 };

const spring = value => ({ x: value, v: 0, target: value });

function step(s, cfg, dt) {
  const a = (-cfg.k * (s.x - s.target) - cfg.c * s.v) / cfg.m;
  s.v += a * dt;
  s.x += s.v * dt;
}

const settled = s => Math.abs(s.x - s.target) < .01 && Math.abs(s.v) < .01;

export default {
  name: 'UserCursor',
  props: {
    label: { type: String, default: 'hi' },
    size: { type: Number, default: 28 },
    tiltStrength: { type: Number, default: 25 },
    pressScale: { type: Number, default: .92 }
  },
  data() {
    return { enabled: false, visible: false };
  },
  mounted() {
    this.query = window.matchMedia('(hover: hover) and (pointer: fine)');
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.query.addEventListener('change', this.toggle);
    this.toggle();
  },
  beforeUnmount() {
    this.query.removeEventListener('change', this.toggle);
    this.detach();
  },
  methods: {
    toggle() {
      if (this.query.matches) this.attach();
      else this.detach();
    },
    attach() {
      if (this.enabled) return;
      this.enabled = true;
      this.springs = {
        ax: spring(-9999), ay: spring(-9999), lx: spring(-9999), ly: spring(-9999),
        scale: spring(1), tilt: spring(0)
      };
      this.last = null;
      this.frameId = null;
      document.documentElement.classList.add('custom-cursor');
      window.addEventListener('mousemove', this.onMove, { passive: true });
      window.addEventListener('mousedown', this.onDown);
      window.addEventListener('mouseup', this.onUp);
      document.addEventListener('mouseleave', this.onLeave);
      document.addEventListener('mouseenter', this.onEnter);
    },
    detach() {
      if (!this.enabled) return;
      this.enabled = false;
      this.visible = false;
      document.documentElement.classList.remove('custom-cursor');
      window.removeEventListener('mousemove', this.onMove);
      window.removeEventListener('mousedown', this.onDown);
      window.removeEventListener('mouseup', this.onUp);
      document.removeEventListener('mouseleave', this.onLeave);
      document.removeEventListener('mouseenter', this.onEnter);
      if (this.frameId !== null) cancelAnimationFrame(this.frameId);
      this.frameId = null;
    },
    onMove(event) {
      const { clientX: x, clientY: y } = event;
      const now = performance.now();
      const s = this.springs;
      let vx = 0;
      if (this.last) vx = (x - this.last.x) / Math.max(1, now - this.last.t) * 1000;
      else {
        // First sighting: jump straight to the pointer instead of flying in from offscreen.
        [s.ax, s.lx].forEach(p => { p.x = x; p.v = 0; });
        [s.ay, s.ly].forEach(p => { p.x = y; p.v = 0; });
      }
      this.last = { x, y, t: now };
      s.ax.target = s.lx.target = x;
      s.ay.target = s.ly.target = y;
      const speed = Math.min(1, Math.abs(vx) / 1500);
      s.tilt.target = this.motionQuery.matches ? 0 : Math.sign(vx) * speed * this.tiltStrength;
      // Surfaces like the drawboard canvas keep their own native cursor.
      this.visible = !event.target.closest?.('[data-native-cursor]');
      this.schedule();
    },
    onDown() { this.springs.scale.target = this.pressScale; this.schedule(); },
    onUp() { this.springs.scale.target = 1; this.schedule(); },
    onEnter() { if (this.last) this.visible = true; },
    onLeave() {
      this.visible = false;
      this.last = null;
      this.springs.tilt.target = 0;
    },
    schedule() {
      if (this.frameId !== null) return;
      this.prevFrame = performance.now();
      this.frameId = requestAnimationFrame(this.tick);
    },
    tick(now) {
      const dt = Math.min(1 / 30, (now - this.prevFrame) / 1000);
      this.prevFrame = now;
      const s = this.springs;
      // Tilt eases back to level once the pointer stops pushing it.
      if (this.last && now - this.last.t > 50) s.tilt.target = 0;
      step(s.ax, ARROW, dt); step(s.ay, ARROW, dt);
      step(s.lx, LABEL, dt); step(s.ly, LABEL, dt);
      step(s.scale, PRESS, dt); step(s.tilt, TILT, dt);
      this.render();
      this.frameId = Object.values(s).every(settled) ? null : requestAnimationFrame(this.tick);
    },
    render() {
      const { arrow, label } = this.$refs;
      if (!arrow || !label) return;
      const s = this.springs;
      const offsetX = .9 * this.size;
      const offsetY = .2 * this.size + 6;
      arrow.style.transform = `translate3d(${s.ax.x}px, ${s.ay.x}px, 0) scale(${s.scale.x})`;
      label.style.transform = `translate3d(${s.lx.x + offsetX}px, ${s.ly.x + offsetY}px, 0) rotate(${s.tilt.x}deg) scale(${s.scale.x})`;
    }
  }
};
</script>
