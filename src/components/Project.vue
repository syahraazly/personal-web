<template>
  <section id="project" class="projects section" aria-labelledby="projects-heading">
    <div class="section-heading">

      <h2 id="projects-heading">Selected work</h2>
      <p>Explore my product and project work alongside the software I helped build.</p>
    </div>
    <div class="work-filters" aria-label="Project categories">
      <button type="button" :aria-pressed="selectedCategory === 'product'" @click="selectedCategory = 'product'">Product &amp; project</button>
      <button type="button" :aria-pressed="selectedCategory === 'developer'" @click="selectedCategory = 'developer'">Software development</button>
    </div>
    <div class="pj-grid">
      <article v-for="project in visibleProjects" :key="project.title" class="pj-card">
        <router-link class="pj-preview" :class="{ 'is-phone': project.phone }" :to="project.to" tabindex="-1" aria-hidden="true">
          <img v-for="image in project.previews" :key="image.src" :src="image.src" alt="" :width="image.width" :height="image.height" loading="lazy" />
        </router-link>
        <div class="pj-body">
          <p class="case-category">{{ project.category }}</p>
          <div class="pj-title">
            <h3><router-link :to="project.to">{{ project.title }}</router-link></h3>
            <span class="pj-actions">
              <a v-if="project.live" class="pj-chip" :href="project.live.href" target="_blank" rel="noopener noreferrer">
                <v-icon size="15" aria-hidden="true">mdi-apple</v-icon>{{ project.live.label }}
              </a>
              <router-link class="pj-chip" :to="project.to">Case study</router-link>
            </span>
          </div>
          <p class="pj-desc">{{ project.description }}</p>
          <p v-if="project.note" class="release-note">{{ project.note }}</p>
          <ul class="pj-tools" aria-label="Tools and frameworks">
            <li v-for="tool in project.tools" :key="tool"><ToolIcon :name="tool" />{{ tool }}</li>
          </ul>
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
import ToolIcon from './ToolIcon.vue';

const slug = text => text.toLowerCase().replace(/\s+/g, '-');
const storeLabel = href => (href.includes('apps.apple.com') ? 'App Store' : 'TestFlight');

// Both project lists in one card shape: preview images, a store link, a case study.
const productCards = featuredProjects.map(project => ({
  title: project.name,
  category: project.category,
  description: project.purpose,
  note: project.release.demoNote,
  tools: project.tools,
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
    tools: project.stack,
    previews: [first],
    phone: first.height > first.width,
    live: project.link ? { href: project.link, label: storeLabel(project.link) } : null,
    to: { name: 'project-detail', params: { category: 'developer', slug: slug(project.title) } }
  };
});

export default {
  name: 'AppProject',
  components: { ToolIcon },
  data() {
    return { selectedCategory: this.$route.query.category === 'developer' ? 'developer' : 'product' };
  },
  computed: {
    visibleProjects() { return this.selectedCategory === 'product' ? productCards : developerCards; }
  }
};
</script>

<style scoped>
.pj-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: start; }
.pj-card { display: flex; flex-direction: column; min-width: 0; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); }
.pj-card:hover { border-color: var(--control-border); }
.pj-preview { display: flex; align-items: center; justify-content: center; gap: 4%; aspect-ratio: 16 / 10; margin: 14px 14px 0; overflow: hidden; border-radius: 6px; background: radial-gradient(circle, var(--control-border) 1px, transparent 1.4px) 0 0 / 12px 12px, var(--surface-soft); }
.pj-preview img { display: block; min-width: 0; object-fit: cover; }
.pj-preview:not(.is-phone) img { width: 100%; height: 100%; }
.pj-preview.is-phone img { height: 86%; width: auto; max-width: 30%; border-radius: 10px; box-shadow: 0 6px 18px rgb(38 20 31 / .22); }
.pj-body { display: flex; flex-direction: column; gap: 8px; padding: 16px 18px 20px; }
.pj-title { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; }
.pj-title h3 { font: 700 1.2rem/1.3 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace; letter-spacing: -.02em; }
.pj-title h3 a:hover { color: var(--primary); text-decoration: underline; text-underline-offset: 5px; }
.pj-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.pj-chip { display: inline-flex; align-items: center; gap: 4px; min-height: 32px; padding: 0 10px; border: 1px solid var(--control-border); border-radius: 6px; color: var(--text); background: var(--surface); font-size: .75rem; }
.pj-chip:hover { color: var(--primary); border-color: var(--primary); }
.pj-desc { color: var(--muted); font-size: .875rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.pj-tools { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 0; padding: 0; list-style: none; }
.pj-tools li { display: inline-flex; align-items: center; gap: 6px; min-height: 28px; padding: 0 8px; border: 1px solid var(--border); border-radius: 6px; font-size: .75rem; }
@media (prefers-reduced-motion: no-preference) {
  .pj-preview img { transition: transform 260ms var(--motion-ease-out); }
  .pj-card:hover .pj-preview img { transform: translateY(-3px); }
  .pj-chip { transition: color 180ms ease, border-color 180ms ease; }
}
@media (max-width: 760px) {
  .pj-grid { grid-template-columns: 1fr; }
}
</style>
