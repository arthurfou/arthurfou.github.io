import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Blog posts: one Markdown file per post in src/content/blog/.
// The file name becomes the URL: my-post.md → /blog/my-post/.
const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(),
    // short label shown on the card, e.g. "control · gpu"
    topic: z.string().optional(),
    // picture for the card and the top of the post, e.g. /assets/img/mppi-lap.jpg
    cover: z.string().optional(),
    // word shown on the card when there is no cover
    placeholder: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
