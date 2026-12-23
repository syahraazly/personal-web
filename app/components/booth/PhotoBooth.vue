<template>
  <section ref="root" class="booth" :class="{ 'is-still': reduced }" aria-labelledby="booth-title">
    <div class="booth-machine">
      <p id="booth-title" class="booth-sign">syahramatics</p>
      <div class="booth-window">
        <canvas ref="preview" class="booth-preview" :width="strip.frameWidth" :height="strip.frameHeight" aria-hidden="true"></canvas>
        <pre v-if="countdown" class="booth-count" aria-hidden="true">{{ countdownArt }}</pre>
        <div class="booth-flash" :class="{ on: flash }" aria-hidden="true"></div>
        <p v-if="stage === 'start'" class="booth-hint">Four ASCII photos or four blank frames to draw on.</p>
      </div>
      <video ref="video" class="booth-video" playsinline muted aria-hidden="true"></video>
      <input ref="upload" type="file" accept="image/*" multiple hidden @change="onUpload" />
      <p class="sr-only" aria-live="assertive">{{ announcement }}</p>

      <div class="booth-controls">
        <template v-if="stage === 'start'">
          <button type="button" class="board-post" @click="openCamera">Take 4 photos</button>
          <button ref="uploadButton" type="button" class="garden-hint" @click="$refs.upload.click()">Upload photos</button>
          <button type="button" class="garden-hint" @click="drawInstead">Draw instead</button>
        </template>
        <template v-else-if="stage === 'camera'">
          <button ref="shootButton" type="button" class="board-post" @click="shoot">Start countdown</button>
          <button type="button" class="garden-hint" @click="reset">Cancel</button>
        </template>
        <p v-else-if="stage === 'shooting'" class="booth-progress">Photo {{ shot + 1 }} of 4</p>
        <p v-else-if="stage === 'developing'" class="booth-progress">Developing…</p>
        <div v-else-if="stage === 'strip'" class="booth-tools">
          <div class="tool-group" role="radiogroup" aria-label="Film">
            <button v-for="item in films" :key="item.id" ref="filmButtons" type="button" class="tool-chip" role="radio"
              :aria-checked="filmId === item.id" @click="setFilm(item.id)">{{ item.label }}</button>
          </div>
          <div class="tool-group" role="radiogroup" aria-label="Doodle colour">
            <button v-for="ink in inks" :key="ink.value" type="button" class="swatch" role="radio"
              :aria-checked="inkColor === ink.value" :aria-label="ink.label" :title="ink.label"
              :style="{ '--swatch': ink.value }" @click="inkColor = ink.value"></button>
            <button type="button" class="tool-icon-button" aria-label="Undo doodle" title="Undo doodle" :disabled="!strokeCount" @click="undo">
              <AppIcon name="mdi-undo" size="18" aria-hidden="true" />
            </button>
          </div>
          <p class="booth-note">Doodle straight on the strip.</p>
          <div class="booth-actions">
            <button type="button" class="board-post" @click="save">Save strip</button>
            <button type="button" class="garden-hint" @click="reset">Start over</button>
          </div>

          <form v-if="!hung" class="booth-hang" @submit.prevent="hang">
            <fieldset>
              <legend>Hang one photo on the line</legend>
              <div class="hang-frames">
                <label v-for="index in 4" :key="index" class="hang-frame">
                  <input v-model="hangIndex" type="radio" name="hang-frame" :value="index - 1" />
                  <canvas :ref="el => thumbs[index - 1] = el" width="214" height="160" aria-hidden="true"></canvas>
                  <span>Photo {{ index }}</span>
                </label>
              </div>
            </fieldset>
            <label class="board-name">Your name
              <input v-model="hangName" maxlength="28" autocomplete="name" required />
            </label>
            <fieldset>
              <legend>Who can see it?</legend>
              <label class="hang-choice"><input v-model="visibility" type="radio" name="hang-visibility" value="private" required />
                Just for Syahra</label>
              <label class="hang-choice"><input v-model="visibility" type="radio" name="hang-visibility" value="public" />
                OK to show on the site, after Syahra approves it</label>
            </fieldset>
            <p class="booth-note">Only this one frame is sent, as ASCII. Your original photos never leave this device.</p>
            <button type="submit" class="board-post" :disabled="!canHang">{{ hanging ? 'Hanging…' : 'Hang it' }}</button>
          </form>
          <p v-else class="booth-hung">
            {{ visibility === 'public' ? 'Sent! It will hang on the line once Syahra approves it.' : 'Sent to Syahra. Only she can see it.' }}
            <NuxtLink to="/drawboard/gallery">See the line →</NuxtLink>
          </p>
        </div>
      </div>
      <p class="board-status booth-status" role="status">{{ status }}</p>
    </div>

    <div class="booth-tray" :class="{ open: curtainOpen, out: stripOut }">
      <div class="booth-door" aria-hidden="true">
        <span class="booth-slot"></span>
        <span class="booth-curtain booth-curtain-left"></span>
        <span class="booth-curtain booth-curtain-right"></span>
      </div>
      <div class="booth-strip-wrap">
        <div class="booth-strip-inner">
          <canvas ref="strip" class="booth-strip" :class="{ drawing: stage === 'strip' }" :width="strip.width" :height="strip.height"
            data-native-cursor role="img" aria-label="Your syahramatics strip with four frames"
            @pointerdown="startStroke" @pointermove="extendStroke" @pointerup="endStroke" @pointercancel="endStroke"></canvas>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import AppIcon from '../AppIcon.vue';
import { COUNTDOWN_DIGITS, DOODLE_INKS, FILMS, STRIP, formatStripDate, frameRect, loadQr, paintDoodles, paintFrame, paintStrip, strokesForFrame, toAscii } from '../../data/boothArt';
import { hangPrint, paintStroke } from '../../data/drawboard';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const PREVIEW_INTERVAL = 80;

export default {
  name: 'PhotoBooth',
  components: { AppIcon },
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
    // Without a live camera the window shows the last photo taken, or a blank frame.
    paintWindow() {
      const last = this.frames.filter(Boolean).pop() || null;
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
      this.paintWindow();
      this.strokes = [];
      this.strokeCount = 0;
      await this.renderBase();
      if (run !== this.runId) return;
      this.curtainOpen = true;
      if (!this.reduced) await wait(700);
      if (run !== this.runId) return;
      this.stripOut = true;
      if (!this.reduced) await wait(1500);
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
        link.download = `syahramatics-${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}.png`;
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
.booth { --strip-width: min(100%, 340px); display: grid; grid-template-columns: minmax(0, 1fr) var(--strip-width); align-items: start; gap: 32px; margin-top: 32px; }
.booth-machine { display: flex; flex-direction: column; gap: 16px; padding: 16px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface); }
.booth-sign { align-self: center; padding: 2px 16px; border: 1px solid var(--control-border); border-radius: 30px; color: var(--primary); font-weight: 700; letter-spacing: .08em; }
.booth-window { position: relative; overflow: hidden; border-radius: 4px; background: #2a1823; }
.booth-preview { display: block; width: 100%; height: auto; }
.booth-video { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.booth-hint { position: absolute; inset: auto 16px 16px; color: #eda6c5; font-size: .8125rem; text-align: center; }
.booth-count { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; color: #fff8fb; font: 700 clamp(1.1rem, 4.2vw, 2.4rem)/1 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; text-shadow: 0 0 18px rgb(237 166 197 / .9); background: rgb(42 24 35 / .6); }
.booth-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; transition: opacity 260ms ease-out; }
.booth-flash.on { opacity: 1; transition: none; }
.booth-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; min-height: 44px; }
.booth-controls > .board-post, .booth-actions .board-post { display: inline-flex; align-items: center; }
.booth-progress { color: var(--muted); font-size: .875rem; }
.booth-tools { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.booth-note { color: var(--muted); font-size: .8125rem; }
.booth-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.booth-status { text-align: center; flex-basis: auto; }
.booth-hang { display: flex; flex-direction: column; align-items: stretch; gap: 14px; width: 100%; margin-top: 8px; padding-top: 16px; border-top: 1px solid var(--border); }
.booth-hang fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
.booth-hang legend { margin-bottom: 8px; font-size: .875rem; font-weight: 700; }
.booth-hang .board-name input { width: 100%; }
.booth-hang .board-post { align-self: center; }
.hang-frames { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.hang-frame { position: relative; display: flex; flex-direction: column; gap: 4px; color: var(--muted); font-size: .75rem; text-align: center; cursor: pointer; }
.hang-frame input { position: absolute; opacity: 0; pointer-events: none; }
.hang-frame canvas { display: block; width: 100%; height: auto; border: 2px solid transparent; border-radius: 4px; }
.hang-frame input:checked ~ canvas { border-color: var(--primary); }
.hang-frame input:checked ~ span { color: var(--text); font-weight: 700; }
.hang-frame input:focus-visible ~ canvas { outline: 2px solid var(--primary); outline-offset: 2px; }
.hang-choice { display: flex; align-items: flex-start; gap: 10px; min-height: 36px; padding: 4px 0; font-size: .875rem; cursor: pointer; }
.hang-choice input { margin-top: .45em; accent-color: var(--primary); }
.booth-hung { width: 100%; margin-top: 8px; padding-top: 16px; border-top: 1px solid var(--border); text-align: center; font-size: .875rem; }
.booth-hung a { color: var(--primary); text-decoration: underline; text-underline-offset: 5px; }
@media (max-width: 400px) { .hang-frames { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

.booth-tray { position: relative; }
.booth-door { position: relative; display: block; height: 56px; overflow: hidden; border: 1px solid var(--border); border-radius: 6px 6px 0 0; background: #191519; }
.booth-slot { position: absolute; left: 10%; right: 10%; bottom: 10px; height: 6px; border-radius: 3px; background: #000; box-shadow: inset 0 1px 2px rgb(255 255 255 / .12); }
.booth-curtain { position: absolute; top: 0; bottom: 0; width: 50.5%; background: repeating-linear-gradient(90deg, #a3386a 0 10px, #81244f 10px 18px); transition: transform 700ms var(--motion-ease-out); }
.booth-curtain-left { left: 0; transform-origin: left center; }
.booth-curtain-right { right: 0; transform-origin: right center; }
.booth-tray.open .booth-curtain { transform: scaleX(.12); }
.booth-strip-wrap { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 1500ms cubic-bezier(.3, .7, .2, 1); }
.booth-tray.out .booth-strip-wrap { grid-template-rows: 1fr; }
.booth-strip-inner { min-height: 0; overflow: hidden; padding-inline: 8%; }
.booth-strip { display: block; width: 100%; height: auto; transform: translateY(-40%); transition: transform 1500ms cubic-bezier(.3, .7, .2, 1); box-shadow: 0 10px 28px rgb(38 20 31 / .22); touch-action: pan-y; }
.booth-tray.out .booth-strip { transform: none; }
.booth-strip.drawing { touch-action: none; cursor: crosshair; }

.booth.is-still .booth-curtain, .booth.is-still .booth-strip-wrap, .booth.is-still .booth-strip, .booth.is-still .booth-flash { transition: none; }

@media (max-width: 760px) {
  .booth { grid-template-columns: 1fr; gap: 20px; }
  .booth-tray { width: var(--strip-width); margin-inline: auto; }
  .booth-machine { padding: 12px; }
}
</style>
