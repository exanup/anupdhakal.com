# Starter code audit

[Optimized browser follow-up](optimized-comparison.md) covers both starters
after tuning, alongside a fresh Gatsby baseline. The original findings below
remain for comparison.

**Recommend Eleventy Excellent, trimmed before adoption.** Only starter that
generated modern and fallback pictures for all five real Markdown images.
Strongest alternative is Cactus if built-in search, TOC and typed publishing
outweigh maintaining a new image pipeline. Use Nano as a layout reference.
The owner chose Eleventy Excellent on 2027-01-01.

[Follow-up Chrome results](browser-comparison.md) cover matched profiles with
real titles, featured images and tailored homepage fixtures. This document
records the earlier source-level comparison.

## Source and test

Pinned source trees and direct package counts including development tools
follow. Counts measure declared dependencies, not browser payload.

-   [Excellent 4.10.0](https://github.com/madrilene/eleventy-excellent/tree/4c6a8d0cd4914ef20d6a0ea52b722f9b5a5ad279)
    uses 43. ISC with bundled MIT and SIL components. Keep notices.
-   [Cactus 8.3.0](https://github.com/chrismwilliams/astro-theme-cactus/tree/a6f7485cf89de38cea647a1809691fd23c4dfb5c)
    uses 37. MIT.
-   [Nano](https://github.com/markhorn-dev/astro-nano/tree/66aa017d614828ba5dba02a9e51a1a714850ad31)
    uses 19. MIT.

[Generated HTML evidence](audit-evidence/starter-comparison.json) records IDs,
image markup, canonicals and element counts for 12 pages. Compare
[legacy baseline](audit-evidence/critical-review.json). All three stock builds
and all fixture builds succeeded.

| Output from four bodies              | Excellent | Cactus  | Nano    |
| ------------------------------------ | --------- | ------- | ------- |
| Matching historical heading IDs      | 40/41     | 40/41   | 41/41   |
| Pages with one h1                    | 4         | 4       | 0       |
| Body pictures with format fallback   | 5/5       | 0/5     | 0/5     |
| Body images offering multiple widths | 4/5       | 0/5     | 0/5     |
| LEMP and SSH pre elements            | 36 + 14   | 36 + 14 | 36 + 14 |
| Separate indented code control       | paragraph | code    | code    |

### Reproduce

Use separate temporary checkouts at linked commits. Node 26.15.1. Use npm
11.21.3 ci for Excellent, pnpm 11.25.0 for Cactus and pnpm 8.15.9 for Nano
(lockfile v6). Use frozen pnpm installs. Disable install lifecycle scripts for
all three as tested. This skips Cactus's explicit Sharp rebuild. Run each
package's build script, including Cactus's postbuild. No production URL
override. Stock checks first.

Copy About and three post bodies from the legacy revision in the baseline. Keep
sibling JPEG and PNG files. Strip frontmatter and the fenced toc placeholder.
Use testabout, test2017, test2018 and test2021 as directory names and titles.
Save index.md below src/posts for Excellent, content/posts for Cactus and
src/content/blog for Nano. Set description to “Testing migrated articles in a
clean environment.” and date to 2021-12-29 (publishDate in Cactus). Build posts
first then add About and rebuild. Inspect dist/blog or dist/posts for Cactus.
Compare heading IDs per page, excluding extra theme UI. In a separate rebuild
append a standalone control paragraph after About's list, a blank line and four
spaces followed by `echo indentedExample`. Excellent emitted a paragraph. Both
Astro themes emitted pre/code.

About used the article renderer. Short test titles and synthetic dates isolate
body rendering. No proof of metadata, exact code whitespace, real URLs, hero
crops, browser selection, performance or deployed behavior. Counts alone cannot
establish copy fidelity. No contact submission or deployment.

## Migration requirements

IDs refer to the [full requirements and launch gates](migration-audit.md). These
findings apply to pinned templates, not framework limits.

### M01–M06 · Build, content, routes and semantics

-   All build static files from local sources. Isolate eventual project under
    beta. Keep lockfile and pin runtime. Excellent uses Nunjucks in Markdown and
    a beta WebC plugin. Remove demo pages, embeds, screenshot helpers and unused
    dependencies. Keep a tested subset. Add explicit content validation and test
    literal template syntax in technical articles.
-   Excellent derives /blog/ paths from titles in src/posts/posts.json. Nano
    uses /blog/ and Cactus /posts/. Use explicit legacy slugs, aliases and
    production slash rules. Preserve publication offsets. Cactus
    src/content.config.ts caps titles at 60 characters. Actual LEMP and SSH
    titles measure 76 and 98. Relax schema before import.
-   Excellent emitted specifications/target instead of specificationstarget.
    Cactus emitted conclusion-1 on SSH instead of conclusion in this build. Pin
    heading IDs per document and verify all 41 after clean and incremental
    builds. Check all 37 TOC destinations.
-   Nano src/styles/global.css sets .animate to zero opacity.
    src/components/Head.astro reveals items via JS timers. Its blog route wraps
    the title in a div and applies .animate to article. Remove visibility
    dependency and add h1. Verify keyboard, zoom and script-free navigation on
    every candidate.

### M07–M13 · Images, code and resource loading

-   [Excellent Markdown renderer](https://github.com/madrilene/eleventy-excellent/blob/4c6a8d0cd4914ef20d6a0ea52b722f9b5a5ad279/src/_config/plugins/markdown.js)
    supplies 650, 960 and 1400 widths. eleventy.config.js supplies WebP/JPEG,
    lazy loading and async decode. The 800px Bible illustration got only 650px.
    The 2048px portrait stopped at 1400. Add source-width and smaller mobile
    candidates. Test sharp screenshots at DPR 2. No automatic caption from alt
    alone. Preserve intentional captions and five linked full-size destinations
    separately.
-   Excellent src/\_config/shortcodes/image.js separately defaults to
    AVIF/WebP/JPEG and eager sizes of 100vw. Filenames use basename and width,
    risking collisions and stale caching. Unify naming, crop rules and actual
    slot sizes across cards and hero. Prioritize measured LCP only.
-   Cactus src/components/blog/Masthead.astro uses a priority constrained 748 ×
    420 cover. Neither Astro starter emitted multiple widths for our body
    images. Both emitted single WebPs with dimensions. Add shared Markdown and
    featured picture handling before considering parity.
-   Excellent disables indented code in Markdown. Re-enable and regression test
    list nesting. Add static TOC. Cactus has Expressive Code and a static
    details TOC defaulting to h2–h4. Check deeper headings. Nano needs TOC too.
    Compare copied code line by line after CDN delivery.
-   Nano preloads four fonts and ships ClientRouter. Excellent preloads its own
    fonts. Cactus defaults to monospace body styling. Restore current typography
    first. Test selective preloads and compressed JS. Cactus runs Pagefind after
    build and imports UI on idle in src/components/Search.astro. Defer to
    intent. For Excellent or Nano start with an on-demand title index.

### M14–M19 · Discovery and hosting

-   All generated static canonicals pointing to demo hosts or localhost.
    Excellent src/\_data/meta.js falls back to localhost and
    src/\_includes/head/meta-info.njk explicitly sets index,follow for robots
    and Googlebot. Require a validated target. Fail closed on beta. Verify
    production sitemap, social images, robots and redirects.
-   Excellent emits WebSite and BlogPosting JSON-LD. Its BlogPosting template
    uses global author and interpolated strings. Serialize validated objects,
    credit Matej Latin on Typography and model Person separately. Both Astro
    article outputs lacked JSON-LD.
-   Excellent src/\_config/plugins/drafts.js treats even the string “false” as
    truthy for BUILD_DRAFTS. Parse explicitly. Cactus centralizes production
    filtering in src/data/post.ts. Nano repeats filters across routes. Test
    drafts across pages, feeds, search and sitemap.
-   Keep Netlify caching configuration optional. Validate ordinary static
    serving and edge 404s. Use immutable caching only for content-hashed paths.
    Keep HTML revalidatable.

### M20–M26 · Shared launch work

No starter demonstrates our verified contact contract. Isolate configurable
endpoint, server verification, receipt, deduplication, delivery and failure
handling. Production must retire Gatsby's existing worker. Beta cannot prove
cleanup on another origin. Run matched cold, warm, no-JS and mobile tests before
promotion. Excellent includes a Pa11y workflow, untested here. Keep optional RSS
deliberately. Review external requests and analytics before enabling any. The
source review alone could not establish a performance winner.
