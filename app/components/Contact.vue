<template>
  <section id="contact" class="contact section" aria-labelledby="contact-heading">
    <h2 id="contact-heading">Get in touch</h2>
    <p>I’m looking for product and project management roles. If you’re hiring or would like to talk about a project, email me.</p>
    <a class="contact-email" href="mailto:syahraazly@gmail.com">syahraazly@gmail.com</a>
    <ul class="connect-links" aria-label="Connect">
      <li v-for="link in links" :key="link.label">
        <a class="connect-pill" :href="link.href" v-bind="external(link)">
          <AppIcon :name="link.icon" size="18" aria-hidden="true" />{{ link.label }}
        </a>
      </li>
    </ul>
    <ProfileAssistant />
  </section>
</template>

<script>
import AppIcon from './AppIcon.vue';
import { connectLinks } from '../data/profile';
import ProfileAssistant from './ProfileAssistant.vue';

export default {
  name: 'AppContact',
  components: { AppIcon, ProfileAssistant },
  data: () => ({ links: connectLinks.filter(link => link.href) }),
  methods: {
    external(link) {
      return link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    }
  }
};
</script>

<style scoped>
.connect-links { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 10px; margin: 24px 0 0; padding: 0; list-style: none; }
.connect-pill { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 14px; border: 1px solid var(--control-border); border-radius: 30px; color: var(--text); background: var(--surface); font-size: .875rem; white-space: nowrap; }
.connect-pill .app-icon { color: var(--primary); }
.connect-pill:hover { color: var(--primary); border-color: var(--primary); }
.connect-pill:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  .connect-pill { transition: color 180ms ease, border-color 180ms ease; }
}
@media (max-width: 420px) {
  .connect-links { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
