<template>
  <section id="project" class="projects section" aria-labelledby="projects-heading">
    <div class="section-label">
      <h2 id="tools-heading">Tools I made for myself</h2>
    </div>
    <div class="pj-grid" style="--pj-backdrop: url(/lily-ascii-terang-1280.jpg)">
      <article v-for="tool in tools" :key="tool.name" class="pj-card">
        <span class="pj-media is-tool">
          <img :src="tool.image.src" :alt="tool.image.alt" :width="tool.image.width" :height="tool.image.height" loading="lazy" />
        </span>
        <h3>{{ tool.name }}</h3>
        <p>{{ tool.line }}</p>
        <p class="tool-links">
          <a :href="tool.repo" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <span aria-hidden="true">/</span>
          <a :href="tool.releases" target="_blank" rel="noopener noreferrer">Download for Mac ↗</a>
        </p>
      </article>
    </div>
    <p class="tools-note">Native macOS apps in Swift. They are preview builds and not notarized by Apple yet, so macOS asks before the first launch.</p>

    <div id="selected-work" class="section-block">
      <div class="section-label">
        <h2 id="projects-heading">Selected work</h2>
        <div class="text-switch" role="group" aria-label="Filter projects">
          <template v-for="(filter, index) in filters" :key="filter.id">
            <span v-if="index" class="text-switch-sep" aria-hidden="true">/</span>
            <button type="button" :aria-pressed="selectedCategory === filter.id" @click="selectedCategory = filter.id">{{ filter.label }}</button>
          </template>
        </div>
      </div>
      <div class="pj-grid" style="--pj-backdrop: url(/lily-ascii-terang-1280.jpg)">
        <NuxtLink v-for="project in visibleProjects" :key="project.title" class="pj-card" :to="project.to">
          <span class="pj-media" :class="{ 'is-phone': project.phone }">
            <img v-for="image in project.previews" :key="image.src" :src="image.src" alt="" :width="image.width" :height="image.height" loading="lazy" />
          </span>
          <h3>{{ project.title }}</h3>
          <p>{{ project.tagline }}</p>
        </NuxtLink>
      </div>
    </div>

    <div class="section-block" aria-labelledby="capabilities-heading">
      <div class="section-label">
        <h2 id="capabilities-heading">How I work with a team</h2>
      </div>
      <dl class="term-rows">
        <div>
          <dt>Understand the problem</dt>
          <dd>User research, concept validation, and requirements analysis. I look for the connection between what people need and what we choose to build.</dd>
        </div>
        <div>
          <dt>Make scope decisions</dt>
          <dd>Feature prioritization and planning informed by user needs, technical feasibility, team capacity, and delivery timelines.</dd>
        </div>
        <div>
          <dt>Work through delivery</dt>
          <dd>Stakeholder coordination, cross-functional collaboration, and QA, supported by hands-on web and iOS development experience.</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<script>
import { engineeringProjects } from '../data/engineeringProjects';
import { featuredProjects } from '../data/featuredProjects';
import { tools } from '../data/tools';

const slug = text => text.toLowerCase().replace(/\s+/g, '-');

// Both project lists in one card shape: preview images, a title and one line, linking to the case study.
const productCards = featuredProjects.map(project => ({
  title: project.name,
  category: project.category,
  tagline: project.tagline,
  previews: (project.screens || [project.image]).slice(0, 3),
  phone: true,
  to: `/projects/product/${project.name.toLowerCase()}`
}));

const developerCards = engineeringProjects.map(project => {
  const first = project.images[0];
  const phone = first.height > first.width;
  return {
    title: project.title,
    category: project.context,
    tagline: project.tagline,
    // Phone screens sit side by side like the product cards; a wide screenshot fills the frame alone.
    previews: phone ? project.images.slice(0, 3) : [first],
    phone,
    to: `/projects/developer/${slug(project.title)}`
  };
});

export default {
  name: 'AppProject',
  data() {
    return {
      selectedCategory: 'all',
      tools,
      filters: [{ id: 'all', label: 'All' }, { id: 'software', label: 'Software' }, { id: 'pm', label: 'PM' }]
    };
  },
  // The home page is prerendered without a query, so ?category=developer (the software case
  // studies' back link) or =product is applied after hydration to keep server and client in step.
  mounted() {
    // Read the live router: on a prerendered page the page-level route is the one it was
    // rendered with, which has no query.
    const fromLink = { developer: 'software', product: 'pm' }[this.$router.currentRoute.value.query.category];
    if (fromLink) this.selectedCategory = fromLink;
  },
  computed: {
    visibleProjects() {
      if (this.selectedCategory === 'pm') return productCards;
      if (this.selectedCategory === 'software') return developerCards;
      return [...productCards, ...developerCards];
    }
  }
};
</script>

<style scoped>
.pj-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px 20px; align-items: start; }
/* The whole card opens the case study; store links live on the case study page. */
.pj-card { display: block; min-width: 0; border-radius: 6px; }
/* The ASCII lily backdrop is 16:9, so the frame matches it; screenshots keep their own ratio. */
.pj-media { display: flex; align-items: center; justify-content: center; gap: 4%; aspect-ratio: 16 / 9; padding: 5%; overflow: hidden; border-radius: 6px; background: #fde9ef var(--pj-backdrop) center / cover no-repeat; box-shadow: inset 0 0 0 1px var(--border); }
.pj-media img { display: block; min-width: 0; min-height: 0; max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; border-radius: 6px; box-shadow: 0 10px 26px rgb(38 20 31 / .24); }
/* Phones are tall, so they get more room above and below than the wide screenshots. */
.pj-media.is-phone { padding-block: 9%; }
.pj-media.is-phone img { height: 100%; max-width: 30%; border-radius: 10px; }
.pj-card h3 { margin-top: 12px; font-size: .9375rem; font-weight: 700; line-height: 1.6; }
.pj-card p { color: var(--muted); font-size: .8125rem; line-height: 1.6; }
.pj-card:hover h3 { color: var(--primary); }
/* The tool islands are black, wide shots, so they sit whole on the backdrop. */
.pj-media.is-tool { padding: 9% 10%; }
.tool-links { display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px; margin-top: 4px; }
.tool-links a { display: inline-flex; align-items: center; min-height: 32px; color: var(--text); }
.tool-links a:hover { color: var(--primary); }
.tools-note { margin-top: 20px; color: var(--muted); font-size: .8125rem; line-height: 1.6; }
.pj-card:focus-visible { outline: 2px solid var(--primary); outline-offset: 4px; }
@media (prefers-reduced-motion: no-preference) {
  .pj-media img { transition: transform 300ms var(--motion-ease-out); }
  .pj-card:hover .pj-media img { transform: translateY(-4px); }
}
@media (max-width: 560px) {
  .pj-grid { grid-template-columns: 1fr; gap: 28px; }
}
</style>
