<template>
  <div class="site-shell error-page">
    <PageHeader :links="[{ label: 'Portfolio', to: '/' }]" />
    <main class="section error-main">
      <!-- A card issuer: Syahra's name card rises out of the slot, its foil catching the pointer. -->
      <div class="issuer" :class="{ 'is-issued': issued, 'is-still': reduced }">
        <div ref="stage" class="issuer-stage" @pointermove="tilt" @pointerleave="untilt">
          <div class="name-card" :style="cardStyle" role="group" :aria-label="`Syahra Zulya's name card: ${title}, ${focus}. QR code to ${site}. Card number ${code}`">
            <span class="name-card-foil" aria-hidden="true"></span>
            <span class="name-card-top" aria-hidden="true">
              <img src="/avatar-syahraazly.svg" alt="" width="34" height="34" />
              <span class="name-card-no">No. {{ code }}</span>
            </span>
            <button type="button" class="name-card-save" :disabled="saving" aria-label="Download my card as an image" @click="saveCard">
              <AppIcon name="mdi-download" size="16" />
            </button>
            <span class="name-card-bottom" aria-hidden="true">
              <span class="name-card-id">
                <strong>Syahra Zulya</strong>
                <span class="name-card-title">{{ title }}</span>
                <span>{{ focus }}</span>
              </span>
              <img class="name-card-qr" src="/qr-syahraazly.svg" alt="" width="60" height="60" />
            </span>
          </div>
        </div>
        <div class="issuer-slot" aria-hidden="true"><span class="issuer-led"></span></div>
      </div>

      <h1>{{ notFound ? 'This page didn’t grow here' : 'Something went wrong' }}</h1>
      <p class="detail-purpose">
        {{ notFound
          ? 'The link may be old or mistyped. You got my card instead, so keep it and head back to the garden.'
          : 'The page could not load right now. Try again in a moment. In the meantime, here is my card.' }}
      </p>
      <div class="error-actions">
        <a class="key is-primary" href="/" @click.prevent="home">Back to the garden</a>
        <a v-for="link in links" :key="link.label" class="key" :href="link.href" target="_blank" rel="noopener noreferrer">{{ link.label }}</a>
      </div>
      <p class="error-status" role="status">{{ status }}</p>
    </main>
  </div>
</template>

<script>
import AppIcon from '~/components/AppIcon.vue';
import PageHeader from '~/components/PageHeader.vue';
import { connectLinks } from '~/data/profile';
import { loadQr } from '~/data/boothArt';

const TITLE = 'Technical Product Manager';
const FOCUS = 'Product · Project · Software';
const SITE = 'syahraazly.vercel.app';
const FOIL = ['#f7c6da', '#d9c8f5', '#c4ecdf', '#fde3c8', '#f7c6da', '#d9c8f5', '#c4ecdf', '#fde3c8', '#f7c6da'];
const loadImage = src => new Promise(resolve => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = src;
});

export default {
  name: 'ErrorPage',
  components: { AppIcon, PageHeader },
  props: { error: { type: Object, default: null } },
  setup(props) {
    const notFound = (props.error?.statusCode || 404) === 404;
    useHead({ title: notFound ? 'Page not found | Syahra Zulya' : 'Something went wrong | Syahra Zulya' });
  },
  data: () => ({ title: TITLE, focus: FOCUS, site: SITE, issued: false, reduced: false, rx: 0, ry: 0, px: 50, py: 50, saving: false, status: '' }),
  computed: {
    notFound() { return (this.error?.statusCode || 404) === 404; },
    code() { return String(this.error?.statusCode || 404); },
    links: () => connectLinks.filter(link => ['Email', 'LinkedIn', 'CV'].includes(link.label)),
    cardStyle() {
      return { '--rx': `${this.rx}deg`, '--ry': `${this.ry}deg`, '--px': `${this.px}%`, '--py': `${this.py}%` };
    }
  },
  mounted() {
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // One frame in the empty slot first, so the card visibly rises out of it.
    requestAnimationFrame(() => requestAnimationFrame(() => { this.issued = true; }));
  },
  methods: {
    // The card leans toward the pointer and the foil's light follows it.
    tilt(event) {
      if (this.reduced || event.pointerType === 'touch') return;
      const rect = this.$refs.stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      this.ry = (x - .5) * 16;
      this.rx = (.5 - y) * 12;
      this.px = x * 100;
      this.py = y * 100;
    },
    untilt() {
      this.rx = 0; this.ry = 0; this.px = 50; this.py = 50;
    },
    home() { clearError({ redirect: '/' }); },
    // The card is redrawn on a canvas at 3.75x its on-screen size, foil frozen mid-shine, and saved as a PNG.
    async saveCard() {
      this.saving = true;
      this.status = '';
      const W = 1200, H = 756, pad = 64;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      const font = getComputedStyle(document.body).fontFamily;
      const [avatar, qr] = await Promise.all([loadImage('/avatar-syahraazly.svg'), loadQr()]);

      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, 52);
      ctx.clip();
      ctx.fillStyle = '#f6e8f0';
      ctx.fillRect(0, 0, W, H);
      const foil = ctx.createLinearGradient(0, 0, W * 1.4, H * 1.2);
      FOIL.forEach((color, index) => foil.addColorStop(index / (FOIL.length - 1), color));
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = .9;
      ctx.fillStyle = foil;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const shine = ctx.createRadialGradient(W * .42, H * .38, 0, W * .42, H * .38, W * .45);
      shine.addColorStop(0, 'rgb(255 255 255 / .7)');
      shine.addColorStop(1, 'rgb(255 255 255 / 0)');
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#2b2228';
      if (avatar) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pad + 64, pad + 64, 64, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.clip();
        ctx.drawImage(avatar, pad, pad, 128, 128);
        ctx.restore();
      }
      ctx.textAlign = 'right';
      ctx.font = `700 40px ${font}`;
      ctx.fillText(`No. ${this.code}`, W - pad, pad + 76);

      ctx.textAlign = 'left';
      ctx.font = `700 76px ${font}`;
      ctx.fillText('Syahra Zulya', pad, H - pad - 116);
      ctx.font = `700 38px ${font}`;
      ctx.fillText(TITLE, pad, H - pad - 50);
      ctx.font = `400 34px ${font}`;
      ctx.fillText(FOCUS, pad, H - pad);

      if (qr) {
        const size = 228;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.roundRect(W - pad - size, H - pad - size, size, size, 20);
        ctx.fill();
        ctx.drawImage(qr, W - pad - size + 14, H - pad - size + 14, size - 28, size - 28);
      }

      canvas.toBlob(blob => {
        this.saving = false;
        if (!blob) { this.status = 'Could not save the card. Try again.'; return; }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'syahra-zulya-card.png';
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        this.status = 'Card saved.';
      }, 'image/png');
    }
  }
};
</script>

<style scoped>
.error-main { display: flex; flex-direction: column; align-items: center; padding-bottom: 96px; text-align: center; }
.error-main h1 { margin: 36px 0 12px; color: var(--primary); font: 700 clamp(1.6rem, 4.5vw, 2.4rem)/1.2 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; letter-spacing: -.04em; }
.error-main .detail-purpose { max-width: 34em; }
.error-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 12px; margin-top: 24px; }
.error-status { min-height: 1.6em; margin-top: 8px; color: var(--muted); font-size: .8125rem; }

/* The issuer is a physical machine, so it keeps its dark plum body in both themes. */
.issuer { --card-w: min(320px, calc(100vw - 96px)); width: calc(var(--card-w) + 72px); padding: 32px 20px 0; overflow: hidden; border-radius: 22px; background: linear-gradient(#24151e, #1c1017); box-shadow: inset 0 0 0 1px rgb(237 166 197 / .14), 0 20px 40px -18px rgb(38 20 31 / .5); }
.issuer-stage { position: relative; height: calc(var(--card-w) / 1.586 + 8px); perspective: 900px; clip-path: inset(-200px -200px 0 -200px); }

/* The card starts inside the machine and rises past the slot with a small overshoot. */
.name-card { position: absolute; bottom: 8px; left: 50%; display: flex; flex-direction: column; justify-content: space-between; width: var(--card-w); aspect-ratio: 1.586; margin-left: calc(var(--card-w) / -2); padding: 16px 18px; overflow: hidden; border-radius: 14px; color: #2b2228; text-align: left; background: #f6e8f0; box-shadow: 0 1px 0 rgb(255 255 255 / .6) inset, 0 14px 28px -10px rgb(0 0 0 / .55);
  transform: translateY(105%); transform-style: preserve-3d; }
.issuer.is-issued .name-card { transform: translateY(0) rotateX(var(--rx)) rotateY(var(--ry)); transition: transform 1500ms cubic-bezier(.22, 1.2, .36, 1) 300ms; }
.issuer.is-issued .name-card:hover { transition: transform 160ms ease-out; }

/* Foil: pastel bands in the garden's pinks, lilac and mint, with a highlight that follows the pointer. */
.name-card-foil { position: absolute; inset: 0; pointer-events: none;
  background:
    radial-gradient(circle at var(--px) var(--py), rgb(255 255 255 / .7), transparent 42%),
    linear-gradient(115deg, #f7c6da 0%, #d9c8f5 12%, #c4ecdf 24%, #fde3c8 36%, #f7c6da 48%, #d9c8f5 60%, #c4ecdf 72%, #fde3c8 84%, #f7c6da 100%);
  background-size: 100% 100%, 300% 300%;
  background-position: 0 0, var(--px) var(--py);
  mix-blend-mode: multiply; opacity: .9; }
.name-card-top, .name-card-bottom { position: relative; }
.name-card-top { display: flex; align-items: center; justify-content: space-between; padding-right: 40px; font: 700 .75rem/1 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; letter-spacing: .08em; }
.name-card-top img { width: 34px; height: 34px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1px rgb(43 34 40 / .15); }
.name-card-bottom { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
.name-card-id { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.name-card-id strong { font-size: 1.125rem; letter-spacing: -.01em; }
.name-card-id > span { font-size: .75rem; line-height: 1.4; }
.name-card-id .name-card-title { font-weight: 700; }
/* Download sits on the card itself, in the top corner, so the card is what you take. */
.name-card-save { position: absolute; top: 14px; right: 14px; display: grid; place-items: center; width: 34px; height: 34px; padding: 0; border: 0; border-radius: 50%; color: #2b2228; background: rgb(255 255 255 / .75); box-shadow: 0 0 0 1px rgb(43 34 40 / .14); cursor: pointer; }
.name-card-save:hover:not(:disabled) { background: #fff; }
.name-card-save:focus-visible { outline: 2px solid #a3386a; outline-offset: 2px; }
.name-card-save:disabled { opacity: .5; cursor: progress; }
/* The QR on a white tile so phones can read it through the foil. */
.name-card-qr { flex: none; width: 60px; height: 60px; padding: 4px; border-radius: 6px; background: #fff; }

/* Slot and status light: amber while the card comes out, green once it is yours. */
.issuer-slot { position: relative; height: 34px; margin: 0 -20px; background: linear-gradient(#0e080b 0 8px, #2a1823 8px); box-shadow: inset 0 1px 0 rgb(237 166 197 / .12); }
.issuer-led { position: absolute; right: 14px; bottom: 10px; width: 6px; height: 6px; border-radius: 50%; background: #f0b24a; box-shadow: 0 0 8px #f0b24a; }
.issuer.is-issued .issuer-led { background: #6fd39a; box-shadow: 0 0 8px #6fd39a; transition: background-color 200ms 1600ms, box-shadow 200ms 1600ms; }

@media (prefers-reduced-motion: no-preference) {
  .name-card-foil { animation: foil 6s ease-in-out infinite alternate; }
}
/* The bands drift on their own; positions stay within 0-100% so the stretched gradient never shows an edge. */
@keyframes foil { from { background-position: 0 0, 0% 30%; } to { background-position: 0 0, 100% 70%; } }
.issuer.is-still .name-card { transform: none; transition: none; }
.issuer.is-still .issuer-led { transition: none; }
</style>
