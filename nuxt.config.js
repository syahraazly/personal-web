// Hybrid rendering: the portfolio pages are rendered on the server and prerendered at
// build time; the gallery is rendered on every request, uncached; the drawboard and
// photo booth (camera, canvas) render only in the browser.
const SITE_URL = 'https://syahraazly.vercel.app';
const DESCRIPTION = 'Syahra Zulya’s Product & Project Management portfolio. Explore user research, prioritization, planning, and technical delivery, backed by software engineering experience.';

// Runs before first paint so a saved light theme never flashes dark.
const THEME_SCRIPT = "(function(){var t='dark';try{if(localStorage.getItem('syahraazly-theme')==='light')t='light'}catch(e){}document.documentElement.dataset.theme=t})()";

import { defineNuxtConfig } from 'nuxt/config';

export default defineNuxtConfig({
  compatibilityDate: '2026-11-30',
  devtools: { enabled: false },
  css: ['~/assets/css/style.css'],
  postcss: { plugins: { tailwindcss: {}, autoprefixer: {} } },
  app: {
    head: {
      // No data-theme here: the head script owns it, and a value here would be re-applied on
      // hydration and override a saved light theme.
      htmlAttrs: { lang: 'en' },
      title: 'Syahra Zulya | Product & Project Management',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: DESCRIPTION },
        { name: 'theme-color', content: '#191519' },
        { property: 'og:site_name', content: 'Syahra Zulya' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'Syahra Zulya | Product & Project Management' },
        { property: 'og:description', content: DESCRIPTION },
        { property: 'og:image', content: `${SITE_URL}/lily-ascii-terang-1280.jpg` },
        { name: 'twitter:card', content: 'summary_large_image' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/avatar-syahraazly.svg' },
        { rel: 'icon', type: 'image/png', href: '/avatar-syahraazly.png' },
        { rel: 'apple-touch-icon', href: '/avatar-syahraazly.png' }
      ],
      script: [{ innerHTML: THEME_SCRIPT, tagPosition: 'head' }],
      noscript: [{ textContent: 'Most of this portfolio works without JavaScript; the photo booth and drawboard need it.' }]
    }
  },
  runtimeConfig: { public: { siteUrl: SITE_URL } },
  routeRules: {
    '/': { prerender: true },
    '/projects/**': { prerender: true },
    '/drawboard': { ssr: false },
    // No cache: a cached copy kept serving the old line after someone posted a drawing.
    '/drawboard/gallery': { ssr: true },
    '/about': { redirect: '/#experience' }
  },
  // The gallery is rendered on every request and the drawboard is client-only,
  // so the link crawler must not freeze either of them at build time.
  nitro: { prerender: { crawlLinks: true, routes: ['/', '/sitemap.xml'], ignore: ['/drawboard'] } },
  // Keep the existing Vercel variable names for the browser-side Supabase client.
  vite: {
    define: {
      'process.env.VUE_APP_SUPABASE_URL': JSON.stringify(process.env.VUE_APP_SUPABASE_URL || ''),
      'process.env.VUE_APP_SUPABASE_KEY': JSON.stringify(process.env.VUE_APP_SUPABASE_KEY || '')
    }
  }
});
