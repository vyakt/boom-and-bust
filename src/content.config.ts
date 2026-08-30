import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const phaseName = z.enum(['displacement', 'boom', 'euphoria', 'distress', 'panic']);

const phase = z.object({
  name: phaseName,
  from: z.string(),
  to: z.string(),
  step: z.number().optional(),
});

const crashes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/crashes' }),
  schema: z.object({
    title: z.string(),
    years: z.string(),
    tagline: z.string(),
    order: z.number(),
    dataDir: z.string().optional(),
    stat: z.object({ value: z.string(), label: z.string() }),
    phases: z.array(phase),
  }),
});

const episodes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/episodes' }),
  schema: z.object({
    title: z.string(),
    years: z.string(),
    tagline: z.string(),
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
  }),
});

export const collections = { crashes, episodes };
