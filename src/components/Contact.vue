<template>
  <section id="contact" class="contact section" aria-labelledby="contact-heading">
    <p class="eyebrow">Let's connect</p>
    <h1 id="contact-heading">Let's talk product &amp;<br>project management.</h1>
    <p>I'm exploring product and project management roles, combining user research and prioritization with planning, coordination, and technical delivery.</p>
    <a class="button button-primary" href="mailto:syahraazly@gmail.com">Discuss a product or project role</a>
    <a class="contact-email" href="mailto:syahraazly@gmail.com">syahraazly@gmail.com</a>
    <div class="career-resources" aria-label="CV and portfolio">
      <a class="resource-link" :href="careerLinks.cv" target="_blank" rel="noopener noreferrer">Read my CV</a>
      <a class="resource-link" :href="careerLinks.portfolio" target="_blank" rel="noopener noreferrer">Explore my portfolio</a>
    </div>
    <ProfileAssistant />
  </section>
</template>

<script>
import { careerLinks } from '../data/profile';
import ProfileAssistant from './ProfileAssistant.vue';

export default { name: 'AppContact', components: { ProfileAssistant }, data: () => ({ careerLinks }) };
</script>
