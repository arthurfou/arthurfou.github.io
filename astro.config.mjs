// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://arthurfou.github.io",
  // /projects/ is built as projects/index.html, which GitHub Pages serves
  // at both /projects and /projects/.
  build: { format: "directory" },
  // Keep the whitespace as written: compression glues words to inline
  // tags that start a new line ("by<strong>41%").
  compressHTML: false,
});
