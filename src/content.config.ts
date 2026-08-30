import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const phase = z.object({
  name: z.enum(['displacement', 'boom', 'euphoria', 'distress', 'panic']),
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

export const collections = { crashes };
