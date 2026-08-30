import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

// Served from a project subdirectory on GitHub Pages, so every internal link
// goes through src/lib/url.ts rather than a bare "/" path.
export default defineConfig({
  site: 'https://vyakt.github.io',
  base: '/boom-and-bust',
  integrations: [mdx()],
});
