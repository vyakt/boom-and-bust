import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const phaseName = z.enum(['displacement', 'boom', 'euphoria', 'distress', 'panic']);

const phase = z.object({
  name: phaseName,
  from: z.string(),
  to: z.string(),
  step: z.number().optional(),
});

const cited = z.object({
  text: z.string().min(1),
  source: z.string().min(1),
  // Routes are directory-style, so a href without its trailing slash 404s.
  link: z
    .object({
      href: z.string().startsWith('/').endsWith('/'),
      label: z.string().min(1),
    })
    .optional(),
});

const humanCost = z.object({
  lede: z.string().min(1),
  tolls: z
    .array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
        source: z.string().min(1),
      }),
    )
    .min(1)
    .max(3),
  vignette: cited.optional(),
  aftermath: cited.optional(),
});

const crashes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/crashes' }),
  schema: z.object({
    title: z.string(),
    years: z.string(),
    tagline: z.string(),
    searchTitle: z.string().min(1),
    searchDescription: z.string().min(1),
    order: z.number(),
    dataDir: z.string().optional(),
    stat: z.object({ value: z.string(), label: z.string() }),
    phases: z.array(phase),
    humanCost,
  }),
});

const episodes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/episodes' }),
  schema: z.object({
    title: z.string(),
    years: z.string(),
    tagline: z.string(),
    searchTitle: z.string().min(1),
    searchDescription: z.string().min(1),
    order: z.number(),
    place: z.string(),
    dataDir: z.string().optional(),
    stats: z.array(z.object({ value: z.string(), label: z.string() })).length(3),
    phases: z.array(phaseName),
    loop: z.object({
      source: z.string(),
      sourceNote: z.string(),
      intermediary: z.string(),
      intermediaryNote: z.string(),
      asset: z.string(),
      assetNote: z.string(),
      feedback: z.string(),
      caption: z.string(),
    }),
    humanCost,
  }),
});

export const collections = { crashes, episodes };
