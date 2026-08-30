import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

// Served from a project subdirectory on GitHub Pages, so every internal link
// goes through src/lib/url.ts rather than a bare "/" path.
export default defineConfig({
  site: 'https://www.pratyaksha.in',
  base: '/boom-and-bust',
  integrations: [mdx()],
});
