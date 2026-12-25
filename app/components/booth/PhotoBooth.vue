<template>
  <section ref="root" class="booth" :class="{ 'is-still': reduced, 'is-live': stage === 'shooting' || stage === 'developing' }" aria-labelledby="booth-title">
    <div class="booth-machine">
      <p class="booth-marquee" aria-hidden="true">{{ bulbs }}</p>
      <h2 id="booth-title" class="booth-sign">retromatics<span>by syahraazly</span></h2>
      <p class="booth-marquee" aria-hidden="true">{{ bulbs }}</p>
      <div class="booth-window">
        <canvas ref="preview" class="booth-preview" :width="strip.frameWidth" :height="strip.frameHeight" aria-hidden="true"></canvas>
        <pre v-if="countdown" class="booth-count" aria-hidden="true">{{ countdownArt }}</pre>
        <div class="booth-flash" :class="{ on: flash }" aria-hidden="true"></div>
      </div>
      <p class="booth-caption">{{ caption }}</p>
      <video ref="video" class="booth-video" playsinline muted aria-hidden="true"></video>
      <input ref="upload" type="file" accept="image/*" multiple hidden @change="onUpload" />
      <p class="sr-only" aria-live="assertive">{{ announcement }}</p>

      <div class="booth-controls">
        <template v-if="stage === 'start'">
          <button type="button" class="key is-primary" @click="openCamera">Take 4 photos</button>
          <button ref="uploadButton" type="button" class="key" @click="$refs.upload.click()">Upload photos</button>
          <button type="button" class="key" @click="drawInstead">Draw instead</button>
        </template>
        <template v-else-if="stage === 'camera'">
          <button ref="shootButton" type="button" class="key is-primary" @click="shoot">Start countdown</button>
          <button type="button" class="key" @click="reset">Cancel</button>
        </template>
        <!-- Fills in step with the strip feeding out of the slot, like a receipt printer's progress. -->
        <div v-else-if="stage === 'developing' && !reduced" class="booth-printing" aria-hidden="true">
          <span class="booth-printing-label">Printing your strip</span>
          <span class="booth-printing-fill"><span class="booth-printing-label">Printing your strip</span></span>
        </div>
        <div v-else-if="stage === 'strip'" class="booth-tools">
          <div class="booth-row" role="radiogroup" aria-label="Film">
            <span class="booth-label" aria-hidden="true">film</span>
            <button v-for="item in films" :key="item.id" ref="filmButtons" type="button" class="tool-chip" role="radio"
              :aria-checked="filmId === item.id" @click="setFilm(item.id)">{{ item.label }}</button>
          </div>
          <div class="booth-row" role="radiogroup" aria-label="Doodle colour">
            <span class="booth-label" aria-hidden="true">ink</span>
            <button v-for="ink in inks" :key="ink.value" type="button" class="swatch" role="radio"
              :aria-checked="inkColor === ink.value" :aria-label="ink.label" :title="ink.label"
              :style="{ '--swatch': ink.value }" @click="inkColor = ink.value"></button>
            <button type="button" class="key is-small" aria-label="Undo doodle" :disabled="!strokeCount" @click="undo">undo</button>
          </div>
          <div class="booth-row">
            <button type="button" class="key is-primary" @click="save">Save strip</button>
            <button type="button" class="key" @click="reset">Start over</button>
          </div>
        </div>
      </div>
      <p class="board-status booth-status" role="status">{{ status }}</p>
    </div>

    <div class="booth-tray" :class="{ open: curtainOpen, out: stripOut }">
      <div class="booth-door" aria-hidden="true">
        <span class="booth-curtain booth-curtain-left">{{ pleats }}</span>
        <span class="booth-curtain booth-curtain-right">{{ pleats }}</span>
        <span class="booth-slot"></span>
      </div>
      <p v-if="!stripOut" class="booth-out">Your strip comes out here.</p>
      <div class="booth-strip-wrap">
        <div class="booth-strip-inner">
          <canvas ref="strip" class="booth-strip" :class="{ drawing: stage === 'strip' }" :width="strip.width" :height="strip.height"
            data-native-cursor role="img" aria-label="Your retromatics strip with four frames"
            @pointerdown="startStroke" @pointermove="extendStroke" @pointerup="endStroke" @pointercancel="endStroke"></canvas>
        </div>
      </div>
    </div>

    <!-- The hang form reads like the back of a print: pick a frame, sign it, choose who sees it. -->
    <form v-if="stage === 'strip' && !hung" class="booth-hang" @submit.prevent="hang">
      <fieldset>
        <legend>Hang one frame on the line</legend>
        <div class="hang-frames">
          <label v-for="index in 4" :key="index" class="hang-frame">
            <input v-model="hangIndex" type="radio" name="hang-frame" :value="index - 1" />
            <canvas :ref="el => thumbs[index - 1] = el" width="214" height="160" aria-hidden="true"></canvas>
            <span>{{ index }}</span>
          </label>
        </div>
      </fieldset>
      <label class="hang-sign">
        <input v-model="hangName" maxlength="28" autocomplete="name" required placeholder="Your name" />
        <span>signed</span>
      </label>
      <fieldset>
        <legend>Who sees it</legend>
        <label class="hang-choice"><input v-model="visibility" type="radio" name="hang-visibility" value="private" required /> Only Syahra</label>
        <label class="hang-choice"><input v-model="visibility" type="radio" name="hang-visibility" value="public" /> The gallery, for everyone</label>
      </fieldset>
      <p class="hang-note">Only this frame is sent, as ASCII. The photos themselves stay on your device.</p>
      <button type="submit" class="key is-primary hang-submit" :disabled="!canHang">{{ hanging ? 'Hanging…' : 'Hang it' }}</button>
    </form>
    <p v-else-if="stage === 'strip' && hung" class="booth-hung">
      {{ visibility === 'public' ? 'Sent. It’s on the line in the gallery now.' : 'Sent. Only Syahra will see it.' }}
      <NuxtLink to="/drawboard/gallery">Open the gallery</NuxtLink>
    </p>
  </section>
</template>

<script>
import { COUNTDOWN_DIGITS, DOODLE_INKS, FILMS, STRIP, formatStripDate, frameRect, lensAscii, loadQr, paintDoodles, paintFrame, paintStrip, strokesForFrame, toAscii } from '../../data/boothArt';
import { hangPrint, paintStroke } from '../../data/drawboard';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const PREVIEW_INTERVAL = 80;
// The strip feeds out in four pushes with short pauses; keep in step with the feed keyframes.
const FEED = 2400;

export default {
  name: 'PhotoBooth',
  data() {
    return {
      strip: STRIP, films: FILMS, inks: DOODLE_INKS,
      stage: 'start', filmId: FILMS[0].id, inkColor: DOODLE_INKS[2].value,
      countdown: 0, flash: false, shot: 0, curtainOpen: false, stripOut: false,
      strokeCount: 0, status: '', announcement: '', reduced: false,
      hangIndex: 0, hangName: '', visibility: null, hanging: false, hung: false
    };
  },
  computed: {
    film() { return FILMS.find(item => item.id === this.filmId); },
    countdownArt() { return COUNTDOWN_DIGITS[this.countdown].join('\n'); },
    // Marquee bulbs and curtain pleats are plain characters, like everything else in the booth.
    bulbs: () => 'o · '.repeat(40),
    pleats: () => '¦'.repeat(900),
    caption() {
      return {
        start: 'Four frames per strip. Photos never leave your device.',
        camera: 'Find your angle, then start the countdown.',
        shooting: `Frame ${this.shot + 1} of 4`,
        developing: 'Your strip is coming out of the slot.',
        strip: 'Doodle right on the strip, then save it or hang a frame.'
      }[this.stage];
    },
    canHang() { return !this.hanging && this.hangName.trim().length > 0 && !!this.visibility; }
  },
  created() {
    // Media, timers and drawing state stay outside Vue's reactivity.
    this.stream = null;
    this.frames = [null, null, null, null];
    this.strokes = [];
    this.current = null;
    this.previewId = null;
    this.visible = true;
    this.runId = 0;
    this.date = formatStripDate();
    this.thumbs = [];
  },
  mounted() {
    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = this.motionQuery.matches;
    this.motionQuery.addEventListener('change', this.onMotion);
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible) this.startPreview();
    });
    this.observer.observe(this.$refs.root);
    document.addEventListener('visibilitychange', this.onVisibility);
    window.addEventListener('pagehide', this.stopCamera);
    this.previewCtx = this.$refs.preview.getContext('2d');
    this.paintWindow();
  },
  beforeUnmount() {
    this.runId++;
    this.stopCamera();
    this.observer.disconnect();
    this.motionQuery.removeEventListener('change', this.onMotion);
    document.removeEventListener('visibilitychange', this.onVisibility);
    window.removeEventListener('pagehide', this.stopCamera);
  },
  methods: {
    onMotion(event) { this.reduced = event.matches; },
    // Without a live camera the window shows the last photo taken, the lens, or a blank frame.
    paintWindow() {
      // Before any photo exists the window shows the lens.
      const last = this.frames.filter(Boolean).pop() || (this.stage === 'start' ? lensAscii() : null);
      paintFrame(this.previewCtx, { x: 0, y: 0, w: STRIP.frameWidth, h: STRIP.frameHeight }, last, this.film);
    },

    async openCamera() {
      this.status = '';
      if (!navigator.mediaDevices?.getUserMedia) {
        this.cameraFailed('This browser cannot open a camera.');
        return;
      }
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } }, audio: false
        });
      } catch (error) {
        this.cameraFailed(error.name === 'NotAllowedError' ? 'Camera access was blocked.' : 'No camera was available.');
        return;
      }
      const video = this.$refs.video;
      video.srcObject = this.stream;
      await video.play().catch(() => {});
      this.stage = 'camera';
      this.announcement = 'Camera on. Start the countdown when you are ready.';
      this.startPreview();
      this.$nextTick(() => this.$refs.shootButton?.focus());
    },
    cameraFailed(reason) {
      this.stopCamera();
      this.status = `${reason} You can upload photos instead.`;
      this.$nextTick(() => this.$refs.uploadButton?.focus());
    },
    stopCamera() {
      this.stopPreview();
      if (this.stream) this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
      if (this.$refs.video) this.$refs.video.srcObject = null;
    },
    onVisibility() {
      if (!document.hidden) { this.startPreview(); return; }
      if (!this.stream) return;
      // Never leave the camera running in a background tab.
      this.reset();
      this.status = 'The camera turned off while this page was hidden.';
    },

    startPreview() {
      if (this.previewId !== null || !this.stream || !this.visible || document.hidden) return;
      let last = 0;
      const tick = now => {
        if (!this.stream || !this.visible || document.hidden) { this.previewId = null; return; }
        this.previewId = requestAnimationFrame(tick);
        if (now - last < PREVIEW_INTERVAL) return;
        last = now;
        const video = this.$refs.video;
        if (video.readyState < 2) return;
        const text = toAscii(video, video.videoWidth, video.videoHeight, true);
        paintFrame(this.previewCtx, { x: 0, y: 0, w: STRIP.frameWidth, h: STRIP.frameHeight }, text, this.film);
      };
      this.previewId = requestAnimationFrame(tick);
    },
    stopPreview() {
      if (this.previewId !== null) cancelAnimationFrame(this.previewId);
      this.previewId = null;
    },

    async shoot() {
      const run = ++this.runId;
      const video = this.$refs.video;
      this.stage = 'shooting';
      this.frames = [null, null, null, null];
      for (let index = 0; index < 4; index++) {
        this.shot = index;
        for (const count of [3, 2, 1]) {
          this.countdown = count;
          this.announcement = `Photo ${index + 1}. ${count}`;
          await wait(this.reduced ? 600 : 750);
          if (run !== this.runId) return;
        }
        this.countdown = 0;
        this.frames[index] = toAscii(video, video.videoWidth, video.videoHeight, true);
        if (!this.reduced) {
          this.flash = true;
          await wait(140);
          this.flash = false;
        }
        await wait(this.reduced ? 300 : 650);
        if (run !== this.runId) return;
      }
      this.stopCamera();
      this.announcement = 'All four photos taken.';
      await this.develop(run);
    },

    async onUpload(event) {
      const files = Array.from(event.target.files || []).slice(0, 4);
      event.target.value = '';
      if (!files.length) return;
      this.stopCamera();
      const run = ++this.runId;
      this.status = '';
      let texts;
      try {
        texts = await Promise.all(files.map(this.fileToAscii));
      } catch (error) {
        this.status = 'One of those files could not be read as an image.';
        return;
      }
      if (run !== this.runId) return;
      // Fewer than four uploads repeat so every frame is filled.
      this.frames = [0, 1, 2, 3].map(index => texts[index % texts.length]);
      await this.develop(run);
    },
    async fileToAscii(file) {
      if (!file.type.startsWith('image/')) throw new Error('Not an image');
      const url = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        return toAscii(image, image.naturalWidth, image.naturalHeight);
      } finally {
        URL.revokeObjectURL(url);
      }
    },
    drawInstead() {
      this.stopCamera();
      this.frames = [null, null, null, null];
      this.develop(++this.runId);
    },

    async develop(run) {
      this.stage = 'developing';
      this.announcement = 'Printing your strip.';
      this.paintWindow();
      this.strokes = [];
      this.strokeCount = 0;
      await this.renderBase();
      if (run !== this.runId) return;
      this.curtainOpen = true;
      if (!this.reduced) await wait(700);
      if (run !== this.runId) return;
      this.stripOut = true;
      if (!this.reduced) await wait(FEED);
      if (run !== this.runId) return;
      this.stage = 'strip';
      this.announcement = 'Your strip is ready. Pick a film, doodle, save it, or hang one photo.';
      this.$nextTick(() => {
        this.paintThumbs();
        this.$refs.filmButtons?.[0]?.focus({ preventScroll: true });
      });
    },
    async renderBase() {
      const qr = await loadQr();
      if (!this.base) {
        this.base = document.createElement('canvas');
        this.base.width = STRIP.width;
        this.base.height = STRIP.height;
      }
      paintStrip(this.base.getContext('2d'), { frames: this.frames, film: this.film, date: this.date, qr });
      this.redrawStrip();
    },
    redrawStrip() {
      const ctx = this.$refs.strip.getContext('2d');
      ctx.clearRect(0, 0, STRIP.width, STRIP.height);
      ctx.drawImage(this.base, 0, 0);
      paintDoodles(ctx, this.strokes);
      if (this.current) paintStroke(ctx, this.current);
      else this.paintThumbs();
    },
    paintThumbs() {
      this.thumbs.forEach((thumb, index) => {
        if (!thumb) return;
        const rect = frameRect(index);
        thumb.getContext('2d').drawImage(this.$refs.strip, rect.x, rect.y, rect.w, rect.h, 0, 0, thumb.width, thumb.height);
      });
    },
    async hang() {
      if (!this.canHang) return;
      this.hanging = true;
      this.status = '';
      try {
        await hangPrint({
          name: this.hangName.trim(),
          film: this.filmId,
          ascii: this.frames[this.hangIndex],
          doodle: strokesForFrame(this.strokes, this.hangIndex),
          visibility: this.visibility
        });
        this.hung = true;
        this.announcement = 'Your photo was sent.';
      } catch (error) {
        this.status = error.message;
      } finally {
        this.hanging = false;
      }
    },
    setFilm(id) {
      this.filmId = id;
      if (this.stage === 'strip') this.renderBase();
    },

    point(event) {
      const rect = this.$refs.strip.getBoundingClientRect();
      return [
        Math.round((event.clientX - rect.left) / rect.width * STRIP.width),
        Math.round((event.clientY - rect.top) / rect.height * STRIP.height)
      ];
    },
    startStroke(event) {
      if (this.stage !== 'strip' || event.button !== 0 || this.current) return;
      event.preventDefault();
      this.$refs.strip.setPointerCapture(event.pointerId);
      this.current = { p: 0, c: this.inkColor, s: 9, d: this.point(event) };
      this.redrawStrip();
    },
    extendStroke(event) {
      if (!this.current) return;
      const d = this.current.d;
      const events = event.getCoalescedEvents ? event.getCoalescedEvents() : [];
      (events.length ? events : [event]).forEach(sample => {
        const [x, y] = this.point(sample);
        if (Math.hypot(x - d[d.length - 2], y - d[d.length - 1]) >= 2) d.push(x, y);
      });
      this.redrawStrip();
    },
    endStroke() {
      if (!this.current) return;
      this.strokes.push(this.current);
      this.current = null;
      this.strokeCount = this.strokes.length;
      this.redrawStrip();
    },
    undo() {
      this.strokes.pop();
      this.strokeCount = this.strokes.length;
      this.redrawStrip();
    },

    save() {
      this.$refs.strip.toBlob(blob => {
        if (!blob) { this.status = 'Could not save the strip. Try again.'; return; }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const today = new Date();
        const pad = value => String(value).padStart(2, '0');
        link.download = `retromatics-${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}.png`;
        link.click();
        // Large ASCII strips can take a moment to write; revoking too early cuts the download.
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        this.status = 'Strip saved.';
      }, 'image/png');
    },
    reset() {
      this.runId++;
      this.stopCamera();
      this.stage = 'start';
      this.frames = [null, null, null, null];
      this.strokes = [];
      this.strokeCount = 0;
      this.countdown = 0;
      this.flash = false;
      this.curtainOpen = false;
      this.stripOut = false;
      this.status = '';
      this.hangIndex = 0;
      this.visibility = null;
      this.hung = false;
      this.paintWindow();
    }
  },
  watch: {
    filmId() { if (!this.stream) this.paintWindow(); }
  }
};
</script>

<style scoped>
/* The booth takes the page's theme: a pale pink machine by day, plum at night. Its viewfinder stays
   a dark screen in both, and the prints and the hang form stay paper. */
.booth { --plum: #2a1823; --plum-deep: #1c1017; --bulb: #eda6c5; --cream: #f8f0dc; --ink: #2b2228;
  --booth-body: #f6e3eb; --booth-edge: rgb(163 56 106 / .22); --booth-text: #3a2c33; --booth-title: #2b2228;
  --booth-soft: rgb(58 44 51 / .74); --booth-faint: rgb(58 44 51 / .56); --booth-accent: #a3386a; --booth-chip-on: rgb(163 56 106 / .1);
  --booth-curtain: #eab0c8; --booth-pleat: #c4618f; --booth-slot: #3a2c33; --booth-on-accent: #fff8fb;
  display: grid; grid-template-columns: minmax(0, 1fr) min(100%, 300px); align-items: start; gap: 28px 32px; margin-top: 28px; }
.booth-machine { min-width: 0; display: flex; flex-direction: column; gap: 14px; padding: 20px 20px 18px; border-radius: 14px 14px 4px 4px; color: var(--booth-text); background: var(--booth-body); box-shadow: inset 0 0 0 1px var(--booth-edge); }

.booth-marquee { overflow: hidden; color: var(--booth-accent); font-size: .75rem; letter-spacing: .2em; line-height: 1; white-space: nowrap; text-align: center; opacity: .55; }
.booth-sign { display: flex; flex-direction: column; align-items: center; color: var(--booth-title); font-size: clamp(1.6rem, 4vw, 2.2rem); font-weight: 700; letter-spacing: -.02em; line-height: 1.05; }
.booth-sign span { margin-top: 4px; color: var(--booth-accent); font-size: .8rem; font-weight: 400; letter-spacing: .14em; }

.booth-window { position: relative; overflow: hidden; border-radius: 3px; background: var(--plum-deep); box-shadow: 0 0 0 6px var(--plum-deep), 0 0 0 7px rgb(237 166 197 / .25); margin: 6px 7px 0; }
.booth-preview { display: block; width: 100%; height: auto; }
.booth-video { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.booth-count { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; color: #fff8fb; background: rgb(28 16 23 / .6); font: 700 clamp(1.1rem, 4.2vw, 2.4rem)/1 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; }
.booth-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; transition: opacity 260ms ease-out; }
.booth-flash.on { opacity: 1; transition: none; }
.booth-caption { color: var(--booth-soft); font-size: .8125rem; text-align: center; }

.booth-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 10px; min-height: 44px; }
.booth-tools { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; }
.booth-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px 10px; }
.booth-label { min-width: 3.5ch; color: var(--booth-faint); font-size: .75rem; }
.booth-status { min-height: 0; color: var(--booth-accent); text-align: center; flex-basis: auto; }

/* The shared [ key ] buttons, recoloured for the booth's body. */
.booth-machine { --key-text: var(--booth-text); --key-mark: var(--booth-accent); --key-fill: var(--booth-accent); --key-on-fill: var(--booth-on-accent);
  --key-bg: transparent; --key-bg-hover: var(--booth-chip-on); }

.booth-machine :deep(.tool-chip) { min-height: 36px; color: var(--booth-soft); border-radius: 3px; }
.booth-machine :deep(.tool-chip[aria-checked="true"]) { color: var(--booth-title); border-color: var(--booth-accent); background: var(--booth-chip-on); }
.booth-machine :deep(.swatch) { width: 22px; height: 22px; border-radius: 3px; border-color: var(--booth-faint); }
.booth-machine :deep(.swatch[aria-checked="true"]) { outline-color: var(--booth-accent); }

/* Output tray: a slot behind a curtain typed out of pleat characters. */
.booth-tray { position: relative; }
.booth-door { position: relative; display: block; height: 64px; overflow: hidden; border-radius: 10px 10px 0 0; background: var(--booth-body); box-shadow: inset 0 0 0 1px var(--booth-edge); }
.booth-slot { position: absolute; left: 12%; right: 12%; bottom: 12px; height: 6px; border-radius: 3px; background: var(--booth-slot); }
.booth-curtain { position: absolute; z-index: 1; top: 0; bottom: 0; width: 50.5%; overflow: hidden; padding: 0 2px; color: var(--booth-pleat); background: var(--booth-curtain); font-size: 12px; line-height: .85; letter-spacing: -.12em; word-break: break-all; transition: transform 700ms var(--motion-ease-out); }
.booth-curtain-left { left: 0; transform-origin: left center; }
.booth-curtain-right { right: 0; transform-origin: right center; }
.booth-tray.open .booth-curtain { transform: scaleX(.1); }
.booth-out { margin-top: 10px; color: var(--muted); font-size: .8125rem; text-align: center; }
.booth-strip-wrap { display: grid; grid-template-rows: 0fr; }
.booth-tray.out .booth-strip-wrap { grid-template-rows: 1fr; animation: feed-rows 2400ms cubic-bezier(.3, .7, .2, 1) both; }
.booth-strip-inner { min-height: 0; overflow: hidden; padding-inline: 9%; }
.booth-strip { display: block; width: 100%; height: auto; translate: 0 -40%; transform-origin: 50% 0; box-shadow: 0 10px 24px rgb(38 20 31 / .28); touch-action: pan-y; }
/* Once it is all out, the strip swings a little from the slot, like paper hanging off a printer. */
.booth-tray.out .booth-strip { translate: none; animation: feed-slide 2400ms cubic-bezier(.3, .7, .2, 1) both, sway 900ms ease-out 2400ms; }
/* A thermal printer pushes paper in bursts, so the feed moves in four steps with a pause between. */
@keyframes feed-rows { 0% { grid-template-rows: 0fr; } 18%, 30% { grid-template-rows: .22fr; } 48%, 60% { grid-template-rows: .5fr; } 78%, 88% { grid-template-rows: .8fr; } 100% { grid-template-rows: 1fr; } }
@keyframes feed-slide { 0% { translate: 0 -40%; } 18%, 30% { translate: 0 -31%; } 48%, 60% { translate: 0 -20%; } 78%, 88% { translate: 0 -8%; } 100% { translate: none; } }
@keyframes sway { 0% { rotate: 0deg; } 30% { rotate: 1.6deg; } 60% { rotate: -.9deg; } 85% { rotate: .3deg; } 100% { rotate: 0deg; } }

/* Printing progress: a cream pill that fills with the booth's pink, dithered at the leading edge. The label is
   drawn twice, ink on cream and cream on pink, so it stays readable where the fill crosses it. */
.booth-printing { position: relative; container-type: inline-size; width: min(100%, 240px); height: 36px; overflow: hidden; border-radius: 18px; background: var(--cream); }
.booth-printing-label { position: absolute; inset: 0; display: grid; place-items: center; width: 100cqw; color: var(--ink); font-size: .8125rem; font-weight: 700; white-space: nowrap; }
.booth-printing-fill { position: absolute; inset: 0 auto 0 0; width: 0; overflow: hidden;
  background: linear-gradient(#a3386a, #a3386a) left / calc(100% - 22px) 100% no-repeat, radial-gradient(circle, #a3386a 1.1px, transparent 1.5px) 0 0 / 4px 4px;
  animation: printing 3100ms linear forwards; }
.booth-printing-fill .booth-printing-label { color: var(--cream); }
/* The curtain opens first (700ms), then the fill keeps pace with the four feed steps. */
@keyframes printing { 0% { width: 0; } 22.6% { width: 6%; } 36.5%, 45.8% { width: 28%; } 59.7%, 69% { width: 56%; } 83%, 90.7% { width: 84%; } 100% { width: 100%; } }
.booth-strip.drawing { touch-action: none; cursor: crosshair; }

/* Marquee bulbs only chase while the booth is busy, then settle. */
@media (prefers-reduced-motion: no-preference) {
  .booth.is-live .booth-marquee { opacity: 1; animation: bulbs 900ms steps(2, jump-none) infinite; }
}
@keyframes bulbs { to { text-indent: -2ch; } }

/* The back of the print. */
.booth-hang { grid-column: 1; display: grid; gap: 16px; padding: 20px 22px 22px; border-radius: 2px; color: var(--ink); background: var(--cream); box-shadow: 0 1px 1px rgb(39 21 4 / .14), 0 10px 24px -8px rgb(55 35 9 / .3); }
.booth-hang fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
.booth-hang legend { margin-bottom: 8px; font-size: .875rem; font-weight: 700; }
.hang-frames { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.hang-frame { position: relative; display: flex; flex-direction: column; align-items: center; gap: 2px; color: #6f5b4b; font-size: .75rem; cursor: pointer; }
.hang-frame input { position: absolute; opacity: 0; pointer-events: none; }
.hang-frame canvas { display: block; width: 100%; height: auto; outline: 2px solid transparent; outline-offset: 2px; }
.hang-frame input:checked ~ canvas { outline-color: #a3386a; }
.hang-frame input:checked ~ span { color: var(--ink); font-weight: 700; }
.hang-frame input:focus-visible ~ canvas { outline: 2px dashed #a3386a; }
.hang-sign { display: flex; flex-direction: column; gap: 2px; }
.hang-sign input { min-height: 44px; padding: 0 2px; border: 0; border-bottom: 1.5px solid var(--ink); color: var(--ink); background: transparent; font-size: 1.05rem; }
.hang-sign input::placeholder { color: #8a7768; }
.hang-sign input:focus-visible { outline: 2px solid #a3386a; outline-offset: 4px; }
.hang-sign span { color: #6f5b4b; font-size: .75rem; }
.hang-choice { display: flex; align-items: flex-start; gap: 10px; min-height: 36px; padding: 4px 0; font-size: .875rem; cursor: pointer; }
.hang-choice input { margin-top: .4em; accent-color: #a3386a; }
.hang-note { color: #6f5b4b; font-size: .8125rem; }
.booth-hang { --key-mark: #a3386a; --key-fill: var(--ink); --key-on-fill: var(--cream); --key-bg: transparent; --key-line: rgb(43 34 40 / .3); }
.hang-submit { justify-self: start; }
.booth-hung { grid-column: 1; padding: 16px 20px; border-radius: 2px; color: var(--ink); background: var(--cream); font-size: .875rem; }
.booth-hung a { color: #a3386a; text-decoration: underline; text-underline-offset: 4px; }

.booth.is-still .booth-curtain, .booth.is-still .booth-flash { transition: none; }
.booth.is-still .booth-strip-wrap, .booth.is-still .booth-strip { animation: none; }

@media (max-width: 760px) {
  .booth { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .booth-tray { width: min(100%, 300px); margin-inline: auto; }
  .booth-machine { padding: 16px 12px 14px; }
  .booth-hang { grid-column: auto; padding: 18px 16px; }
  .booth-hung { grid-column: auto; }
}
@media (max-width: 400px) { .hang-frames { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>

<style>
/* At night the booth goes back to plum, with pink lights and a darker curtain. */
:root[data-theme="dark"] .booth {
  --booth-body: #2a1823; --booth-edge: rgb(237 166 197 / .18); --booth-text: #f5e9ef; --booth-title: #fff1f6;
  --booth-soft: rgb(245 233 239 / .78); --booth-faint: rgb(245 233 239 / .6); --booth-accent: #eda6c5; --booth-chip-on: rgb(237 166 197 / .14);
  --booth-curtain: #5c1f3d; --booth-pleat: #d9558f; --booth-slot: #000; --booth-on-accent: #2a1823;
}
</style>
