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
    <div v-if="selectedCategory === 'product'" class="work-grid">
      <article v-for="project in projects" :key="project.name" class="work-card">
        <router-link class="work-preview" :to="{ name: 'project-detail', params: { category: 'product', slug: project.name.toLowerCase() } }">
            <DeviceMockup :images="project.screens || [project.image]" compact />
            <div class="work-card-content">
              <p class="case-category">{{ project.category }}</p>
              <h3>{{ project.name }}</h3>
              <p class="work-purpose">{{ project.purpose }}</p>
              <p v-if="project.release.demoNote" class="release-note">{{ project.release.demoNote }}</p>
              <p class="project-label">Tools &amp; frameworks</p>
              <ul class="work-tool-list" aria-label="Tools and frameworks">
                <li v-for="tool in project.tools" :key="tool">
                  <span class="tool-icon" aria-hidden="true">
                    <img v-if="toolInfo[tool].icon" :src="`/tool-icons/icon-${toolInfo[tool].icon}.svg`" alt="" />
                    <span v-else>{{ toolInfo[tool].initial }}</span>
                  </span>
                  {{ tool }}
                </li>
              </ul>
              <span class="work-open">View project <span aria-hidden="true">↗</span></span>
            </div>
          </router-link>
      </article>
    </div>
    <div v-else class="work-grid developer-grid">
      <article v-for="project in engineeringProjects" :key="project.title" class="work-card">
        <router-link class="work-preview" :to="{ name: 'project-detail', params: { category: 'developer', slug: project.title.toLowerCase().replace(/\s+/g, '-') } }">
            <DeviceMockup :images="[project.images[0]]" compact />
            <div class="work-card-content">
              <p class="case-category">{{ project.context }}</p>
              <h3>{{ project.title }}</h3>
              <p class="work-purpose">{{ project.summary }}</p>
              <p class="project-label">Tools &amp; frameworks</p>
              <ul class="skill-tags" aria-label="Technologies used"><li v-for="item in project.stack" :key="item">{{ item }}</li></ul>
              <span class="work-open">View project <span aria-hidden="true">↗</span></span>
            </div>
          </router-link>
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
      <p class="technical-foundation"><strong>Technical foundation</strong> JavaScript, Vue.js, Swift / SwiftUI, REST APIs, databases, Git, and Postman.</p>
    </div>
  </section>
</template>

<script>
import { engineeringProjects } from '../data/engineeringProjects';
import { featuredProjects, toolInfo } from '../data/featuredProjects';
import DeviceMockup from './DeviceMockup.vue';

export default {
  name: 'AppProject',
  components: { DeviceMockup },
  data() {
    return {
      engineeringProjects,
      selectedCategory: this.$route.query.category === 'developer' ? 'developer' : 'product',
      toolInfo,
      projects: featuredProjects
    };
  }
};
</script>
