<template>
  <div class="volunteer-deck">
    <div ref="arc" class="volunteer-arc" :class="{ dragging: drag && drag.moved }" role="group"
      aria-roledescription="carousel" aria-label="Volunteer photos"
      @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="endDrag" @pointercancel="endDrag">
      <button v-for="(print, index) in prints" :key="print.key" ref="prints" type="button"
        class="volunteer-print" :class="{ 'is-current': index === centerPrint }"
        :tabindex="index === centerPrint ? 0 : -1" :aria-hidden="index === centerPrint ? undefined : 'true'"
        :aria-label="`${print.event.label}. Show the next photo`"
        @click="choose(index)" @keydown="onKey">
        <span class="print-frame"><img :src="print.event.photo.src" :alt="print.event.photo.alt" :width="print.event.photo.width"
          :height="print.event.photo.height" loading="lazy" draggable="false" /></span>
        <span class="print-label">{{ print.event.label }}</span>
      </button>
    </div>
    <div class="volunteer-profile">
      <button type="button" class="deck-step" aria-label="Previous volunteer event" @click="go(current - 1)">←</button>
      <div class="volunteer-profile-text" aria-live="polite" aria-atomic="true">
        <p class="entry-date">{{ active.year }} · {{ activeIndex + 1 }} of {{ events.length }}</p>
        <h3>{{ active.organization }}</h3>
        <p class="entry-role">{{ active.role }}</p>
      </div>
      <button type="button" class="deck-step" aria-label="Next volunteer event" @click="go(current + 1)">→</button>
    </div>
  </div>
</template>

<script>
// Volunteer photos as prints fanned along an endless arc. The fan follows a fractional,
// unbounded position, so dragging scrubs through it and release eases to the nearest
// print. Short lists are repeated so the ring is wide enough that the wrap-around
// point always sits out of sight.
const FAN_ANGLE = 9;
const EASE_RATE = 11;
const MIN_RING = 9;

const wrap = (value, size) => ((value % size) + size) % size;
// Signed distance around the ring, in [-size / 2, size / 2).
const ringOffset = (value, size) => wrap(value + size / 2, size) - size / 2;

export default {
  name: 'VolunteerDeck',
  props: { events: { type: Array, required: true } },
  data() {
    return { current: Math.floor(this.events.length / 2), drag: null };
  },
  computed: {
    prints() {
      const copies = Math.ceil(MIN_RING / this.events.length);
      return Array.from({ length: copies * this.events.length }, (_, index) => ({
        key: `${index}-${this.events[index % this.events.length].photo.src}`,
        event: this.events[index % this.events.length]
      }));
    },
    centerPrint() { return wrap(this.current, this.prints.length); },
    activeIndex() { return wrap(this.current, this.events.length); },
    active() { return this.events[this.activeIndex]; }
  },
  mounted() {
    this.position = this.current;
    this.frameId = null;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.resizeObserver = new ResizeObserver(this.layout);
    this.resizeObserver.observe(this.$refs.arc);
    this.layout();
  },
  beforeUnmount() {
    this.resizeObserver.disconnect();
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
  },
  methods: {
    layout() {
      const first = this.$refs.prints[0];
      this.cardWidth = first?.offsetWidth || 220;
      this.cardHeight = first?.offsetHeight || this.cardWidth * 1.25;
      this.arcWidth = this.$refs.arc.clientWidth;
      this.arcHeight = this.$refs.arc.clientHeight;
      // The print centre sits at this fraction of the arc's height (matches .volunteer-print top).
      this.centreY = parseFloat(getComputedStyle(first || this.$refs.arc).top) || this.arcHeight * .42;
      this.render();
    },
    render() {
      const radius = this.cardWidth * 3.4;
      const ring = this.prints.length;
      this.$refs.prints.forEach((print, index) => {
        const offset = ringOffset(index - this.position, ring);
        const distance = Math.abs(offset);
        const angle = offset * FAN_ANGLE * Math.PI / 180;
        const x = Math.sin(angle) * radius;
        const lift = Math.max(0, 1 - distance) * 14;
        const y = radius * (1 - Math.cos(angle)) - lift;
        const scale = 1 - Math.min(distance, 3) * .06;
        print.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0) rotate(${offset * FAN_ANGLE}deg) scale(${scale})`;
        print.style.zIndex = String(100 - Math.round(distance * 10));
        // A print fades out as its rotated outline reaches the side or bottom edge, so the arc
        // never shows a print sliced in half; it is fully gone by the time it would be cut.
        // The print in front is sized to fit and never fades.
        const cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle));
        const halfW = (this.cardWidth * cos + this.cardHeight * sin) / 2 * scale;
        const halfH = (this.cardHeight * cos + this.cardWidth * sin) / 2 * scale;
        const room = Math.min(this.arcWidth / 2 - (Math.abs(x) + halfW), this.arcHeight - (this.centreY + y + halfH));
        const fit = distance < .5 ? 1 : Math.max(0, Math.min(1, room / (this.cardWidth * .25)));
        const opacity = Math.min(fit, Math.max(0, Math.min(1, 3.2 - distance)));
        print.style.opacity = String(opacity);
        print.style.visibility = opacity === 0 ? 'hidden' : '';
        print.style.setProperty('--focus', String(Math.max(0, 1 - distance)));
      });
    },
    animate() {
      if (this.frameId !== null) return;
      let previous = performance.now();
      const tick = now => {
        const dt = Math.min(.05, (now - previous) / 1000);
        previous = now;
        const gap = this.current - this.position;
        this.position = Math.abs(gap) < .001 || this.reduced.matches
          ? this.current
          : this.position + gap * (1 - Math.exp(-EASE_RATE * dt));
        this.render();
        this.frameId = this.position === this.current ? null : requestAnimationFrame(tick);
      };
      this.frameId = requestAnimationFrame(tick);
    },
    go(index, focus = false) {
      this.current = index;
      this.animate();
      if (focus) this.$nextTick(() => this.$refs.prints[this.centerPrint].focus({ preventScroll: true }));
    },
    choose(index) {
      if (this.suppressClick) return;
      // The centre print advances the fan; any other print is brought to the centre.
      const step = ringOffset(index - this.current, this.prints.length);
      this.go(this.current + (step || 1));
    },
    onKey(event) {
      const moves = { ArrowLeft: -1, ArrowRight: 1 };
      if (!(event.key in moves)) return;
      event.preventDefault();
      this.go(this.current + moves[event.key], true);
    },
    startDrag(event) {
      if (event.button !== 0) return;
      this.suppressClick = false;
      this.drag = { id: event.pointerId, x: event.clientX, start: this.position, moved: false, lastX: event.clientX, lastT: performance.now(), velocity: 0 };
    },
    moveDrag(event) {
      const drag = this.drag;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        this.$refs.arc.setPointerCapture(event.pointerId);
      }
      const now = performance.now();
      drag.velocity = (event.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
      drag.lastX = event.clientX;
      drag.lastT = now;
      this.position = drag.start - dx / (this.cardWidth * .62);
      if (this.frameId !== null) { cancelAnimationFrame(this.frameId); this.frameId = null; }
      this.render();
    },
    endDrag(event) {
      const drag = this.drag;
      if (!drag || drag.id !== event.pointerId) return;
      this.drag = null;
      if (!drag.moved) return;
      this.suppressClick = true;
      setTimeout(() => { this.suppressClick = false; }, 0);
      const fling = -drag.velocity * 1.6;
      this.go(Math.round(this.position + Math.max(-1.5, Math.min(1.5, fling))));
    }
  }
};
</script>
