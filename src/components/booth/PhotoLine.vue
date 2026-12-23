<template>
  <div class="photo-line">
    <div class="line-track">
    <svg class="line-string" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
      <path :d="`M0 1 Q50 ${1 + sag * 2} 100 1`" vector-effect="non-scaling-stroke" />
    </svg>
    <ul class="line-prints">
      <li v-for="(item, index) in items" :key="item.kind + item.id" class="line-print"
        :style="{ '--drop': `${drop(index)}px`, '--tilt': `${tilt(item, index)}deg` }">
        <span class="line-pin" aria-hidden="true"></span>
        <figure class="print-card">
          <canvas :ref="el => paint(el, item)" :width="size(item).width" :height="size(item).height"
            role="img" :aria-label="`${item.kind === 'booth' ? 'Photo booth print' : 'Drawing'} by ${item.name || 'anonymous'}`"></canvas>
          <figcaption>{{ item.name || 'anonymous' }}</figcaption>
        </figure>
        <button v-if="reportable && item.kind === 'drawing'" type="button" class="line-report"
          :disabled="reported.includes(item.id)" @click="$emit('report', item)">
          {{ reported.includes(item.id) ? 'Reported' : 'Report' }}
        </button>
      </li>
    </ul>
    </div>
  </div>
</template>

<script>
// A sagging line of analog prints: drawings from the drawboard and approved booth
// prints. Each print hangs a little lower towards the middle of the line.
import { BOARD, renderDrawing } from '../../data/drawboard';
import { STRIP, paintBoothPrint } from '../../data/boothArt';

const PRINT_WIDTH = 360;

export default {
  name: 'PhotoLine',
  props: {
    items: { type: Array, required: true },
    reportable: Boolean,
    reported: { type: Array, default: () => [] }
  },
  emits: ['report'],
  data: () => ({ sag: 9 }),
  created() { this.painted = new WeakMap(); },
  methods: {
    size(item) {
      const ratio = item.kind === 'booth' ? STRIP.frameHeight / STRIP.frameWidth : BOARD.height / BOARD.width;
      return { width: PRINT_WIDTH, height: Math.round(PRINT_WIDTH * ratio) };
    },
    drop(index) {
      const t = (index + .5) / this.items.length;
      return Math.round(4 * this.sag * 2 * t * (1 - t));
    },
    tilt(item, index) {
      // Stable per print, so the line does not reshuffle when more prints load.
      const seed = [...String(item.id)].reduce((sum, char) => sum + char.charCodeAt(0), index);
      return ((seed % 7) - 3) * 1.1;
    },
    paint(canvas, item) {
      if (!canvas || this.painted.get(canvas) === item) return;
      this.painted.set(canvas, item);
      if (item.kind === 'booth') paintBoothPrint(canvas, item);
      else renderDrawing(canvas, item);
    }
  }
};
</script>

<style scoped>
.photo-line { overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: thin; padding-bottom: 12px; }
.line-track { position: relative; width: max-content; min-width: 100%; }
.line-prints { position: relative; display: flex; align-items: flex-start; gap: clamp(16px, 2.4vw, 28px); margin: 0; padding: 18px clamp(12px, 3vw, 28px) 8px; list-style: none; }
.line-string { position: absolute; top: 12px; left: 0; width: 100%; height: 40px; overflow: visible; pointer-events: none; }
.line-string path { fill: none; stroke: var(--control-border); stroke-width: 1.5; }
.line-print { position: relative; flex: none; width: clamp(150px, 19vw, 200px); padding-top: var(--drop); display: flex; flex-direction: column; align-items: center; }
.line-pin { position: relative; z-index: 2; width: 10px; height: 26px; margin-bottom: -14px; border-radius: 2px; background: linear-gradient(90deg, #b88a5f, #d9b48b 50%, #b88a5f); box-shadow: 0 1px 2px rgb(38 20 31 / .35); }
.print-card { margin: 0; width: 100%; padding: 7% 7% 0; background: #fffdf9; border-radius: 2px; transform: rotate(var(--tilt)); transform-origin: 50% 0; box-shadow: 0 1px 1px rgb(39 21 4 / .19), 0 9px 19px -4px rgb(55 35 9 / .18); }
.print-card canvas { display: block; width: 100%; height: auto; }
.print-card figcaption { padding: .7em 0 .9em; overflow: hidden; color: #3a2c33; font-size: .75rem; font-weight: 700; text-align: center; text-overflow: ellipsis; white-space: nowrap; }
.line-report { min-height: 32px; margin-top: 6px; padding: 0 8px; border: 0; border-radius: 6px; color: var(--muted); background: transparent; font-size: .75rem; text-decoration: underline; text-underline-offset: 4px; }
.line-report:hover:not(:disabled) { color: var(--primary); }
.line-report:disabled { text-decoration: none; cursor: default; }
@media (prefers-reduced-motion: no-preference) and (hover: hover) {
  .print-card { transition: transform 260ms var(--motion-ease-out); }
  .line-print:hover .print-card { transform: rotate(0deg) translateY(-3px); }
}
</style>
