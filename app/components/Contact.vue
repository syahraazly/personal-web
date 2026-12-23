<template>
  <section id="contact" class="contact section" aria-labelledby="contact-heading">
    <div class="section-label">
      <h2 id="contact-heading">Get in touch</h2>
    </div>
    <!-- The closing line is the one place the reading column speaks up a size. -->
    <p class="contact-line">I’m looking for product and project management roles. If you’re hiring or would like to talk about a project, write to <a href="mailto:syahraazly@gmail.com">syahraazly@gmail.com</a>.</p>
    <ul class="connect-links" aria-label="Elsewhere">
      <li v-for="(link, index) in links" :key="link.label">
        <span v-if="index" class="text-switch-sep" aria-hidden="true">/</span>
        <a :href="link.href" v-bind="external(link)">{{ link.label }}<span v-if="link.href.startsWith('http')" class="connect-out" aria-hidden="true">↗</span></a>
      </li>
    </ul>
    <p class="contact-mutual">Or just say hi on Instagram, let’s be mutuals: <a :href="instagram" target="_blank" rel="noopener noreferrer">@syahraazly<span class="connect-out" aria-hidden="true">↗</span></a></p>
  </section>
</template>

<script>
import { connectLinks } from '../data/profile';

export default {
  name: 'AppContact',
  data: () => ({
    links: connectLinks.filter(link => link.href && !link.href.startsWith('mailto:')),
    instagram: connectLinks.find(link => link.label === 'Instagram').href
  }),
  methods: {
    external(link) {
      return link.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    }
  }
};
</script>

<style scoped>
.contact-line { max-width: 34em; font-size: clamp(1.05rem, 2.2vw, 1.25rem); line-height: 1.7; }
.contact-line a { color: var(--primary); text-decoration: underline; text-underline-offset: 5px; overflow-wrap: anywhere; }
.contact-line a:hover { color: var(--primary-hover); }
/* External links carry ↗ because they leave the site; the rest do not. */
.connect-links { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; margin: 20px 0 0; padding: 0; list-style: none; font-size: .875rem; }
.connect-links li { display: inline-flex; align-items: baseline; gap: 8px; }
.connect-links a { display: inline-flex; align-items: center; min-height: 44px; color: var(--text); text-decoration: underline; text-decoration-color: var(--control-border); text-underline-offset: 5px; }
.connect-out { margin-left: .4ch; text-decoration: none; }
.contact-mutual { margin-top: 4px; color: var(--muted); font-size: .875rem; }
.contact-mutual a { color: var(--text); text-decoration: underline; text-decoration-color: var(--control-border); text-underline-offset: 5px; }
.contact-mutual a:hover { color: var(--primary); text-decoration-color: currentColor; }
.connect-links a:hover { color: var(--primary); text-decoration-color: currentColor; }
</style>
