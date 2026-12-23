<template>
  <div class="site-shell project-detail-page">
    <header class="detail-header">
      <NuxtLink class="brand" to="/#home">Syahra Zulya <span> / Product &amp; Project</span></NuxtLink>
      <NuxtLink :to="backLink" class="detail-back">← Selected work</NuxtLink>
    </header>
    <main class="detail-main section">
      <template v-if="project">
        <p class="case-category">{{ isProduct ? project.category : project.context }}</p>
        <h1>{{ isProduct ? project.name : project.title }}</h1>
        <p class="detail-purpose">{{ isProduct ? project.purpose : project.summary }}</p>
        <div class="detail-layout">
          <div>
            <div class="detail-contribution">
              <h2>My contribution</h2>
              <p class="case-role">{{ project.role }}</p>
              <p>{{ isProduct ? project.summary : project.contribution }}</p>
            </div>
            <div v-if="isProduct" class="case-details">
              <div v-for="part in project.story" :key="part.title">
                <h2>{{ part.title }}</h2>
                <p>{{ part.text }}</p>
              </div>
            </div>
            <section class="detail-tools" aria-labelledby="detail-tools-title">
              <h2 id="detail-tools-title">Tools &amp; frameworks</h2>
              <ul v-if="isProduct" class="project-tools">
                <li v-for="tool in project.tools" :key="tool" class="project-tool">
                  <span class="tool-icon" aria-hidden="true"><img v-if="toolInfo[tool].icon" :src="`/tool-icons/icon-${toolInfo[tool].icon}.svg`" alt="" /><span v-else>{{ toolInfo[tool].initial }}</span></span>
                  <span class="tool-copy"><strong>{{ tool }}</strong><span>{{ toolInfo[tool].description }}</span></span>
                </li>
              </ul>
              <ul v-else class="skill-tags"><li v-for="tool in project.stack" :key="tool">{{ tool }}</li></ul>
            </section>
            <a v-if="isProduct" class="resource-link" :href="project.release.href" target="_blank" rel="noopener noreferrer">{{ project.release.label }} ↗</a>
            <p v-if="isProduct && project.release.demoNote" class="release-note">{{ project.release.demoNote }}</p>
            <a v-if="!isProduct && project.link" class="resource-link" :href="project.link" target="_blank" rel="noopener noreferrer">Try FitChick on TestFlight ↗</a>
            <p v-if="!isProduct && !project.link" class="project-access">{{ project.access }}</p>
          </div>
          <div class="detail-gallery">
            <DeviceMockup v-for="image in images" :key="image.src" :images="[image]" />
          </div>
        </div>
      </template>
      <div v-else><h1>Project not found</h1><NuxtLink :to="backLink" class="resource-link">Back to selected work</NuxtLink></div>
    </main>
    <footer class="site-footer"><NuxtLink :to="backLink">← Back to selected work</NuxtLink><span>Syahra Zulya Shania Maghfiroh</span></footer>
  </div>
</template>

<script>
import { createError, useRoute, useSeoMeta } from '#imports';
import { featuredProjects, toolInfo } from '~/data/featuredProjects';
import { engineeringProjects } from '~/data/engineeringProjects';
import DeviceMockup from '~/components/DeviceMockup.vue';

export default {
  name: 'ProjectDetail',
  components: { DeviceMockup },
  data: () => ({ toolInfo }),
  computed: {
    isProduct() { return this.$route.params.category === 'product'; },
    project() {
      const category = this.$route.params.category;
      if (category !== 'product' && category !== 'developer') return null;
      const list = this.isProduct ? featuredProjects : engineeringProjects;
      return list.find(item => (item.name || item.title).toLowerCase().replace(/\s+/g, '-') === this.$route.params.slug);
    },
    images() { return this.isProduct ? this.project.screens || [this.project.image] : this.project.images; },
    backLink() { return { path: '/', query: this.isProduct ? {} : { category: 'developer' }, hash: '#project' }; }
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
