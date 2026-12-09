<template>
  <section id="contact" class="contact section" aria-labelledby="contact-heading">
    <h2 id="contact-heading">Get in touch</h2>
    <p>I’m looking for product and project management roles. If you’re hiring or would like to talk about a project, email me.</p>
    <a class="contact-email" href="mailto:syahraazly@gmail.com">syahraazly@gmail.com</a>
    <div class="career-resources" aria-label="CV">
      <a class="resource-link" :href="careerLinks.cv" target="_blank" rel="noopener noreferrer">Read my CV</a>
    </div>
    <ProfileAssistant />
  </section>
</template>

<script>
import { careerLinks } from '../data/profile';
import ProfileAssistant from './ProfileAssistant.vue';

export default { name: 'AppContact', components: { ProfileAssistant }, data: () => ({ careerLinks }) };
</script>
