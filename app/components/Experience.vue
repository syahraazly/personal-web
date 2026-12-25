<template>
  <section id="experience" class="experience section" aria-labelledby="experience-heading">
    <div class="section-label">
      <h2 id="experience-heading">Experience</h2>
    </div>
    <!-- One card per role: the company's logo typed out in ASCII, like the lily behind the page,
         over a plum panel with the role. The logo reshuffles when the card is pointed at, and a click
         anywhere on the card turns it over to the work itself. -->
    <ol class="xp-cards" aria-label="Work history">
      <li v-for="(job, index) in jobs" :key="job.company" class="xp-card" @pointerenter="shuffle(index)">
        <div class="xp-flip" :class="{ 'is-flipped': openJobs.includes(index) }">
          <div class="xp-face xp-front" :inert="openJobs.includes(index)">
            <pre class="xp-art" aria-hidden="true">{{ art[index] }}</pre>
            <div class="xp-panel">
              <h3 class="xp-company">{{ job.company }}</h3>
              <p class="xp-role">{{ job.role }}</p>
              <p class="xp-when">{{ job.period }} · {{ duration(job.period) }}</p>
            </div>
            <button :ref="el => moreButtons[index] = el" type="button" class="xp-turn" :aria-expanded="String(openJobs.includes(index))"
              :aria-controls="`job-${index}`" :aria-label="`${job.company}: show the work`" @click="toggle(index, $event)" @focus="shuffle(index)"></button>
          </div>
          <div :id="`job-${index}`" class="xp-face xp-back" :inert="!openJobs.includes(index)">
            <p class="xp-back-label">{{ job.company }}</p>
            <ul class="xp-points">
              <li v-for="point in job.points" :key="point">{{ point }}</li>
            </ul>
            <button :ref="el => backButtons[index] = el" type="button" class="xp-turn" :aria-label="`${job.company}: turn the card back`" @click="toggle(index, $event)"></button>
          </div>
        </div>
      </li>
    </ol>

    <div class="section-label section-block">
      <h3 id="education-heading">Education</h3>
    </div>
    <!-- Each school is a seed packet: what was sown, when, and when it was (or will be) harvested.
         A finished school shows an open flower, the degree under way a bud. Opening a packet slides
         out what is inside: the graduation photo, or for the degree still growing, its seeds. -->
    <ol class="edu-packets" aria-labelledby="education-heading">
      <li v-for="(school, index) in schools" :key="school.name" class="edu-packet" :class="{ 'is-open': openPackets.includes(index) }"
        :style="{ '--tilt': `${index ? 1 : -1.2}deg` }">
        <p class="edu-band" aria-hidden="true"><span>Seeds</span><span>No. {{ String(index + 1).padStart(2, '0') }}</span></p>
        <div :id="`packet-${index}`" class="edu-inside" :aria-hidden="openPackets.includes(index) ? undefined : 'true'">
          <div class="edu-inside-inner">
            <figure v-if="school.photo" class="edu-print">
              <img :src="school.photo.src" :alt="school.photo.alt" :width="school.photo.width" :height="school.photo.height" loading="lazy" />
              <figcaption>{{ school.photo.caption }}</figcaption>
            </figure>
            <div v-else class="edu-seeds">
              <pre aria-hidden="true">{{ seeds }}</pre>
              <p>Still growing. Photo at harvest.</p>
            </div>
          </div>
        </div>
        <div class="edu-body">
          <div class="edu-art">
            <pre class="edu-flower" aria-hidden="true">{{ flowers[school.stage] }}</pre>
            <CompanyMark :item="school" />
          </div>
          <h4 class="edu-name">{{ school.name }}</h4>
          <p class="edu-program">{{ school.program }}</p>
          <dl class="edu-dates">
            <div><dt>Sown</dt><dd>{{ school.period.split(' - ')[0] }}</dd></div>
            <div><dt>{{ school.stage === 'bloom' ? 'Harvested' : 'Harvest' }}</dt><dd>{{ school.stage === 'bloom' ? school.period.split(' - ')[1] : 'soon' }}</dd></div>
          </dl>
          <p class="edu-note">{{ school.note }}</p>
        </div>
        <button type="button" class="edu-open" :aria-expanded="String(openPackets.includes(index))" :aria-controls="`packet-${index}`"
          :aria-label="`${openPackets.includes(index) ? 'Close' : 'Open'} the ${school.name} packet`" @click="togglePacket(index)"></button>
      </li>
    </ol>
    <p class="section-body xp-engineering"><strong>What I bring from engineering.</strong> I can discuss implementation with developers, recognize dependencies, and connect a product decision to the work it creates.</p>

    <section class="section-block" aria-labelledby="volunteer-heading">
      <div class="section-label">
        <h2 id="volunteer-heading">Volunteering</h2>
      </div>
      <p class="section-body">I support event operations and help participants throughout workshops.</p>
      <VolunteerDeck :events="volunteerEvents" />
      <dl class="term-rows volunteer-duties">
        <div>
          <dt>Registration</dt>
          <dd>Helped participants check in and receive merchandise, confirmed attendance, and assisted with meal voucher claims. I also contributed to web development for registration.</dd>
        </div>
        <div>
          <dt>Facilitation</dt>
          <dd>Helped participants troubleshoot issues, redeem vouchers, and get answers to their questions throughout sessions.</dd>
        </div>
      </dl>
    </section>
  </section>
</template>

<script>
import CompanyMark from './CompanyMark.vue';
import VolunteerDeck from './VolunteerDeck.vue';

// The logo art: a grid of characters, light to dark, with a dithered glow around the logo so the
// card reads as printed rather than pasted.
const COLS = 96;
const ROWS = 34;
const RAMP = ' .:-=+*#%@';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(value => (value + .5) / 16);
const loadImage = src => new Promise(resolve => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = src;
});
// Each cell samples a 3x5 patch, the shape of one monospace character, so the logo keeps its proportions.
function logoArt(image) {
  const width = COLS * 3, height = ROWS * 5;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (image) {
    const scale = Math.min(width * .5 / image.width, height * .8 / image.height);
    const w = image.width * scale, h = image.height * scale;
    ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  }
  const { data } = ctx.getImageData(0, 0, width, height);
  const inks = new Float32Array(COLS * ROWS);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      let ink = 0;
      for (let y = row * 5; y < row * 5 + 5; y++) {
        for (let x = col * 3; x < col * 3 + 3; x++) {
          const i = (y * width + x) * 4;
          const light = (data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722) / 255;
          ink += data[i + 3] / 255 * (1 - light);
        }
      }
      inks[row * COLS + col] = ink / 15;
    }
  }
  // Stretch each logo so its darkest part prints solid; a thin red wordmark reads as well as a black one.
  const strongest = Math.max(.2, ...inks);
  const lines = [];
  for (let row = 0; row < ROWS; row++) {
    let line = '';
    for (let col = 0; col < COLS; col++) {
      const ink = inks[row * COLS + col] / strongest;
      const dx = (col + .5) / COLS * 2 - 1, dy = (row + .5) / ROWS * 2 - 1;
      const glow = Math.max(0, 1 - Math.hypot(dx * 1.1, dy) * .95) * .75;
      const dot = glow > BAYER[(row % 4) * 4 + (col % 4)] ? .12 + glow * .28 : 0;
      const level = Math.max(Math.min(1, ink * 1.1), dot);
      line += RAMP[Math.round(level * (RAMP.length - 1))];
    }
    lines.push(line);
  }
  return lines.join('\n');
}

export default {
  name: 'AppExperience',
  components: { CompanyMark, VolunteerDeck },
  data() {
    return {
      openJobs: [],
      art: [],
      moreButtons: [],
      backButtons: [],
      openPackets: [],
      seeds: ' .  ˙   ·  .\n   ·  .  ˙   ·\n ˙   ·   .  ˙ .\n   .  ˙  ·   .',
      // Typed like the lily behind the page.
      flowers: {
        bloom: ' _(_)_\n(_)@(_)\n  (_)\n \\ | /',
        bud: '   .\n  /|\\\n ( | )\n \\ |/'
      },
      education: [
        { name: 'Universitas Terbuka', mark: 'UT', logo: { src: '/logos/universitas-terbuka.png' }, program: 'Bachelor of Information Systems (in progress)', period: '2023 - Present', note: 'Final semester, online. Business analysis and software development.', stage: 'bud' },
        { name: 'SMK Telkom Malang', mark: 'TM', logo: { src: '/logos/smk-telkom-malang.png' }, program: 'Software Engineering', period: '2020 - 2023', note: 'Programming, application development, and software project management.', stage: 'bloom', photo: { src: '/education/smk-graduation.jpg', alt: 'Syahra at her SMK Telkom Malang graduation, holding a bouquet', width: 272, height: 340, caption: 'Graduation day, 2023' } }
      ],
      volunteerEvents: [
        { organization: 'Google Developer Groups Bogor', year: '2026', role: 'Facilitator', label: 'DevFest Bogor ’26', photo: { src: '/volunteer/gdg-bogor-facilitator-2026.jpg', alt: 'Group photo at DevFest Bogor 2026', width: 1400, height: 787 } },
        { organization: 'Google Developer Groups Bogor', year: '2025', role: 'Facilitator', label: 'I/O Extended Bogor ’25', photo: { src: '/volunteer/gdg-bogor-facilitator-2025.jpg', alt: 'Group photo at Google I/O Extended Bogor', width: 787, height: 1400 } },
        { organization: 'Google Developer Groups Bogor', year: '2025', role: 'Registration volunteer', label: 'DevFest Bogor ’25', photo: { src: '/volunteer/gdg-bogor-registration-2025.jpg', alt: 'Photo at DevFest Bogor 2025', width: 788, height: 1400 } },
        { organization: 'Google Developer Groups Jakarta', year: '2025', role: 'Facilitator', label: 'DevFest Jakarta ’25', photo: { src: '/volunteer/gdg-jakarta-facilitator-2025.jpg', alt: 'Group photo at DevFest Jakarta 2025', width: 1049, height: 1400 } },
        { organization: 'AWS Community Day Indonesia', year: '2025', role: 'Registration volunteer', label: 'AWS Community Day ’25', photo: { src: '/volunteer/aws-registration-2025.jpg', alt: 'Group photo at AWS Community Day Indonesia 2025', width: 1050, height: 1400 } }
      ],
      jobs: [
        {
          company: 'Apple Developer Academy @ UC, Jakarta',
          mark: 'AD',
          logo: { brand: 'apple' },
          role: 'iOS Developer, Product Manager & Product Researcher',
          period: 'Mar 2026 - Present',
          points: [
            'Contributed to six digital products, from problem discovery and stakeholder interviews through concept validation, development, testing, and delivery.',
            'Evaluated concepts against user needs, problem-solution fit, technical feasibility, and potential risks.',
            'Coordinated priorities, scope, task ownership, and progress in multidisciplinary teams, including remote collaboration under tight deadlines.',
            'Translated research findings into requirements and user flows, supporting iterative testing, QA, CI/CD, and release preparation.'
          ]
        },
        {
          company: 'PT Sigma Cipta Caraka (Telkomsigma)',
          mark: 'TS',
          logo: { src: '/logos/telkomsigma.png' },
          role: 'Software Developer',
          period: 'Apr 2025 - Oct 2026',
          points: [
            'Clarified requirements and mapped operational workflows with stakeholders for WFM TA, SALMA, and iHLD.',
            'Implemented filtering fixes, menu modules, multi-role access, and order flows; contributed to testing, deployment, and production support.'
          ]
        },
        {
          company: 'PT Infosys Solusi Terpadu',
          mark: 'IS',
          logo: { src: '/logos/infosys-solusi-terpadu.png' },
          role: 'Frontend Developer',
          period: 'Jul 2023 - Apr 2025',
          points: [
            'Delivered digital banking website and back-office features for CIMB Niaga and Bank Nobu with design and backend teams.',
            'Contributed to planning and requirements discussions, coordinating clarification and implementation issues throughout delivery.'
          ]
        },
        {
          company: 'PT Artcak Teknologi Indonesia',
          mark: 'AT',
          logo: { src: '/logos/artcak-teknologi-indonesia.png' },
          role: 'Full Stack Developer / Quality Assurance Intern',
          period: 'Jun 2022 - Nov 2022',
          points: [
            'Developed frontend and backend features for Erpro, a SaaS application for service providers in Indonesia.',
            'Manually tested web and mobile applications, documented results, and checked functionality against system requirements.'
          ]
        }
      ]
    };
  },
  computed: {
    // Oldest first, so the stem grows left to right toward today.
    schools() { return [...this.education].reverse(); }
  },
  async mounted() {
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const images = await Promise.all(this.jobs.map(job => loadImage(job.logo.brand ? `/tool-icons/brand-${job.logo.brand}.svg` : job.logo.src)));
    this.finals = images.map(logoArt);
    this.art = [...this.finals];
  },
  beforeUnmount() { this.frames?.forEach(cancelAnimationFrame); },
  methods: {
    // Every inked character flickers through other glyphs, settling from left to right.
    shuffle(index) {
      if (this.reduced || !this.finals) return;
      this.frames ||= [];
      cancelAnimationFrame(this.frames[index]);
      const final = this.finals[index];
      const start = performance.now();
      const step = now => {
        const progress = Math.min(1, (now - start) / 650);
        const edge = progress * (COLS + 12) - 12;
        let col = 0;
        this.art[index] = final.replace(/[^\n]/g, char => {
          const here = col++;
          if (char === '\n') return char;
          if (char === ' ' || here % (COLS + 1) < edge) return char;
          return RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))];
        });
        if (progress < 1) this.frames[index] = requestAnimationFrame(step);
      };
      this.frames[index] = requestAnimationFrame(step);
    },
    // For keyboard users (a click with no pointer detail), focus follows the card to whichever
    // side is now facing up.
    togglePacket(index) {
      this.openPackets = this.openPackets.includes(index) ? this.openPackets.filter(item => item !== index) : [...this.openPackets, index];
    },
    toggle(index, event) {
      const opening = !this.openJobs.includes(index);
      this.openJobs = opening ? [...this.openJobs, index] : this.openJobs.filter(item => item !== index);
      if (event?.detail === 0) this.$nextTick(() => (opening ? this.backButtons : this.moreButtons)[index]?.focus({ preventScroll: true }));
    },
    // "Mar 2026 - Present" → "10 mos", counting both end months like a CV does.
    duration(period) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const parse = text => {
        if (/present/i.test(text)) { const now = new Date(); return now.getFullYear() * 12 + now.getMonth(); }
        const [month, year] = text.trim().split(' ');
        return Number(year) * 12 + months.indexOf(month);
      };
      const [start, end] = period.split(' - ');
      const total = parse(end) - parse(start) + 1;
      const years = Math.floor(total / 12);
      const rest = total % 12;
      const parts = [];
      if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
      if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
      return parts.join(' ');
    }
  }
};
</script>

<style scoped>

/* Work history cards, in the page's theme: a soft pink art panel over the surface colour, the logo in the accent. */
.xp-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; margin: 0; padding: 0; list-style: none; }
/* Cards in a row share a height, so a card turned over keeps its place in the grid. */
.xp-card { container-type: inline-size; display: flex; perspective: 1400px; }
.xp-flip { position: relative; flex: 1; transform-style: preserve-3d; }
.xp-flip.is-flipped { transform: rotateY(180deg); }
.xp-face { overflow: hidden; border-radius: 10px; color: var(--text); background: var(--surface); box-shadow: inset 0 0 0 1px var(--border), 0 14px 30px -16px rgb(60 20 45 / .35); backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.xp-front { position: relative; height: 100%; }
.xp-back { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: flex-start; padding: 16px 18px 14px; transform: rotateY(180deg); }
.xp-back-label { color: var(--primary); font-size: .75rem; font-weight: 700; line-height: 1.5; }
.xp-back .xp-points { margin: 8px 0 0; padding: 0 4px 0 18px; color: var(--muted); font-size: .75rem; line-height: 1.5; }
.xp-back .xp-points li + li { margin-top: 6px; }
.xp-art { margin: 0; padding: 4cqw 0; overflow: hidden; color: var(--primary); background: var(--surface-soft); font: 700 calc(100cqw / 96 / .6) / 1 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; letter-spacing: 0; text-align: center; white-space: pre; }
.xp-panel { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 16px 18px 18px; }
.xp-company { font-size: .9375rem; font-weight: 700; line-height: 1.45; }
.xp-role, .xp-when { color: var(--muted); font-size: .8125rem; line-height: 1.5; }
/* Each side is one button stretched over the whole face, so a click anywhere turns the card. */
.xp-turn { position: absolute; inset: 0; z-index: 1; width: 100%; padding: 0; border: 0; border-radius: 10px; background: transparent; cursor: pointer; }
.xp-turn:focus-visible { outline: 2px solid var(--primary); outline-offset: -4px; }
.xp-points { list-style: disc; }

/* Education: seed packets. The paper is the soft surface colour under a band of the accent with a
   pinked top edge, and the planting dates like the back of a real packet. */
.edu-packets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 28px; margin: 18px 0 0; padding: 0; list-style: none; }
.edu-packet { --paper: color-mix(in srgb, var(--primary) 6%, var(--surface-soft)); position: relative; min-width: 0; border-radius: 0 0 6px 6px; background: var(--paper); filter: drop-shadow(0 10px 16px rgb(60 20 45 / .16)); transform: rotate(var(--tilt)); }
.edu-packet::before { content: ''; position: absolute; top: -8px; left: 0; right: 0; height: 8px; background: linear-gradient(-45deg, var(--primary) 5.5px, transparent 0), linear-gradient(45deg, var(--primary) 5.5px, transparent 0); background-size: 11px 8px; background-repeat: repeat-x; }
.edu-band { display: flex; justify-content: space-between; padding: 7px 16px; color: var(--background); background: var(--primary); font: 700 .6875rem/1.4 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; letter-spacing: .12em; text-transform: uppercase; }
.edu-body { padding: 14px 16px 18px; }
.edu-art { display: flex; align-items: flex-end; justify-content: space-between; }
.edu-flower { margin: 0; color: var(--primary); font: 700 1rem/1.05 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; }
.edu-art :deep(.company-mark) { width: 36px; height: 36px; border-radius: 8px; }
.edu-art :deep(.company-mark img) { width: 24px; height: 24px; }
.edu-name { margin-top: 14px; font-size: 1rem; font-weight: 700; line-height: 1.35; }
.edu-program { margin-top: 2px; color: var(--muted); font-size: .8125rem; line-height: 1.5; }
.edu-dates { display: grid; gap: 2px; margin: 12px 0 0; padding-top: 10px; border-top: 1px dashed color-mix(in srgb, var(--text) 30%, transparent); }
.edu-dates div { display: grid; grid-template-columns: 11ch 1fr; font-size: .8125rem; }
.edu-dates dt { color: var(--muted); }
.edu-dates dd { margin: 0; font-weight: 700; }
.edu-note { margin-top: 10px; color: var(--muted); font-size: .8125rem; line-height: 1.6; }
/* The whole packet is the button; what is inside slides down out from under the torn band. */
.edu-open { position: absolute; inset: -8px 0 0; z-index: 1; width: 100%; padding: 0; border: 0; border-radius: 0 0 6px 6px; background: transparent; cursor: pointer; }
.edu-open:focus-visible { outline: 2px solid var(--primary); outline-offset: 4px; }
.edu-inside { display: grid; grid-template-rows: 0fr; }
.edu-packet.is-open .edu-inside { grid-template-rows: 1fr; }
.edu-inside-inner { min-height: 0; overflow: hidden; }
.edu-print { width: 62%; margin: 16px auto 4px; padding: 7px 7px 0; border-radius: 2px; background: #fffdf9; box-shadow: 0 1px 1px rgb(39 21 4 / .16), 0 8px 18px -6px rgb(55 35 9 / .3); transform: translateY(-40%) rotate(-2deg); }
.edu-packet.is-open .edu-print { transform: rotate(-2deg); }
.edu-print img { display: block; width: 100%; height: auto; }
.edu-print figcaption { padding: .55em 0 .7em; color: #3a2c33; font-size: .75rem; font-weight: 700; text-align: center; }
.edu-seeds { margin: 16px 0 4px; text-align: center; transform: translateY(-40%); }
.edu-packet.is-open .edu-seeds { transform: none; }
.edu-seeds pre { display: inline-block; margin: 0; color: var(--primary); font: 700 1rem/1.3 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; text-align: left; }
.edu-seeds p { margin-top: 6px; color: var(--muted); font-size: .8125rem; }
@media (prefers-reduced-motion: no-preference) {
  .edu-packet { transition: transform 240ms var(--motion-ease-out); }
  .edu-inside { transition: grid-template-rows 700ms cubic-bezier(.3, .7, .2, 1); }
  .edu-print, .edu-seeds { transition: transform 700ms cubic-bezier(.3, .7, .2, 1); }
}
/* Picked up off the shelf when pointed at. */
@media (hover: hover) { .edu-packet:hover { transform: rotate(0deg) translateY(-4px); } }
.xp-points li + li { margin-top: 8px; }
@media (prefers-reduced-motion: no-preference) {
  .xp-flip { transition: transform 700ms cubic-bezier(.3, 1.25, .5, 1); }
  .xp-card { transition: translate 220ms var(--motion-ease-out); }
}
@media (hover: hover) { .xp-card:hover { translate: 0 -3px; } }
.xp-engineering { margin-top: 20px; }
.volunteer-duties { margin-top: 8px; }
@media (max-width: 640px) {
  .xp-cards { grid-template-columns: 1fr; }
  .edu-packets { grid-template-columns: 1fr; gap: 36px; }
}
</style>

<style>
/* At night the card's shadow has to be darker than the page to read at all. */
:root[data-theme="dark"] .xp-face { box-shadow: inset 0 0 0 1px var(--border), 0 14px 30px -16px rgb(0 0 0 / .6); }
</style>
