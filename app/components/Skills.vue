<template>
  <section id="skills" class="skills section" aria-labelledby="skills-heading">
    <div class="section-heading">
      <h2 id="skills-heading">Skills</h2>
      <p>Product practice first, backed by the iOS and web engineering I still do hands-on.</p>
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
.skill-groups { display: grid; gap: 28px; max-width: 820px; }
.skill-group h3 { margin-bottom: 10px; color: var(--muted); font-size: .8125rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.skill-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.skill-chips li { display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 12px; border: 1px solid var(--border); border-radius: 6px; background: var(--surface); font-size: .875rem; }
</style>
