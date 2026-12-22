# @mosaic/web

The MOSAIC marketing site: a statically exported Next.js App Router app that
implements `DESIGN-WEB.md` with the monochrome design language from
`DESIGN.md`.

- **Framework:** Next.js 16 + React 19, `output: "export"` (no server runtime).
- **Styling:** Tailwind CSS v4 utilities written inline in the component files,
  backed by design tokens declared in `src/app/globals.css`. No UI kit or
  animation library; scroll reveals and the Timer band flip clock use CSS
  keyframes. Inter + JetBrains Mono via `next/font`.
- **Content:** links and site metadata live in `content/site.ts`; blog posts are
  MDX files in `content/blog/`.
- **Output:** static files in `apps/web/dist/` (ignored by git).

Everything is static. Changing a link, platform, or post requires editing the
file and rebuilding.

## Commands

Run from the repository root:

```bash
pnpm install
pnpm web:dev       # dev server at http://localhost:3000
pnpm web:build     # static export into apps/web/dist
pnpm --filter @mosaic/web typecheck
pnpm --filter @mosaic/web lint
pnpm lint          # Biome across the repo
pnpm typecheck     # Turbo typecheck across the repo
```

`apps/web` is a normal pnpm workspace package (`@mosaic/web`) wired into the
root `turbo.json` build, dev, lint, and typecheck tasks.

## Site configuration

Edit `apps/web/content/site.ts`. Every link is optional: leave a string empty
and every surface that references it (nav, mobile menu, hero, CTA, footer,
metadata, sitemap) hides it on the next build. No placeholder destinations or
fake availability claims are rendered.

| Field | Purpose | Default |
| --- | --- | --- |
| `name` | Brand name and metadata title | `Mosaic` |
| `tagline` | Footer tagline | `A quiet record of the work.` |
| `description` | Meta description and RSS description | site description |
| `links.github` | Source repo: `STAR US ↗` button, fallback `STAR ON GITHUB ↗`, footer `Source` | `https://github.com/heyitsadityaa/mosaic` |
| `links.download` | Primary `GET THE APP` target and `DIRECT DOWNLOAD` (APK, GitHub Releases, zip) | `https://github.com/heyitsadityaa/mosaic/releases/latest` |
| `links.playStore` | Google Play listing | empty |
| `links.appStore` | App Store listing | empty |
| `links.productHunt` | Product Hunt launch page | empty |
| `links.signIn` | Web sign-in destination | empty |
| `links.privacy` | Privacy policy URL | empty |
| `links.terms` | Terms of service URL | empty |
| `platforms` | Launch platforms in the fine print | `[]` |

### Primary CTA

`getPrimaryCta()` in `src/lib/links.ts` resolves the main action in this order:

1. If any of `download`, `playStore`, or `appStore` is set: `GET THE APP` opens
   the first configured destination directly in a new tab (`download` →
   `playStore` → `appStore`). With the default config, `GET THE APP` and
   `DIRECT DOWNLOAD` share the latest GitHub Release URL.
2. Else if `github` is set: `STAR ON GITHUB ↗` → the repository.
3. Else: no primary CTA is rendered.

The primary CTA appears only in the hero section. There is no `/download` route;
download and store links all point directly to their configured external
destinations.

### Fine print and secondary links

- Fine print starts as `GOOGLE SIGN-IN ONLY`. Platforms are appended only when
  they are known: inferred from configured store links (`appStore` → iOS,
  `playStore` → Android) or listed explicitly in `platforms`.
- When `links.github` is set, `STAR US ↗` renders as the header button (in place
  of the primary CTA) and in the mobile menu, as an outlined secondary button in
  the hero and CTA section, and as a `Source` link in the footer.
- `playStore`, `appStore`, `download`, and `productHunt` render as plain
  monochrome text links when configured. `DIRECT DOWNLOAD` appears in the CTA
  section only; the footer omits it. There are no fake store badges.
- `privacy` and `terms` populate the footer `LEGAL` column. The column is
  omitted while both are empty.
- `signIn` renders `SIGN IN` in the nav and mobile menu; it is omitted while
  empty.

## Blog

Posts are MDX files in `apps/web/content/blog/*.mdx`. See
`apps/web/content/blog/README.md` for the frontmatter reference and authoring
details.

- Routes: `/blog/` and `/blog/<slug>/` plus `/blog/rss.xml`, all statically
  generated. `/sitemap.xml` and `/robots.txt` are generated at build time.
- Drafts (`draft: true`) preview in `next dev` and are excluded from production
  builds, the blog index, RSS, and the sitemap.
- While there are no published posts, `/blog/` is `noindex` and the **Blog**
  link is hidden from the nav and footer. Publishing the first post enables
  both automatically.
- Each post supports `title`, `description`, `date`, optional `updated`,
  `tags`, `draft`, and `canonical`. Read time is estimated at ~200 words per
  minute.
- Markdown is rendered with `next-mdx-remote` (RSC), `remark-gfm`, and
  `rehype-slug` for heading anchors. No syntax highlighter; code blocks are
  intentionally monochrome.
- `apps/web/dist/blog/__no-posts__/` is a build-time placeholder that returns
  `notFound()` and `noindex`. It exists only so `output: "export"` has a
  `[slug]` route when no posts are published, and it is not linked anywhere.

## Site URL and metadata

`NEXT_PUBLIC_SITE_URL` sets the canonical origin for metadata, canonical
links, Open Graph/Twitter URLs, the RSS feed, `sitemap.xml`, and `robots.txt`.
Trailing slashes are stripped. When unset it falls back to
`http://localhost:3000`, which is fine for local previews but **must be set to
the production origin at build time**:

```bash
NEXT_PUBLIC_SITE_URL=https://mosaic.example.com pnpm web:build
```

Browser tab titles use `Mosaic` (or `<page> — Mosaic` for inner pages), while
the tagline `A quiet record of the work.` appears only in the footer.

## Appearance (light / dark / system)

The header on tablet and desktop and the mobile menu include a sharp segmented
`LIGHT / DARK / SYSTEM` control:

- `SYSTEM` follows the operating system `prefers-color-scheme` and reacts live
  when the OS theme changes.
- `LIGHT` and `DARK` override the OS until changed back to `SYSTEM`.
- The choice is persisted in `localStorage` under `mosaic-theme` and shared
  across tabs.
- An inline bootstrap script sets `data-theme` before paint so there is no
  flash on reload. Without JavaScript, the site still follows
  `prefers-color-scheme`.

The dark bands (timer, CTA, footer) stay dark in both themes.

The share image is a committed static file at `public/og.png` (1200×630),
referenced as `/og.png` from `src/lib/seo.ts`. It is a plain static export
asset (no dynamic image route). If the hero copy or share design changes,
replace `public/og.png` and update `OG_IMAGE.alt` in `src/lib/seo.ts`.

Metadata helpers in `src/lib/seo.ts` (`buildOpenGraph`, `buildTwitter`) keep
`og:type`, `og:site_name`, `og:locale`, and image tags on every page. Blog
posts emit `og:type=article` with published/modified times and tags.

## Static export and deployment

`next.config.ts` sets:

- `output: "export"` — static HTML in `apps/web/dist/`
- `distDir: "dist"` — writes the static export to `dist/` instead of `out/`
  while build manifests remain in `.next/`
- `images.unoptimized: true` — no image optimization server
- `trailingSlash: true` — routes emit `index.html` inside directory paths
- `reactStrictMode: true`
- `turbopack.rules["*.css"].loaders = ["@tailwindcss/turbopack"]` — Tailwind
  CSS v4 is compiled by Turbopack with no PostCSS config

Deploy `apps/web/dist/` to any static host (GitHub Pages, Cloudflare Pages,
Netlify, S3, nginx, etc.). The host must serve directory `index.html` files and
404s from `404.html`. Preview locally with:

```bash
pnpm web:build
python3 -m http.server 4173 --directory apps/web/dist
```

Because the site is fully static, links, platforms, blog posts, sitemap entries,
and redirect targets only change after a rebuild. `NEXT_PUBLIC_SITE_URL` is
read at build time.

## Structure

```
apps/web/
├── content/
│   ├── site.ts              # links, platforms, brand config
│   └── blog/                # MDX posts + authoring README
├── public/
│   └── og.png               # 1200×630 share image
└── src/
    ├── app/                 # routes: landing, blog, 404, RSS, sitemap, robots
    ├── components/
    │   ├── layout/          # Nav, Footer, Reveal
    │   ├── sections/        # Hero, Manifesto, TheGrid, Timer, Record, Principles, App, CTA
    │   ├── product/         # rebuilt app screens, heatmaps, habit cards, flip clock
    │   └── ui/              # buttons, text links, mark, icons, theme control
    └── lib/                 # links/CTA helpers, SEO helpers, blog loader, heatmap data
```

## Design constraints

- Palette, type ramp, spacing, hairlines, and radius roles follow
  `DESIGN-WEB.md` and `DESIGN.md`. Tokens live in `src/app/globals.css`.
- Color appears only in the heatmap ramp and the Profile avatar ring inside the
  Profile mockup. No shadows, no rounded buttons, no gradients elsewhere.
- App screens (`05 Timer Minimized`, `03 Habits`, `07 Analytics`,
  `08 Profile`) are rebuilt as live, theme-aware, non-interactive DOM/CSS
  mockups (`role="img"` with descriptive `aria-label`). They are static
  illustrations, not working controls.
- The Timer band flip clock loops `00:42:00 → 00:43:00 → 00:42:00` once a
  second while in view. Its split-flap animation is adapted from the
  [8StarLabs UI Flip Clock](https://ui.8starlabs.com/docs/components/flip-clock)
  using its CSS keyframes (old top flap falls, then the new bottom flap lands)
  on changed digits only, restyled to MOSAIC's sizes, typography, chalk cells,
  ink digits, and seam. It pauses its interval off-screen.
- Appearance defaults to `SYSTEM` (`prefers-color-scheme`), with a persistent
  `LIGHT / DARK / SYSTEM` override in the header and mobile menu; the timer
  band is always dark.
- The site respects `prefers-reduced-motion`: transforms, stagger, smooth
  scroll, and menu transitions are disabled, and the flip clock swaps digits
  instantly; content stays visible.
- Accessibility: skip link, focus-visible outlines, focus-trapped mobile menu
  that closes on Escape and restores focus, 44×44 touch targets, semantic
  headings, and labeled heatmaps.
