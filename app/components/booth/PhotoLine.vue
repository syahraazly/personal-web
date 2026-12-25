<template>
  <div class="photo-line">
    <div class="line-track">
    <svg class="line-string" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
      <path :d="`M0 1 Q50 ${1 + sag * 2} 100 1`" vector-effect="non-scaling-stroke" />
    </svg>
    <ul class="line-prints">
      <li v-for="(item, index) in items" :key="item.kind + item.id" class="line-print"
        :style="{ '--drop': `${drop(index)}px`, '--tilt': `${tilt(item, index)}deg`, '--i': index % 12 }">
        <span :class="item.kind === 'booth' ? 'line-pin' : 'line-tape'" aria-hidden="true"></span>
        <!-- The print swings from its pin when the pointer brushes it, and turns over when tapped. -->
        <div class="print-swing" @pointerenter="swing" @animationend="settled">
          <button type="button" class="print-flip" :class="{ 'is-flipped': flipped.includes(item.id) }"
            :aria-pressed="String(flipped.includes(item.id))"
            :aria-label="`${item.kind === 'booth' ? 'Photo booth print' : 'Drawing'} by ${item.name || 'anonymous'}. Turn it over`"
            @click="flip(item.id)">
            <figure class="print-card" :class="item.kind === 'booth' ? 'is-booth' : 'is-drawing'">
              <canvas :ref="el => paint(el, item)" :width="size(item).width" :height="size(item).height" aria-hidden="true"></canvas>
              <figcaption>
                <span class="print-name">{{ item.name || 'anonymous' }}</span>
                <span class="print-kind">
                  <AppIcon :name="item.kind === 'booth' ? 'mdi-camera-outline' : 'mdi-draw'" size="12" aria-hidden="true" />
                  {{ item.kind === 'booth' ? 'retromatics' : 'drawing' }}
                </span>
              </figcaption>
            </figure>
            <span class="print-back" :aria-hidden="flipped.includes(item.id) ? undefined : 'true'">
              <span class="print-back-label">On the line</span>
              <strong>{{ item.name || 'anonymous' }}</strong>
              <span>{{ describe(item) }}</span>
              <span v-if="item.created_at">Hung {{ hungOn(item.created_at) }}</span>
            </span>
          </button>
        </div>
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
import AppIcon from '../AppIcon.vue';
// A sagging line of analog prints: drawings from the drawboard and public booth
// prints. Each print hangs a little lower towards the middle of the line. Booth prints
// are clipped-on instant photos; drawings are taped-up sheets of cream paper.
import { BOARD, PAPERS, renderDrawing } from '../../data/drawboard';
import { FILMS, STRIP, paintBoothPrint } from '../../data/boothArt';

const PRINT_WIDTH = 360;

export default {
  name: 'PhotoLine',
  components: { AppIcon },
  props: {
    items: { type: Array, required: true },
    reportable: Boolean,
    reported: { type: Array, default: () => [] }
  },
  emits: ['report'],
  data: () => ({ sag: 9, flipped: [] }),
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
    // The back of the print: what it is and when it went up. Dates in UTC so the server and
    // the browser print the same day.
    describe(item) {
      if (item.kind === 'booth') return `${(FILMS.find(film => film.id === item.film) || FILMS[0]).label} film`;
      const strokes = item.strokes?.length || 0;
      return `${(PAPERS[item.paper] || PAPERS[0]).label} paper, ${strokes} stroke${strokes === 1 ? '' : 's'}`;
    },
    hungOn(date) {
      return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    },
    flip(id) {
      this.flipped = this.flipped.includes(id) ? this.flipped.filter(item => item !== id) : [...this.flipped, id];
    },
    // A brush from the left pushes the bottom of the print to the right, and the other way round.
    swing(event) {
      if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      const fromLeft = event.clientX < rect.left + rect.width / 2;
      el.style.setProperty('--kick', `${fromLeft ? -7 : 7}deg`);
      el.classList.remove('is-swinging');
      void el.offsetWidth;
      el.classList.add('has-arrived', 'is-swinging');
    },
    // Once a print has arrived or swung, it rests; the arrival never replays.
    settled(event) {
      event.currentTarget.classList.add('has-arrived');
      if (event.animationName.includes('swing')) event.currentTarget.classList.remove('is-swinging');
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
/* The swing holds the print's resting tilt and pivots at the pin; the flip turns it over inside. */
.print-swing { width: 100%; transform: rotate(var(--tilt)); transform-origin: 50% 0; perspective: 900px; }
.print-flip { position: relative; container-type: inline-size; display: block; width: 100%; padding: 0; border: 0; color: inherit; background: none; font: inherit; text-align: inherit; cursor: pointer; transform-style: preserve-3d; }
.print-flip.is-flipped { transform: rotateY(180deg); }
.print-flip:focus-visible { outline: 2px solid var(--primary); outline-offset: 4px; }
.print-card, .print-back { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
/* The back is pastel foil, like the name card on the 404 page. Type scales with the print's
   width, so the short drawing prints on a phone still fit their back from the top down. */
.print-back { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 3cqw; padding: 9cqw; overflow: hidden; border-radius: 2px; color: #2b2228; text-align: left; font-size: clamp(.625rem, 6.4cqw, .8125rem); line-height: 1.4;
  background: linear-gradient(135deg, #f7c6da, #d9c8f5 35%, #c4ecdf 65%, #fde3c8); box-shadow: 0 1px 1px rgb(39 21 4 / .19), 0 9px 19px -4px rgb(55 35 9 / .18); transform: rotateY(180deg); }
.print-back strong { font-size: clamp(.75rem, 8cqw, 1rem); line-height: 1.25; overflow-wrap: anywhere; }
.print-back-label { color: #a3386a; font-size: clamp(.5625rem, 5cqw, .6875rem); font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.print-card { margin: 0; width: 100%; padding: 7% 7% 0; background: #fffdf9; border-radius: 2px; box-shadow: 0 1px 1px rgb(39 21 4 / .19), 0 9px 19px -4px rgb(55 35 9 / .18); }
.print-card canvas { display: block; width: 100%; height: auto; }
.print-card figcaption { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: .6em 0 .8em; color: #3a2c33; text-align: center; }
.print-name { max-width: 100%; overflow: hidden; font-size: .75rem; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.print-kind { display: inline-flex; align-items: center; gap: 3px; font-size: .625rem; letter-spacing: .06em; text-transform: uppercase; }
/* Booth: glossy instant photo, thick white bottom, held by a wooden clip. */
.print-card.is-booth { background: #fffdf9; }
.print-card.is-booth .print-kind { color: #a3386a; }
/* Drawing: cream paper with a soft edge, held by washi tape. */
.print-card.is-drawing { padding: 5% 5% 0; background: #f6eedb; border-radius: 1px; box-shadow: 0 1px 1px rgb(39 21 4 / .14), 0 6px 14px -4px rgb(55 35 9 / .16); }
.print-card.is-drawing canvas { border: 1px solid rgb(58 44 51 / .12); }
.print-card.is-drawing .print-kind { color: #6f5b4b; }
.line-tape { position: relative; z-index: 2; width: 58px; height: 18px; margin-bottom: -10px; background: repeating-linear-gradient(135deg, rgb(237 166 197 / .82) 0 6px, rgb(244 190 213 / .82) 6px 12px); box-shadow: 0 1px 2px rgb(38 20 31 / .2); transform: rotate(-3deg); }
.line-report { min-height: 32px; margin-top: 6px; padding: 0 8px; border: 0; border-radius: 6px; color: var(--muted); background: transparent; font-size: .75rem; text-decoration: underline; text-underline-offset: 4px; }
.line-report:hover:not(:disabled) { color: var(--primary); }
.line-report:disabled { text-decoration: none; cursor: default; }
@media (prefers-reduced-motion: no-preference) {
  .print-flip { transition: transform 640ms cubic-bezier(.3, 1.3, .5, 1); }
  /* Prints arrive on the line still moving, one after another, and come to rest. */
  .print-swing { animation: arrive 1600ms ease-out calc(var(--i) * 70ms) both; }
  .print-swing.has-arrived { animation: none; }
  .print-swing.is-swinging { animation: swing 1500ms ease-in-out; }
}
@keyframes arrive { 0% { transform: rotate(calc(var(--tilt) + 6deg)); } 30% { transform: rotate(calc(var(--tilt) - 4deg)); } 55% { transform: rotate(calc(var(--tilt) + 2deg)); } 80% { transform: rotate(calc(var(--tilt) - .8deg)); } 100% { transform: rotate(var(--tilt)); } }
@keyframes swing { 0% { transform: rotate(var(--tilt)); } 18% { transform: rotate(calc(var(--tilt) + var(--kick))); } 40% { transform: rotate(calc(var(--tilt) - var(--kick) * .6)); } 60% { transform: rotate(calc(var(--tilt) + var(--kick) * .35)); } 80% { transform: rotate(calc(var(--tilt) - var(--kick) * .15)); } 100% { transform: rotate(var(--tilt)); } }
</style>
