<template>
  <section id="skills" class="skills section" aria-labelledby="skills-heading">
    <div class="section-label">
      <h2 id="skills-heading">Skills</h2>
    </div>
    <!-- A map of the skill garden: each group is a dotted plot holding all of its skills, and a skill
         used in a case study says where on hover. It is folded to its cover until pointed at or
         tapped, opens panel by panel, and folds back up when the pointer leaves. -->
    <div ref="map" class="skill-map" :class="`is-stage-${stage}`" tabindex="-1" @pointerenter="hover(true, $event)" @pointerleave="hover(false, $event)">
      <section v-for="(plot, index) in plots" :key="plot.title" class="skill-plot" :data-step="[0, 1, 2, 2][index]" :data-phone="index"
        :aria-labelledby="`plot-${plot.id}`">
        <button v-if="!index" type="button" class="map-cover" :aria-expanded="String(stage > 0)" aria-label="Unfold the skills map" @click="unfold">
          <strong>Skills map</strong>
          <span>{{ total }} skills in {{ plots.length }} plots</span>
          <span class="map-hint">Hover or tap to unfold</span>
        </button>
        <p class="plot-head">
          <strong :id="`plot-${plot.id}`">{{ plot.title }}</strong>
          <span>{{ plot.note }}</span>
        </p>
        <ul class="plot-pins">
          <li v-for="skill in plot.skills" :key="skill.name">
            <a v-if="skill.cert?.href" class="pin is-certified" :href="skill.cert.href" target="_blank" rel="noopener noreferrer"
              :aria-describedby="`pin-${plot.id}-${skill.id}`">
              <ToolIcon :name="skill.name" />{{ skill.name }}<AppIcon name="mdi-certificate-outline" size="14" class="pin-cert" aria-hidden="true" />
            </a>
            <component :is="skill.tip ? 'button' : 'span'" v-else :type="skill.tip ? 'button' : undefined" class="pin" :class="{ 'is-certified': skill.cert }"
              :aria-describedby="skill.tip ? `pin-${plot.id}-${skill.id}` : undefined">
              <ToolIcon :name="skill.name" />{{ skill.name }}<AppIcon v-if="skill.cert" name="mdi-certificate-outline" size="14" class="pin-cert" aria-hidden="true" />
            </component>
            <span v-if="skill.tip" :id="`pin-${plot.id}-${skill.id}`" role="tooltip" class="pin-tip">{{ skill.tip }}</span>
          </li>
        </ul>
      </section>
      <button v-if="stage === 2" type="button" class="map-fold" @click="foldUp">Fold</button>
    </div>
    <p class="map-key"><span class="pin-dot" aria-hidden="true"></span> Hover a marked skill to see where I used it; one with a certificate opens it. Each case study lists every tool it took.</p>
  </section>
</template>

<script>
import { skillGroups } from '../data/skills';
import { engineeringProjects } from '../data/engineeringProjects';
import { featuredProjects } from '../data/featuredProjects';
import AppIcon from './AppIcon.vue';
import ToolIcon from './ToolIcon.vue';

// Where each tool shows up across the case studies, read from their tool lists.
const ALIAS = { 'REST API': 'REST APIs' };
const usage = {};
const note = (tool, project) => { const name = ALIAS[tool] || tool; (usage[name] ||= []).includes(project) || usage[name].push(project); };
featuredProjects.forEach(project => project.tools.forEach(tool => note(tool, project.name)));
engineeringProjects.forEach(project => project.stack.forEach(tool => note(tool, project.title)));
// Product skills are practices rather than tools, so their projects come from the case stories.
Object.assign(usage, {
  'User research': ['SARAS', 'RelaOne'],
  Prioritization: ['SARAS', 'Mori-chan'],
  'Stakeholder coordination': ['RelaOne', 'Telkomsigma']
});

// Certificates behind a skill: the chip links to it and its tooltip names it.
const CERTS = {
  Go: { label: 'Go', href: 'https://drive.google.com/file/d/12U0YW2xQHrNuEqu5NGLqm2JelUeRCw_F/view' },
  JavaScript: { label: 'JavaScript, HackerRank' },
  'Vue.js': { label: 'Laravel & Vue JS competency, DOT 2023', href: 'https://drive.google.com/file/d/1KqK68ZMG1kYcLgKyVVM6o86wey0MEetp/view' },
  Laravel: { label: 'Laravel & Vue JS competency, DOT 2023', href: 'https://drive.google.com/file/d/1KqK68ZMG1kYcLgKyVVM6o86wey0MEetp/view' },
  // A vendor-neutral exam on relational databases in ANSI SQL, so it backs SQL rather than one database.
  SQL: { label: 'IT Specialist: Databases, Certiport 2022', href: 'https://drive.google.com/file/d/1wArT_rPO5spnvFPsFwv6WIxTkr2w90m2/view' }
};

// Product first, since that is the work I am after; then how I build it. Each plot shows only the
// skills behind the work I want next; the full list stays in data/skills.js, and the rest still
// appear on the case studies that used them.
const PLOTS = [
  { group: 'Product', note: 'How I run the work', show: ['User research', 'Requirements & user flows', 'Prioritization', 'Stakeholder coordination', 'Jira', 'Miro'] },
  { group: 'iOS', note: 'What I build at the Academy, since 2026', show: ['Swift', 'SwiftUI', 'TestFlight'] },
  { group: 'Web & data', note: 'Where I started, in 2022', show: ['JavaScript', 'Vue.js', 'Go', 'Laravel', 'REST APIs', 'SQL', 'PostgreSQL', 'Supabase'] },
  { group: 'AI tools', note: 'What I work alongside', show: ['Claude', 'Codex'] }
];
const id = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export default {
  name: 'AppSkills',
  components: { AppIcon, ToolIcon },
  data: () => ({
    stage: 0,
    plots: PLOTS.map(plot => {
      const { title, skills } = skillGroups.find(group => group.title === plot.group);
      const shown = skills.filter(name => plot.show.includes(name));
      return {
        id: id(title), title, note: plot.note,
        skills: shown.map(name => {
          const cert = CERTS[name];
          const tip = [cert && `Certified: ${cert.label}`, usage[name] && `Used in ${usage[name].join(', ')}`].filter(Boolean).join(' · ');
          return { name, id: id(name), cert, tip };
        })
      };
    })
  }),
  computed: {
    total() { return this.plots.reduce((sum, plot) => sum + plot.skills.length, 0); }
  },
  beforeUnmount() { clearTimeout(this.timer); },
  methods: {
    // A mouse opens the map by pointing at it and folds it by leaving; touch and keyboard use the
    // cover and the Fold button instead.
    hover(inside, event) {
      if (event.pointerType !== 'mouse') return;
      this.go(inside ? 2 : 0);
    },
    unfold(event) {
      if (event?.detail === 0) this.$nextTick(() => this.$refs.map.focus({ preventScroll: true }));
      this.go(2);
    },
    foldUp(event) {
      this.go(0);
      if (event?.detail === 0) this.$nextTick(() => this.$el.querySelector('.map-cover')?.focus({ preventScroll: true }));
    },
    // Moves one fold at a time toward the target, so pointing back in halfway through folding
    // simply opens it again from where it is.
    go(target) {
      clearTimeout(this.timer);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.stage = target; return; }
      const step = () => {
        if (this.stage === target) return;
        this.stage += target > this.stage ? 1 : -1;
        this.timer = setTimeout(step, target > 0 ? 600 : 380);
      };
      step();
    }
  }
};
</script>

<style scoped>
/* The map is four paper panels, each dotted in the accent; the dashed folds between them are the
   garden paths. Panels fold on hinges at the shared edges, and the grid tracks of folded panels
   shrink to nothing, so the shut map takes only the room of its cover. */
.skill-map { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: auto 1fr; perspective: 1600px; filter: drop-shadow(0 14px 22px rgb(60 20 45 / .16)); }
.skill-map.is-stage-0 { grid-template-columns: minmax(0, 1fr) minmax(0, 0fr); }
.skill-map.is-stage-0, .skill-map.is-stage-1 { grid-template-rows: auto 0fr; }
.skill-map:not(.is-stage-2) .skill-plot:not([data-phone="0"]) { min-height: 0; overflow: hidden; }
.skill-map.is-stage-0 .skill-plot[data-phone="0"] { border-right-color: transparent; border-radius: 12px; }
/* A panel squeezed to no width would still stand tall with its wrapped chips, so its contents wait until it opens. */
.skill-map.is-stage-0 .skill-plot[data-phone="1"] > * { display: none; }
/* Panels still folded give up their padding and edges too, so nothing hangs below the cover. */
.skill-map.is-stage-0 .skill-plot[data-step="2"], .skill-map.is-stage-1 .skill-plot[data-step="2"] { padding-block: 0; border-width: 0; }
.skill-plot { --fold: color-mix(in srgb, var(--primary) 55%, transparent);
  background: radial-gradient(color-mix(in srgb, var(--primary) 16%, transparent) 1px, transparent 1.4px) 0 0 / 12px 12px, var(--surface);
  border: 1px solid var(--border); backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.skill-plot[data-phone="0"] { border-radius: 12px 0 0 0; border-right: 2px dashed var(--fold); border-bottom: 2px dashed var(--fold); }
.skill-plot[data-phone="1"] { border-radius: 0 12px 0 0; border-left: 0; border-bottom: 2px dashed var(--fold); transform-origin: 0 50%; }
.skill-plot[data-phone="2"] { border-radius: 0 0 0 12px; border-top: 0; border-right: 2px dashed var(--fold); transform-origin: 50% 0; }
.skill-plot[data-phone="3"] { border-radius: 0 0 12px 0; border-top: 0; border-left: 0; transform-origin: 50% 0; }
/* Folded: the right panel lies over the left, the bottom row over the top. */
.skill-map.is-stage-0 .skill-plot[data-step="1"] { transform: rotateY(-180deg); }
.skill-map.is-stage-0 .skill-plot[data-step="2"], .skill-map.is-stage-1 .skill-plot[data-step="2"] { transform: rotateX(180deg); }
/* The cover sits on the top-left panel while the map is shut. */
.map-cover { position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 4px; width: 100%; padding: 24px; border: 0; border-radius: inherit; color: var(--text); font: inherit; text-align: left; cursor: pointer;
  background: radial-gradient(color-mix(in srgb, var(--primary) 30%, transparent) 1.1px, transparent 1.5px) 0 0 / 7px 7px, var(--surface); opacity: 0; visibility: hidden; }
.map-cover strong { color: var(--primary); font: 700 clamp(1.4rem, 5cqw, 1.9rem)/1.1 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; letter-spacing: -.03em; }
.map-cover span { color: var(--muted); font-size: .8125rem; }
.map-fold { position: absolute; top: 10px; right: 10px; z-index: 3; min-height: 32px; padding: 0 12px; border: 1px solid var(--border); border-radius: 16px; color: var(--muted); background: var(--surface); font: inherit; font-size: .75rem; cursor: pointer; }
.map-fold:hover { color: var(--primary); }
.map-fold:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.map-cover .map-hint { margin-top: 10px; color: var(--primary); font-size: .75rem; font-weight: 700; }
.map-cover:focus-visible { outline: 2px solid var(--primary); outline-offset: -4px; }
.skill-map:focus { outline: none; }
.skill-map.is-stage-0 .map-cover { opacity: 1; visibility: visible; }

/* Each plot is a denser patch of dots that fades out at its edges, like a bed on a garden plan. */
.skill-plot { position: relative; isolation: isolate; container-type: inline-size; min-width: 0; padding: 22px 22px 26px; }
.skill-plot::before { content: ''; position: absolute; inset: 14px; z-index: -1; background: radial-gradient(var(--primary) 1.1px, transparent 1.5px) 0 0 / 7px 7px; opacity: .22;
  -webkit-mask: radial-gradient(ellipse at 50% 55%, #000 25%, transparent 72%); mask: radial-gradient(ellipse at 50% 55%, #000 25%, transparent 72%); }
.plot-head { display: flex; flex-direction: column; margin-bottom: 12px; line-height: 1.4; }
.plot-head strong { font-size: .9375rem; }
.plot-head span { color: var(--muted); font-size: .75rem; }
.plot-pins { display: flex; flex-wrap: wrap; gap: 6px 8px; margin: 0; padding: 0; list-style: none; }
.plot-pins li { position: relative; }
.pin { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 10px; border: 1px solid var(--border); border-radius: 16px; color: var(--text); background: var(--surface); font: inherit; font-size: .8125rem; }
/* Skills with a case study behind them carry a small accent ring, like a pin on the map. */
button.pin, a.pin { cursor: help; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary) 35%, transparent); }
a.pin { cursor: pointer; }
.pin-cert { margin-left: -2px; color: var(--primary); }
button.pin:hover, button.pin:focus-visible, a.pin:hover, a.pin:focus-visible { border-color: var(--primary); }
.pin:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.pin-dot { flex: none; width: 10px; height: 10px; border: 2px solid var(--primary); border-radius: 50%; background: var(--surface); box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary) 22%, transparent); }
/* Where a pinned skill was used, shown above it on hover or focus. */
.pin-tip { position: absolute; z-index: 3; bottom: calc(100% + 8px); left: 0; width: max-content; max-width: 240px; padding: 8px 10px; border-radius: 8px; color: var(--background); background: var(--text); font-size: .75rem; line-height: 1.45; opacity: 0; visibility: hidden; transform: translateY(4px); pointer-events: none; }
.plot-pins li:hover .pin-tip, .pin:focus-visible + .pin-tip { opacity: 1; visibility: visible; transform: none; }
.map-key { display: flex; align-items: center; gap: 8px; margin-top: 12px; color: var(--muted); font-size: .6875rem; }

@media (prefers-reduced-motion: no-preference) {
  .skill-map { transition: grid-template-columns 600ms cubic-bezier(.3, .8, .3, 1), grid-template-rows 600ms cubic-bezier(.3, .8, .3, 1); }
  .skill-plot { transition: transform 700ms cubic-bezier(.3, 1.15, .5, 1), border-radius 300ms; }
  .map-cover { transition: opacity 260ms ease-out, visibility 260ms; }
  .pin-tip { transition: opacity 160ms ease-out, transform 160ms ease-out, visibility 160ms; }
}
@media (max-width: 640px) {
  /* On a phone the panels hang in one column: iOS opens first, then the last two together. */
  .skill-map, .skill-map.is-stage-0 { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr 1fr 1fr; }
  .skill-map.is-stage-0 { grid-template-rows: auto 0fr 0fr 0fr; }
  .skill-map.is-stage-1 { grid-template-rows: auto 1fr 0fr 0fr; }
  .skill-plot[data-phone] { border: 1px solid var(--border); border-radius: 0; transform-origin: 50% 0; }
  .skill-plot[data-phone="0"] { border-radius: 12px 12px 0 0; }
  .skill-plot[data-phone="3"] { border-radius: 0 0 12px 12px; }
  .skill-plot[data-phone]:not([data-phone="0"]) { border-top: 2px dashed var(--fold); }
  .skill-map.is-stage-0 .skill-plot[data-phone="1"] { transform: rotateX(180deg); }
  .skill-map.is-stage-0 .skill-plot[data-phone="0"] { border-radius: 12px; }
  .skill-map.is-stage-0 .skill-plot[data-phone="1"] { padding-block: 0; border-width: 0; }
}
</style>

<style>
:root[data-theme="dark"] .skill-map { filter: drop-shadow(0 14px 22px rgb(0 0 0 / .45)); }
</style>
