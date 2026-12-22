# Blog authoring

Posts live in this folder as MDX files. Nothing else needs to change: drop a
file in, rebuild, and the site picks it up.

## Add a post

Create `content/blog/my-post-slug.mdx`:

```mdx
---
title: "A clear, specific title"
description: "One or two sentences for listings, meta tags, and RSS."
date: "2026-11-02"
updated: "2026-11-04" # optional
tags: ["design", "notes"] # optional
draft: false # optional; true hides it in production
canonical: "https://example.com/original-post" # optional
---

Write the post in Markdown / MDX.
```

File names must be lowercase letters, numbers, and dashes. The file name is
the URL slug: `my-post-slug.mdx` → `/blog/my-post-slug/`.

## Drafts and visibility

- Drafts (`draft: true`) appear in `pnpm dev` for preview and are excluded
  from production builds, `/blog`, the sitemap, and `/blog/rss.xml`.
- When there are no published posts, the **Blog** link is hidden from the
  navigation and footer and omitted from the sitemap.
- The first published post automatically enables `/blog/`, the nav/footer
  links, and the sitemap entries.

## Frontmatter rules

| Field | Required | Notes |
| --- | --- | --- |
| `title` | Yes | Plain text. |
| `description` | Yes | Plain text. |
| `date` | Yes | `YYYY-MM-DD`. |
| `updated` | No | `YYYY-MM-DD`; shown when different from `date`. |
| `tags` | No | List of strings. |
| `draft` | No | `true` excludes the post from production. |
| `canonical` | No | Absolute `http(s)` URL overriding the default canonical. |

Read time is estimated at roughly 200 words per minute.

## Supported Markdown

GitHub-flavored Markdown (tables, task lists, strikethrough, autolinks) plus
heading anchors generated from heading text. Code blocks render monochrome —
there is no syntax highlighter, so keep code plain and readable.

## RSS

`/blog/rss.xml` is generated statically from published posts. The feed URL is
also advertised in `/blog` metadata and the blog index header.
