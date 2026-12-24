<template>
  <div class="site-shell project-detail-page">
    <PageHeader :links="[{ label: 'Work', to: backLink }, { label: 'Drawboard', to: '/drawboard' }]" />
    <main class="detail-main section">
      <template v-if="project">
        <p class="case-category">{{ isProduct ? project.category : project.context }}</p>
        <h1>{{ isProduct ? project.name : project.title }}</h1>
        <p class="detail-purpose">{{ isProduct ? project.purpose : project.summary }}</p>
        <dl class="case-facts">
          <div v-for="fact in facts" :key="fact.label"><dt>{{ fact.label }}</dt><dd>{{ fact.value }}</dd></div>
        </dl>
        <p v-if="link" class="case-release">
          <a class="resource-link" :href="link.href" target="_blank" rel="noopener noreferrer">{{ link.label }} ↗</a>
          <span v-if="link.note" class="release-note">{{ link.note }}</span>
        </p>
        <div class="detail-gallery">
          <DeviceMockup v-for="image in images" :key="image.src" :images="[image]" />
        </div>
        <dl class="term-rows case-rows">
          <div v-for="section in sections" :key="section.title">
            <dt>{{ section.title }}</dt>
            <dd>
              <p v-if="section.text">{{ section.text }}</p>
              <ul v-else class="case-points">
                <li v-for="point in section.points" :key="point.text"><strong v-if="point.lead">{{ point.lead }}.</strong> {{ point.text }}</li>
              </ul>
            </dd>
          </div>
          <div>
            <dt>Tools</dt>
            <dd><ul class="detail-chips"><li v-for="tool in tools" :key="tool"><ToolIcon :name="tool" />{{ tool }}</li></ul></dd>
          </div>
        </dl>
      </template>
      <div v-else><h1>Project not found</h1><NuxtLink :to="backLink" class="resource-link">Back to selected work</NuxtLink></div>
    </main>
    <footer class="site-footer"><NuxtLink :to="backLink">Back to selected work</NuxtLink><span>Syahra Zulya Shania Maghfiroh</span></footer>
  </div>
</template>

<script>
import { createError, useRoute, useSeoMeta } from '#imports';
import { featuredProjects } from '~/data/featuredProjects';
import { engineeringProjects } from '~/data/engineeringProjects';
import DeviceMockup from '~/components/DeviceMockup.vue';
import PageHeader from '~/components/PageHeader.vue';
import ToolIcon from '~/components/ToolIcon.vue';

export default {
  name: 'ProjectDetail',
  components: { DeviceMockup, PageHeader, ToolIcon },
  computed: {
    isProduct() { return this.$route.params.category === 'product'; },
    project() {
      const category = this.$route.params.category;
      if (category !== 'product' && category !== 'developer') return null;
      const list = this.isProduct ? featuredProjects : engineeringProjects;
      return list.find(item => (item.name || item.title).toLowerCase().replace(/\s+/g, '-') === this.$route.params.slug);
    },
    images() { return this.isProduct ? this.project.screens || [this.project.image] : this.project.images; },
    tools() { return this.isProduct ? this.project.tools : this.project.stack; },
    // Software projects keep their shorter shape: the same strip of facts and two rows.
    facts() {
      const p = this.project;
      return this.isProduct ? p.facts : [{ label: 'Role', value: p.role }, { label: 'Access', value: p.access }];
    },
    sections() { return this.isProduct ? this.project.sections : [{ title: 'My role', text: this.project.contribution }]; },
    link() {
      const p = this.project;
      if (this.isProduct) return { href: p.release.href, label: p.release.label, note: p.release.demoNote };
      return p.link ? { href: p.link, label: `Try ${p.title} on TestFlight` } : null;
    },
    backLink() { return { path: '/', query: this.isProduct ? {} : { category: 'developer' }, hash: '#selected-work' }; }
  },
  setup() {
    // Title, description and social preview are part of the server-rendered HTML.
    const route = useRoute();
    const list = route.params.category === 'product' ? featuredProjects : route.params.category === 'developer' ? engineeringProjects : [];
    const project = list.find(item => (item.name || item.title).toLowerCase().replace(/\s+/g, '-') === route.params.slug);
    if (!project) throw createError({ statusCode: 404, statusMessage: 'Project not found' });
    const title = `${project.name || project.title} | Syahra Zulya`;
    const description = project.purpose || project.summary;
    const image = (project.image || project.images[0]).src;
    useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogImage: `https://syahraazly.vercel.app${image}` });
  }
};
</script>

<style scoped>
/* Same chip as the Skills section, so tools read the same everywhere. */
.detail-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.detail-chips li { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 12px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface); font-size: .875rem; }
/* Facts first, so role, time, team and result read at a glance. */
.case-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px 24px; margin: 28px 0 0; padding-block: 16px; border-block: 1px solid var(--border); }
.case-facts dt { color: var(--muted); font-size: .8125rem; }
.case-facts dd { margin: 2px 0 0; font-size: .9375rem; }
.case-release { display: flex; flex-wrap: wrap; align-items: center; gap: 0 16px; margin-top: 12px; }
.case-release .release-note { flex-direction: row; }
.detail-gallery { margin-top: 24px; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
.case-rows { margin-top: 40px; }
.case-rows dd p, .case-points { margin: 0; }
.case-points { display: grid; gap: 10px; padding: 0; list-style: none; }
.case-points li { position: relative; padding-left: 18px; }
.case-points li::before { content: '*'; position: absolute; left: 0; color: var(--primary); }
.case-points strong { color: var(--text); font-weight: 700; }
/* Three phone screens stay on one row on a phone, small enough to scan. */
@media (max-width: 700px) {
  .detail-gallery { grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; }
  .detail-gallery :deep(.device-stage) { padding: 12px 8px; min-height: 0; }
}
</style>
