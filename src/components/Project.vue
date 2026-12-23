<template>
  <section id="project" class="projects section" aria-labelledby="projects-heading">
    <div class="section-heading">

      <h2 id="projects-heading">Selected work</h2>
      <p>Explore my product and project work alongside the software I helped build.</p>
    </div>
    <div class="work-filters" aria-label="Project categories">
      <button v-for="filter in filters" :key="filter.id" type="button" :aria-pressed="selectedCategory === filter.id"
        @click="selectedCategory = filter.id">{{ filter.label }}</button>
    </div>
    <div class="pj-grid" style="--pj-backdrop: url(/lily-ascii-terang-1280.jpg)">
      <article v-for="project in visibleProjects" :key="project.title" class="pj-card">
        <router-link class="pj-media" :class="{ 'is-phone': project.phone }" :to="project.to" tabindex="-1" aria-hidden="true">
          <img v-for="image in project.previews" :key="image.src" :src="image.src" alt="" :width="image.width" :height="image.height" loading="lazy" />
        </router-link>
        <div class="pj-note">
          <h3>
            <a v-if="project.live" :href="project.live.href" target="_blank" rel="noopener noreferrer"
              :aria-label="`${project.title} on ${project.live.label}`" :title="`Open on ${project.live.label}`">{{ project.title }}<v-icon size="16" aria-hidden="true">mdi-arrow-top-right</v-icon></a>
            <router-link v-else :to="project.to">{{ project.title }}</router-link>
          </h3>
          <router-link class="pj-story" :to="project.to">Case study <span aria-hidden="true">→</span></router-link>
          <p class="pj-desc">{{ project.description }}</p>
          <p v-if="project.note" class="pj-demo">{{ project.note }}</p>
        </div>
      </article>
    </div>
    <div class="capabilities" aria-labelledby="capabilities-heading">
      <div class="section-heading">
        <h2 id="capabilities-heading">How I work with a team</h2>
      </div>
      <dl class="capability-list">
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

const slug = text => text.toLowerCase().replace(/\s+/g, '-');
const storeLabel = href => (href.includes('apps.apple.com') ? 'App Store' : 'TestFlight');

// Both project lists in one card shape: preview images, a store link, a case study.
const productCards = featuredProjects.map(project => ({
  title: project.name,
  category: project.category,
  description: project.purpose,
  note: project.release.demoNote,
  previews: (project.screens || [project.image]).slice(0, 3),
  phone: true,
  live: { href: project.release.href, label: storeLabel(project.release.href) },
  to: { name: 'project-detail', params: { category: 'product', slug: project.name.toLowerCase() } }
}));

const developerCards = engineeringProjects.map(project => {
  const first = project.images[0];
  return {
    title: project.title,
    category: project.context,
    description: project.summary,
    previews: [first],
    phone: first.height > first.width,
    live: project.link ? { href: project.link, label: storeLabel(project.link) } : null,
    to: { name: 'project-detail', params: { category: 'developer', slug: slug(project.title) } }
  };
});

export default {
  name: 'AppProject',
  data() {
    // ?category=developer (the software case studies' back link) or =product opens that filter.
    const fromLink = { developer: 'software', product: 'pm' }[this.$route.query.category];
    return {
      selectedCategory: fromLink || 'all',
      filters: [{ id: 'all', label: 'All' }, { id: 'software', label: 'Software' }, { id: 'pm', label: 'PM' }]
    };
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
.pj-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 44px 28px; align-items: start; }
.pj-card { min-width: 0; }
/* The ASCII lily backdrop is 16:9, so the frame matches it; screenshots keep their own ratio. */
.pj-media { display: flex; align-items: center; justify-content: center; gap: 4%; aspect-ratio: 16 / 9; padding: 5%; overflow: hidden; border-radius: 6px; background: #fde9ef var(--pj-backdrop) center / cover no-repeat; box-shadow: inset 0 0 0 1px var(--border); }
.pj-media img { display: block; min-width: 0; min-height: 0; max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; border-radius: 6px; box-shadow: 0 10px 26px rgb(38 20 31 / .24); }
.pj-media.is-phone img { height: 100%; max-width: 30%; border-radius: 10px; }
.pj-note { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 6px 16px; padding-top: 14px; }
.pj-note h3 { min-width: 0; font: 700 1.15rem/1.3 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; letter-spacing: -.02em; }
.pj-note h3 a { display: inline-flex; align-items: center; gap: 4px; }
.pj-note h3 a .v-icon { color: var(--muted); }
.pj-note h3 a:hover { color: var(--primary); }
.pj-note h3 a:hover .v-icon { color: var(--primary); }
.pj-story { color: var(--muted); font-size: .875rem; white-space: nowrap; }
.pj-story:hover { color: var(--primary); }
.pj-desc, .pj-demo { grid-column: 1 / -1; color: var(--muted); font-size: .9375rem; }
.pj-demo { font-size: .8125rem; }
.pj-note a:focus-visible, .pj-media:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; border-radius: 4px; }
@media (prefers-reduced-motion: no-preference) {
  .pj-media img { transition: transform 300ms var(--motion-ease-out); }
  .pj-card:hover .pj-media img { transform: translateY(-4px); }
}
@media (max-width: 760px) {
  .pj-grid { grid-template-columns: 1fr; gap: 36px; }
}
</style>
