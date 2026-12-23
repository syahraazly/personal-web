<template>
  <section id="skills" class="skills section" aria-labelledby="skills-heading">
    <div class="section-label">
      <h2 id="skills-heading">Skills</h2>
    </div>
    <div class="skill-groups">
      <div v-for="group in groups" :key="group.title" class="skill-group">
        <h3>{{ group.title }}</h3>
        <ul class="skill-chips">
          <li v-for="skill in group.skills" :key="skill"><ToolIcon :name="skill" />{{ skill }}</li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script>
import { skillGroups } from '../data/skills';
import ToolIcon from './ToolIcon.vue';

export default {
  name: 'AppSkills',
  components: { ToolIcon },
  data: () => ({ groups: skillGroups })
};
</script>

<style scoped>
/* Group name on the left, tools on the right, the same rhythm as the term rows. */
.skill-groups { display: grid; }
.skill-group { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 8px 24px; padding-block: 14px; border-top: 1px solid var(--border); }
.skill-group:last-child { border-bottom: 1px solid var(--border); }
.skill-group h3 { padding-top: 6px; font-size: .9375rem; font-weight: 700; line-height: 1.6; }
@media (max-width: 640px) { .skill-group { grid-template-columns: 1fr; } }
.skill-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.skill-chips li { display: inline-flex; align-items: center; gap: 8px; min-height: 34px; padding: 0 10px; border: 1px solid var(--border); border-radius: 3px; background: var(--surface); font-size: .8125rem; }
</style>
