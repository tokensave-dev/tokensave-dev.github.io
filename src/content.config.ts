import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Blog posts: one Markdown file per post in src/content/blog/.
// The file name (without .md) is the URL slug: /blog/<file-name>/.
const blog = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string().default("TokenSave maintainers"),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// Latest changelog per product, shown on /changelog/: one Markdown file per product in
// src/content/changelog/ (cli.md, plugins.md, benchmarks.md). Each holds only the latest released section,
// copied from that repository's CHANGELOG.md when it releases. Omit version for unreleased changes.
// Set versioned: false for a product that is never released (benchmarks): it shows its latest changes on main.
const changelog = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/changelog" }),
  schema: z.object({
    product: z.string(),
    version: z.string().optional(),
    versioned: z.boolean().default(true),
    date: z.coerce.date(),
    releaseUrl: z.url().optional(),
    sourceUrl: z.url(),
    order: z.number().int(),
  }),
});

export const collections = { blog, changelog };
