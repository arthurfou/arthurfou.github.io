# arthurfou.github.io

Source of my personal site: **[arthurfou.github.io](https://arthurfou.github.io/)**.

I am an engineering student at École polytechnique and Mines Paris PSL, working on
AI for robotics: perception, event cameras, computer vision and reinforcement learning.

## About the site

Built with [Astro](https://astro.build): components at build time, plain static HTML
in the browser. Four pages (about, projects, CV, contact), with a light and a dark
theme (the round button in the nav bar). A blog is written but switched off for now
(see [Writing a blog post](#writing-a-blog-post)).

The front-page header is a small thermal camera: warm bodies drift across the sensor
and the visitor's cursor is one more heat source, drawn on a canvas in the site's
blue-to-red palette (`public/assets/js/thermal.js`). The rest of the site is plain
and takes its colours from that palette only: rounded tinted cards, solid near-black
buttons, one font (Geist) for all text, a centred footer.

### Colours

Cards and the nav share four colours, all taken from the thermal header's ramp
(no other colours), defined once in `public/assets/css/style.css` as the classes
`heat-0` to `heat-3`:

| class    | colour      | used for                              |
|----------|-------------|---------------------------------------|
| `heat-0` | red / pink  | the about page, Education on the CV   |
| `heat-1` | violet      | the projects page, Experience         |
| `heat-2` | periwinkle  | the cv page, Skills, the 404 page     |
| `heat-3` | blue        | the contact page                      |

Each class sets four variables (`--hot`, `--hue`, `--near`, `--far`), from the
hottest spot to the coldest zone. A card painted with them gets a band of its
colour at the top, fading into a lightly tinted card, and a thermal glow with a
hot spot in the top-right corner. Dark mode uses less colour in the band and a
stronger hot spot, so the colour still shows on the near-black page.

- **Projects and blog cards** take their colour from `src/lib/heat.ts`: a fixed,
  random-looking order in which no card has the same colour as the one beside it
  or the one above it.
- **Front page and 404 cards** add the class `heat-soft`: the same look with a
  fainter glow, since there are only a few of them.
- **Project windows** (the details that open over the projects page) take the
  colour of their card: under the title, a block tinted with it holds the type,
  status and dates, the links (code, site…) in its top right corner, and the
  where / team / stack list.

### Nav bar

Each page has its colour in the nav: the current page gets a short bar of that
colour with a soft glow behind the word, and hovering another page tints it with
that page's colour. Going from one page to another, the bar slides from the old
word to the new one. This uses cross-document view transitions (CSS only, no
JavaScript): Chrome, Edge and recent Safari animate it, other browsers simply
change page. It is turned off when the system asks for reduced motion.

### Details

- **Buttons** are all the same: near-black with light text, in both themes.
- **Status** ("in progress", "live", "main project") is a dot in the card's colour
  that pulses slowly, then the word.
- **Date ranges** use a chevron drawn in CSS (`.dt-arr`), so it sits at the middle
  of the text whatever the font; the `›` character stays for screen readers.
- **Section headings** of the CV, the contact page and blog posts get a short
  glowing bar in a heat colour underneath.
- **The CV download** is a pill cut from a still frame of the thermal header
  (`public/assets/img/thermal-band.jpg`), right of the page title. Blog posts use the
  same frame behind their title.
- **Text links** ("see all projects", "all posts") are plain text; a bar in the
  thermal colours draws itself under them on hover.

### Files

```
src/
  layouts/Base.astro     head, nav and footer shared by every page
  components/            Nav (with the theme toggle), Footer, HeroHome (thermal
                         header of the front page), PostList (blog cards)
  pages/                 one file per URL: index, projects, cv, contact, 404
                         (projects.astro and cv.astro hold their entries as data
                         at the top of the file); [blog].astro is the list of
                         posts and blog/[...slug].astro one post, both built
                         only when BLOG_PUBLIC is true
  content/blog/          blog posts, one Markdown file each
  lib/heat.ts            order of the card colours
  lib/posts.ts           blog helpers: published posts, reading time, dates
  config.ts              email, links, "last updated", BLOG_PUBLIC
public/assets/           CSS, JS (thermal header, video enlarging), images
                         (project pictures, thermal-band.jpg), og.jpg (the link
                         preview) and cv.pdf, served as they are
```

## Running it locally

```bash
npm install      # once
npm run dev      # http://localhost:4321, reloads on every change
npm run build    # builds the site into dist/
```

## Writing a blog post

Add `src/content/blog/my-post.md`; it is served at `/blog/my-post/`:

```md
---
title: "My post"
date: 2027-01-15
description: "One sentence shown on the card and under the title."
topic: "control · gpu"               # optional, shown on the card
cover: "/assets/img/mppi-lap.jpg"    # optional, card and top of the post
placeholder: "notes"                 # optional, word on the card without a cover
draft: true                          # optional: built with npm run dev only
---
Text in Markdown…
```

The blog is off while `BLOG_PUBLIC` is `false` in `src/config.ts`: no blog page is
built, so `/blog/` and every post answer with the 404 page, in development as on the
live site, and the blog is out of the nav and off the front page. Set it to `true`
to preview the posts with `npm run dev`, or to publish the blog (posts marked
`draft: true` still stay off the live site).

## Publishing

Every push to `main` builds the site and deploys it with GitHub Actions
(`.github/workflows/deploy.yml`). In the repository settings, Pages → Build and
deployment → Source must be set to **GitHub Actions**.

## Contact

[arthur.fournier@polytechnique.edu](mailto:arthur.fournier@polytechnique.edu) ·
[LinkedIn](https://www.linkedin.com/in/arthurfou/) · [GitHub](https://github.com/arthurfou)
