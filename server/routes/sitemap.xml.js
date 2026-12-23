import { defineEventHandler, setHeader } from 'h3';
import { featuredProjects } from '~~/app/data/featuredProjects.js';
import { engineeringProjects } from '~~/app/data/engineeringProjects.js';

// Prerendered at build time (nitro.prerender.routes in nuxt.config).
const SITE = 'https://syahraazly.vercel.app';
const slug = text => text.toLowerCase().replace(/\s+/g, '-');

export default defineEventHandler(event => {
  const paths = [
    '/',
    ...featuredProjects.map(project => `/projects/product/${slug(project.name)}`),
    ...engineeringProjects.map(project => `/projects/developer/${slug(project.title)}`),
    '/drawboard',
    '/drawboard/gallery'
  ];
  setHeader(event, 'content-type', 'application/xml; charset=utf-8');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(path => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')}\n</urlset>\n`;
});
