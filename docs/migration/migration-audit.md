# Website migration preservation audit

**Audit date:** 2026-10-04, Asia/Kathmandu. **Status:** Findings delivered;
account-only contact verification remains open.

The current site implements the mechanism described in the ticket: source images
become several compressed files at build time, and generated HTML lets the
browser choose format and resolution. It also delivers substantive static HTML,
self-hosts fonts, splits JavaScript by route, prefetches navigation data, and
caches resources through hosting infrastructure and a service worker. These
outcomes can survive a framework change without preserving Gatsby itself.

Existing defects should be corrected: no canonical link elements or JSON-LD,
React hydration errors, zoom restrictions in one of two viewport tags, mobile
navigation hidden without JavaScript, and Netlify-dependent contact processing.
The old service worker is a particular production promotion risk. Google ranking
causation is unknown; second position for the owner's name is owner-reported,
not measured here.

### Critical review

**Two content risks need explicit checks.** The SSH article loses nine
address-like strings without JavaScript, including both Git clone examples. The
Typography article explicitly credits Matej Latin. A blanket author template
would misattribute it. See sections 5–6 and checks M05, M10 and M15.

[Review evidence](audit-evidence/critical-review.json) reconciles the saved
browser traces, local output inventory, live headings, image links and fresh
read-only GETs. I rechecked pinned package code against Yarn tarball hashes. The
original temporary build directory had expired. Build and browser numbers below
are from the retained run. Follow-up response Date headers disagree with the
session calendar, so they are recorded verbatim only as server metadata.

## 1. Scope, evidence and provenance

This is an audit and migration requirements artifact, dated 2026-10-04. The
replacement site was started later, on 2027-01-01. See the
[stock template plan](stock-excellent-plan.md). During the audit, no replacement
application, replacement framework installation, domain configuration, contact
submission, or deployment was performed. Changes were confined to `beta/`,
where these notes first lived; legacy
source, manifests and lockfile remain unchanged.

Evidence labels:

-   **Verified:** Source/lockfile establishes repository facts;
    output/responses/browser observations establish delivery facts.
-   **Configured:** Explicit setting, without demonstrated effective behavior.
-   **Inferred:** Expected consequence, distinguished from measurement.
-   **Unverified:** Evidence unavailable or insufficient.
-   **Decision:** Proposed migration requirement or audit default, not an
    implemented change.

Source baseline: commit `75f89bf23fcfa401d446cb117dbeca3348294d01`, 2022-09-11,
“Add spam filter for contact form”. The initial checkout had no
dependencies/cache/output. An isolated copy under
`/private/tmp/anupdhakal-audit/source` was built using the existing frozen Yarn
lockfile. Official Node **16.17.0**, checksum-verified, and Yarn **1.22.19**
reproduced the declared toolchain; host Node 24.21.0 was not substituted.

Build conditions: macOS ARM64, two Gatsby workers, telemetry disabled, CI mode,
Husky disabled in the temporary copy, npm/Yarn/XDG caches redirected into
temporary storage, no copied `.env` secrets. Package installation and font
downloads needed network access. Cold build: **33.270 seconds Gatsby / 34.09
seconds Yarn**. Unchanged cached build: **22.641 / 23.28 seconds**, zero new
queries but all 11 Gatsby HTML pages emitted. The experimental flag did not
demonstrate skipping unchanged HTML.

Environment failures were resolved without changing source: Sharp cache and
Gatsby config needed writable temporary locations; macOS FSEvents blocked cached
builds under the sandbox, polling did not resolve it, and the permitted
temporary build succeeded. These are audit environment constraints, not
established production defects.

Live HTML identifies Gatsby 4.22.1. Homepage/about/blog/contact image URL sets
match reproduced output. Homepage page-data substantive query values match; six
differences are node IDs, consistent with filesystem location differences.
Several main JS filenames match. This is strong correspondence, **not proof of
the deployed commit**. Live HTML includes Cloudflare-injected scripts and
differs in size. Fonts downloaded today total 92,372 bytes versus 82,072 live;
remote build inputs are not fully deterministic.

### Evidence files

Retained evidence is in `docs/migration/audit-evidence/`. Dependencies, runtimes, caches
and generated legacy application output stay outside the repository.

| Evidence                                                                                                                                                     | Establishes                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| [dependency-inventory.json](audit-evidence/dependency-inventory.json)                                                                                        | Declared dependencies, resolved lock entries, source hashes                           |
| [configured-plugins.json](audit-evidence/configured-plugins.json)                                                                                            | Order/nesting/options; function-valued resolvers require source inspection            |
| [upstream-packages.json](audit-evidence/upstream-packages.json)                                                                                              | Exact-version upstream packages inspected                                             |
| [build-observations.json](audit-evidence/build-observations.json), [cold log](audit-evidence/build-log.txt), [cached log](audit-evidence/warm-build-log.txt) | Build/output counts and cache behavior                                                |
| [source-image-inventory.json](audit-evidence/source-image-inventory.json)                                                                                    | All 11 source images, dimensions and disk sizes                                       |
| [http-observations.json](audit-evidence/http-observations.json)                                                                                              | Initial route statuses, identity-encoded body sizes and headers                       |
| [asset-and-redirect-observations.json](audit-evidence/asset-and-redirect-observations.json)                                                                  | Redirects, compressed bodies, fonts, cache policies, unresolved beta host             |
| [live-dom-summary.json](audit-evidence/live-dom-summary.json)                                                                                                | Initial metadata, image markup, headings, IDs, forms and scripts                      |
| [local-live-comparison.json](audit-evidence/local-live-comparison.json)                                                                                      | Repository/output correspondence and node-ID differences                              |
| [content-and-url-baseline.json](audit-evidence/content-and-url-baseline.json)                                                                                | Six source hashes/frontmatter; generated main text, headings, IDs and links           |
| [browser-observations.json](audit-evidence/browser-observations.json), [performance-summary.json](audit-evidence/performance-summary.json)                   | 21 browser observations, network traces, image selection and lab metrics              |
| [additional-browser-checks.json](audit-evidence/additional-browser-checks.json)                                                                              | Local hydration errors; live search, navigation, theme persistence and scrolled image |
| [body-image-selections.json](audit-evidence/body-image-selections.json)                                                                                      | Eight fresh-context Markdown/FULL_WIDTH selections across 390/1440 and DPR 1/2        |
| [sitemap-0.xml](audit-evidence/sitemap-0.xml), [page-data-index.json](audit-evidence/page-data-index.json)                                                   | Live machine-readable outputs                                                         |

Temporary `rawFile` paths record collection locations, not permanent
dependencies. Reproduction instructions:
[audit-tools/README.md](audit-tools/README.md). Labels apply to individual
claims, not entire components; configured settings alone do not prove live
optimization benefits.

## 2. Complete setup and plugin inventory

Primary references: `package.json:17-79`, `gatsby-config.js:7-242`,
`gatsby-node.js:4-91`, `netlify.toml:1-10`, `.node-version:1`,
`static/admin/config.yml`, `src/util/site.json`,
`src/gatsby-plugin-theme-ui/index.js`. Versions below are lockfile versions, not
current releases.

### Framework and supporting toolchain

| Component                      | Version / role                                                        | Consequence and disposition                                                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gatsby / CLI                   | 4.22.1 / 4.22.1                                                       | GraphQL content store, page generation, HTML rendering, webpack and browser routing. Preserve outcomes; replace machinery.                                          |
| Node / Yarn                    | 16.17.0 / 1.22.19, declared and tested                                | Native dependency compatibility and frozen resolution matter. Replacement should pin its own supported runtime.                                                     |
| React / React DOM              | Public app 18.2.0; CMS also nested 16.14.0                            | Build-time HTML plus browser hydration. Replacement need not hydrate whole pages.                                                                                   |
| webpack / Babel / PostCSS      | webpack 5.69.1; Gatsby Babel preset 2.22.1; Gatsby-managed transforms | Minification, module splitting, transpilation and autoprefixing are built in.                                                                                       |
| Sharp / libvips                | Sharp 0.30.7, native libvips dependency                               | Resizing, cropping, compression, metadata removal and tracing at build time. No public image server required.                                                       |
| Theme UI / Emotion             | Theme UI/color helpers 0.14.7; direct Emotion 11.10.4                 | Inline CSS, responsive tokens and runtime color mode. Preserve colors without global React/Emotion requirement.                                                     |
| Helmet / icons / Prism         | 6.1.0 / 4.4.0 / 1.29.0                                                | Head metadata, imported SVG icons, static code highlighting. Preserve semantics and readable code.                                                                  |
| Sass                           | 1.54.9                                                                | Compiles SCSS and Prism styles; no Sass runtime ships.                                                                                                              |
| Elasticlunr                    | 0.9.5, transitive import                                              | Browser search over generated index. Replacement index should load only when needed.                                                                                |
| MDX React                      | 2.1.3 installed                                                       | No MDX files/plugin/direct usage found; not a requirement.                                                                                                          |
| dotenv and prop-types          | Undeclared imports supplied by the dependency tree                    | Declare directly if retained.                                                                                                                                       |
| @reach/router                  | Gatsby webpack alias to @gatsbyjs/reach-router 1.3.9                  | See Gatsby 4.22.1 `dist/utils/webpack.config.js:453,465`. Standalone resolution of the old import cannot be assumed. Use the generated route to construct metadata. |
| Prettier / Husky / lint-staged | 2.7.1 / 8.0.1 / 13.0.3                                                | Formatting/pre-commit checks, not visitor speed. `test` is a failing placeholder.                                                                                   |
| CodeQL / Renovate              | Repository automation                                                 | Security scanning/dependency update policy. No GitHub site deployment workflow found; Netlify is configured publishing path.                                        |

**27 configured Gatsby instances / 26 unique packages**, because filesystem is
configured twice. The separate Netlify build plugin makes **27 unique external
configured plugin packages**. Nested Remark names appear both inside parent
options and as inventory entries; that duplication in JSON is not another
runtime instance.

### Every configured plugin

Stages: **B** build, **H** HTML/head rendering, **C** browser, **D** deployment
platform. Preserve refers to behavior, not package.

| Plugin / resolved version                                | Stage, activation and consequential settings/defaults           | Behavior, benefit and migration disposition                                                                                                                                                                            |
| -------------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gatsby-source-filesystem` 4.22.0, twice                 | B; `static/assets/`, `src/content/`                             | File nodes connect images/Markdown to GraphQL; static directory is also copied verbatim. Preserve complete inputs.                                                                                                     |
| `gatsby-plugin-image` 2.22.0                             | B/H/C; `GatsbyImage`, `gatsbyImageData`                         | Responsive pictures, reserved geometry, placeholders, no-JS fallback and image loader. Preserve native outcome.                                                                                                        |
| `gatsby-plugin-sharp` 4.22.0                             | B; queried/Remark images                                        | Pinned defaults quality 50, stripped metadata, progressive JPEG, PNG compression 9. Template placeholder dominant color, original+WebP. Preserve quality/efficiency, not exact numeric defaults.                       |
| `gatsby-transformer-sharp` 4.22.0                        | B; image File nodes                                             | `childImageSharp` fields and metadata; build data plumbing.                                                                                                                                                            |
| `gatsby-transformer-remark` 5.22.0                       | B; Markdown; GFM on                                             | Frontmatter, HTML, excerpts; nested pipeline in configured order. Preserve content semantics.                                                                                                                          |
| `gatsby-plugin-netlify-cms-paths` 1.3.0                  | B; Remark; `/static/admin/config.yml`                           | Resolves CMS media conventions. Preserve content-relative and `/assets/` references explicitly.                                                                                                                        |
| `gatsby-remark-smartypants` 5.22.0                       | B; Markdown prose                                               | Typographic quotes/dashes; preserve intentional prose transformations without changing code.                                                                                                                           |
| `gatsby-remark-images` 6.22.0                            | B/H/C; local Markdown images                                    | maxWidth 1024, captions, full-size links, WebP, traced SVG, lazy; decoding async by default, AVIF off. Preserve this pipeline separately from featured images.                                                         |
| `gatsby-remark-copy-linked-files` 5.22.0                 | B; linked local assets                                          | Handles local file links. No separate download case demonstrated. Sharp supplies the five full-size picture targets.                                                                                                   |
| `gatsby-remark-external-links` 0.0.4                     | B; external Markdown links                                      | Default `_blank`, `nofollow noopener noreferrer`. Safe opener behavior useful; blanket nofollow not proven ranking benefit. New-tab policy optional.                                                                   |
| `gatsby-remark-table-of-contents` 2.0.0                  | B; fenced `toc`                                                 | Ordered tight h2–h6 list; excludes “Table of Contents”; class `table-of-contents`. Active in all three articles. Preserve static TOCs.                                                                                 |
| `gatsby-remark-autolink-headers` 5.22.0                  | B; Markdown headings                                            | Lowercase GitHub-style IDs, accessible permalink anchors. Preserve existing IDs exactly.                                                                                                                               |
| `@gatsby-contrib/gatsby-plugin-elasticlunr-search` 3.0.2 | B/C; nested configuration, generated `siteSearchIndex` verified | Indexes title/template/slug, **not body**. String comparison to `'exempt'` does not exclude array tags. UI shows blog-post results. Preserve search; fix filtering.                                                    |
| `gatsby-remark-responsive-iframe` 5.22.0                 | B; iframe nodes                                                 | Responsive wrappers; no current iframe found. Dormant capability, retain only when needed.                                                                                                                             |
| `gatsby-remark-prismjs` 6.22.0                           | B; code                                                         | Static tokens, `language-` prefix, line numbers on, no aliases, entity escaping. Preserve copyable code without a large browser highlighter.                                                                           |
| `gatsby-plugin-sass` 5.22.0                              | B; layout SCSS import                                           | Compiles shared styles. Extraction/minification/inlining belongs to Gatsby core.                                                                                                                                       |
| `gatsby-plugin-catch-links` 4.22.0                       | C; local anchors including Markdown HTML                        | Converts eligible clicks into Gatsby navigation. Preserve ordinary anchors; client routing itself optional.                                                                                                            |
| `gatsby-plugin-react-helmet` 5.22.0                      | H/C; Seo                                                        | SSG metadata plus navigation updates, metadata before styles. Build warns newer Gatsby head API exists. Replace with static head output.                                                                               |
| `gatsby-plugin-theme-ui` 0.14.7                          | H/C; root wrapper/theme module                                  | Emotion styles, variables, initialization script, persistent light/dark. Preserve tokens and early small initializer.                                                                                                  |
| `gatsby-plugin-netlify-cms` 6.22.0 / CMS app 2.15.72     | B/C; separate admin bundle, conditional Identity support        | Git Gateway branch main; media commits can skip CI. Public visits do not receive entire admin bundle. Editing workflow, not SEO. Defer replacement admin initially.                                                    |
| `gatsby-plugin-google-gtag` 4.22.0                       | H/C; ID from settings                                           | anonymize_ip true, head false; async post-body Google script plus preconnect/DNS hints. Optional analytics, not speed/ranking benefit.                                                                                 |
| `gatsby-plugin-webfonts` 2.2.2                           | B/H; provider CSS/file downloads                                | Self-hosted WOFF2, Signika 300/600, requested Faustina normal/italic 400/600, swap/minify/preload, no font-provider preconnect. Five actual faces/files. Preserve self-hosting; narrow preloads and freeze inputs.     |
| `gatsby-plugin-sitemap` 5.22.0                           | B; allSitePage                                                  | `/sitemap` index/child, excludes thanks/404/dev routes; daily/0.7. Seven content URLs. Preserve coverage; normalize URLs. Values not proven ranking magic.                                                             |
| `gatsby-plugin-manifest` 4.22.0                          | B/H; 2000-square source icon                                    | Favicon/install icons, manifest, theme color, standalone/root start. Branding useful; installability optional, separate from offline.                                                                                  |
| `gatsby-plugin-robots-txt` 1.7.1                         | B; Netlify context/site URL                                     | Production crawl allow+sitemap; previews disallow `/`, no host/sitemap. Disallow alone is not reliable noindex. Use explicit deployment mode.                                                                          |
| `gatsby-plugin-offline` 5.22.0                           | B/H/C; last, after manifest                                     | Workbox 4.3.1 worker, fallback shell, registration, caching. Fast warm visits but stale/update complexity. Retire existing worker safely; no new one by default.                                                       |
| `@netlify/plugin-gatsby` 3.4.6                           | D; netlify.toml                                                 | Restores/saves `.cache`/`public`; optional SSR/DSG/functions adapters. Current pages all SSG. **Not Forms implementation.** Warns missing `gatsby-plugin-netlify`; that headers plugin is absent. Isolate host config. |

Pinned package sources were inspected, including Sharp `plugin-options.js:23-46`
and `image-data.js:24,109-130`, Remark Images' defaults/generator, Gatsby
`cache-dir/static-entry.js`, webpack config/utilities, Gatsby Link, webfonts
modules and Netlify plugin hooks. Do not substitute current-release defaults;
specifically, the template placeholder is **dominant color**, not blurred.

Sharp 4.22.0 declares `lazyImageGeneration`, but the actual job gate
(`gatsby-plugin-sharp/index.js:166-168,257`) checks for development outside CI
without external jobs. Production builds generate the files. Browser lazy
loading is independent. The batch path groups multiple transforms into one job.
In `process-file.js:49-64`, each output uses a cloned pipeline when needed.
Quality 50 is the default encoder input, not a measured quality score.

### Incidental, ineffective and defective configuration

`PRESERVE_FILE_DOWNLOAD_CACHE` is active. **`PRESERVE_WEBPACK_CACHE` adds
nothing**: Gatsby explicitly says the feature is native. The experimental
page-build environment flag did not skip HTML in the unchanged cached
observation. The literal experimental variable is absent from the inspected
Gatsby 4.22.1 distributed JS. Do not attribute the cached speed difference to
it. Cold versus cached bundle compilation took 14.973 vs 7.880 seconds, while
“compile gatsby files” rose from 0.370 to 10.068 seconds. The different sandbox
conditions and one run per mode preclude a reliable speedup estimate.

No configured PurgeCSS, canonical, JSON-LD, RSS/feed, AVIF, request-time image
CDN, SSR or Functions implementation. An RSS icon option does not generate a
feed. CMS About/Contact file targets (`src/content/pages/about.md`,
`contact.md`) differ from actual nested files. These defects are not
preservation requirements.

### Publishing and build isolation

`gatsby-config.js:19-31` uses CONTEXT or NODE_ENV. Production takes URL or the
site JSON. Other contexts prefer DEPLOY_PRIME_URL, then DEPLOY_URL, then the
production fallback. The checked-in production example sets URL to
`http://localhost:9000`. Copying it blindly can put localhost into social
metadata and sitemaps. A production-mode beta build can also select the
production robots policy. Use an explicit target, validate its origin and reject
localhost or preview hosts in release metadata. The preview robots settings
suppress the sitemap reference there. The sitemap plugin and its head link are
independently configured.

Root Netlify settings still point at the legacy build. A beta-only commit may
trigger root automation. Root Husky runs Yarn lint-staged across matched files,
Renovate allows automatic minor/patch/pin/digest updates, and CodeQL targets
JavaScript on main. These are configured policies, with service activation
unverified. Test a clean beta-only checkout and publish only its generated
directory. Keep the report, traces, source Markdown, admin config and build
tools out of public output. Verify the root build still picks up only legacy
content and assets.

## 3. Compilation and delivery

```mermaid
flowchart LR
  A[Markdown, images, JSON, React and SCSS] --> B[File nodes and Remark transforms]
  B --> C[GraphQL queries and page creation]
  C --> D[Sharp variants and font downloads]
  C --> E[Production webpack bundles and CSS]
  D --> F[Static HTML, pictures, metadata and route data]
  E --> F
  F --> G[Netlify deployment behind Cloudflare]
  G --> H[Browser parses HTML and chooses images]
  H --> I[Hydration, navigation, theme and search]
  I --> J[Service worker cache]
```

1. dotenv loads environment settings; JSON provides
   identity/colors/socials/analytics. Netlify context variables alter site URL
   and robots policy.
2. Filesystem nodes feed Remark. Six Markdown files yield frontmatter, HTML,
   excerpts and local image dependencies.
3. `gatsby-node.js:9-55` queries Markdown sorted by date. **frontmatter.slug**,
   not calculated fields.slug, determines routes; template selects React page.
   All Markdown nodes publish, with no draft filter. Previous/next includes
   pages and posts together, which can affect article boundaries.
4. Three posts produce one `/blog`, with nine per list page and future
   `/blog/2`, etc. Homepage queries up to six posts. Gatsby also creates
   thanks/404 and offline shell; CMS generates separate admin HTML.
5. The build log places manifest/icon generation before bundling. Production
   JS/CSS and the HTML renderer compile before the worker query phase. Page and
   static queries pull the data needed by the templates. Sharp jobs finish
   before page-data and HTML are written. Webfonts fetches CSS and binaries
   during the build independently of page image queries.
6. Gatsby renders React at build time, writes head tags and inline styles, and
   emits static-query and route JSON. The site also emits robots and sitemap
   files. The offline plugin generates its worker after HTML exists.
7. Netlify is configured to publish `public/`. Cache restoration is a platform
   plugin capability. Form handling depends on platform configuration. The
   direct local build did not run the Netlify pipeline.

8. Public GETs do not require app rendering. Browser gets real content/anchors,
   selects images, starts font/scripts, then hydrates/enables
   navigation/search/theme. Contact POST is the dynamic exception.

Reproduced output: **11 Gatsby SSG pages**, 14 initial queries, 26 image jobs,
**no SSR/DSG/Function pages**. With admin: **12 HTML files / 289 files**, 54
WebP, 48 JPEG, 18 PNG, five WOFF2, 17 JSON, one CSS, two sitemap XML. Jobs,
variants and source images are different counts.

Raw output JS totals 6,465,163 bytes; maps 28,484,691. Admin subtree about 26.9
MB including maps. These are deployable disk sizes, **not a visitor download**.
Public visitors do not receive all CMS code or all image variants. Static files
are copied unchanged too; raw `/assets/` URLs are not automatically optimized.
Transformation requires an actual pipeline consumer.

`gatsby develop` adds development tooling/rebuilding and is not a production
baseline. Produced output works on an ordinary directory server. GraphQL here is
a build data layer, not a hosted public API requirement.

## 4. Image source → variants → HTML → browser

### A. Featured/template images

Source `static/assets/anupdhakal-sideway.jpg`: **2048×1362 / 167,831 disk
bytes**. `src/templates/index-page.js:33-44` requests **585×439 CONSTRAINED**,
applying cover/crop defaults; preserve the intended crop, not merely source
identity.

Homepage variants: **146,293,585,1170** pixels wide, JPEG and WebP. Blog cards
**345×260** emit **86,173,345,690**. Post FULL_WIDTH featured images emit
**750,1080,1366,1920** with `sizes="100vw"`. About's FULL_WIDTH query supplies
social metadata; visible portrait uses Markdown pipeline.

Shortened semantic equivalent of the loaded homepage picture, omitting real
hashed directories, loader attributes and wrappers:

```html
<picture>
    <source
        type="image/webp"
        srcset="
            portrait-146.webp   146w,
            portrait-293.webp   293w,
            portrait-585.webp   585w,
            portrait-1170.webp 1170w
        "
        sizes="(min-width: 585px) 585px, 100vw"
    />
    <img
        src="portrait-585.jpg"
        srcset="
            portrait-146.jpg   146w,
            portrait-293.jpg   293w,
            portrait-585.jpg   585w,
            portrait-1170.jpg 1170w
        "
        sizes="(min-width: 585px) 585px, 100vw"
        alt="Anup Dhakal - Featured image"
        loading="lazy"
        decoding="async"
    />
</picture>
```

Width descriptors describe file pixels; sizes describes expected CSS slot, not
different HTML per viewport. Browser considers format support, declared slot,
DPR and its own selection heuristics. Modern Chrome selects WebP; JPEG remains
fallback. No application request handler selects a file per visitor.

Actual SSR initially uses data-src/data-srcset, a decorative dimension-reserving
SVG spacer, dominant-color background, transparent final image and small module
loader. Native-lazy support lets that script promote attributes before full
React hydration. A noscript picture has real sources and remains visible without
JS. Decorative spacers have empty alt/presentation semantics; they are not
broken content images.

| Viewport CSS width | DPR | Displayed width | Selected file      | Approx. frame network encoded bytes |
| ------------------ | --- | --------------- | ------------------ | ----------------------------------- |
| 390                | 1   | 350             | 585 WebP, `a63c5`  | 11,533                              |
| 1440               | 1   | 585             | 585 WebP, `a63c5`  | 11,532                              |
| 390                | 2   | 350             | 1170 WebP, `836b4` | 30,387                              |
| 1440               | 2   | 585             | 1170 WebP, `836b4` | 30,385                              |

Fresh Chrome contexts, height 900, desktop browser, no CPU/network throttling.
Larger variants selected at DPR 2, not every candidate downloaded. naturalWidth
is density-adjusted, not raw file width. Direct 585 JPEG GET: **18,127 body
bytes**. CDP encoded values include overhead, unlike source disk bytes.

Featured images were lazy, async-decoded, fetch priority auto, including
portrait. Measured homepage LCP was a paragraph, not portrait. Replacement
should prioritize actual above-fold LCP dependencies after measuring its layout,
not mechanically elevate every hero image.

### B. Markdown/body images

About source `src/content/pages/about/anupdhakal.jpg`: **3264 square / 431,612
bytes**, alt/title “Picture of Anup”. maxWidth 1024 produces
**256,512,1024,1536,2048,3264** in JPEG/WebP, capped at source width. Sizes:
`(max-width: 1024px) 100vw, 1024px`.

Output reserves aspect geometry, embeds traced SVG background, emits WebP/JPEG
picture with lazy/async img, links the largest generated fallback, and creates
figure/figcaption. Live and local About each have one full-size image link and
caption. Scrolling at 1440/DPR 1 displayed **768 CSS pixels**, selected **1024
WebP**. Initial/no-JS output contains real image sources.

Typography's 800×550 Bible emits **256,512,800**; 1250×250 image
**256,512,1024,1250**. SSH PNG screenshots retain PNG fallback and gain WebP.
Small inputs are capped rather than upscaled through all densities. Caption/link
behavior is separate from featured images.

The SSH signature variants span 256, 512, 1024, 1536 and 1862 pixels. The
repository screenshot spans 256, 512, 1024 and 1368. Sharp's fluid path uses
quarter, half, full, 1.5× and 2× presentation width below source width, then
adds source width and selects the widest fallback as `originalImg`
(`gatsby-plugin-sharp/index.js:492-552,588`). **All five linked files returned
200 and differed from their source bytes.** About links to a 266,562-byte JPEG
from a 431,612-byte source. Preserve full-resolution viewing and existing link
destinations. Publishing raw masters is unnecessary.

`gatsby-remark-images/index.js:127,396,473` uses title then alt for captions,
places candidate lists on the source elements, and avoids adding another link
when already linked. Its `gatsby-browser.js:9-39` hides pending images, fades
the loaded image over 0.5s, then fades the trace. Cached completion and errors
clear the placeholder. Check slow, cached and failed loads, including
transparent screenshots and reduced motion.

Additional fresh-context checks after scrolling recorded both Markdown and
FULL_WIDTH selection:

| Viewport / DPR | About displayed width → selected WebP width | Typography featured displayed width → selected WebP width |
| -------------- | ------------------------------------------- | --------------------------------------------------------- |
| 390 / 1        | 350 → 512                                   | 350 → 750                                                 |
| 390 / 2        | 350 → 1024                                  | 350 → 1080                                                |
| 1440 / 1       | 768 → 1024                                  | 1200 → 1920                                               |
| 1440 / 2       | 768 → 2048                                  | 1200 → 1920, largest generated candidate                  |

The observed 1920 selection for a 1200-wide image at DPR 1 fits the markup.
`sizes=100vw` declares a 1440-wide slot and 1366 is below it. At DPR 2 the
available list stops at 1920. This is direct evidence that slot accuracy and
candidate coverage matter; viewport labels alone do not prove ideal selection.
Source sets, loading/decoding/priority and currentSrc are retained in
body-image-selections.

Both pipelines reserve space with wrappers/spacers/aspect ratios; final Gatsby
img does not always have simple width/height attributes. Equivalent reserved
geometry is required. Tracing costs build time/HTML bytes; a simple placeholder
may substitute if it avoids empty flash/layout shift. Preserve meaningful alt,
captions, full-size links and no-JS images. Current filename-like alts should be
improved, not treated as ideal semantics.

### C. Icons, untouched assets and improvements

Manifest derives icons from `static/assets/icon-2000x2000.jpg`, **2000 square /
281,453 bytes**, with sizes 48 through 512 plus favicon. This is separate from
body/featured transformations. Raw static originals and copied linked files
intentionally remain another delivery path.

Current 100vw/1024 sizes overstate some real slots: outer wrapper max 1240,
prose/About narrower. Replacement sizes must match actual layout/breakpoints.
Keep lower-content lazy; eager/high only when useful. Generate assets at build
time. AVIF optional after visual/fallback/build-cost checks. Putting images into
an unprocessed public folder does not preserve automatic optimization.

## 5. Resource loading, caching and performance

### JavaScript and navigation

Verified core behavior: production minification/module optimization,
framework/app/runtime/shared chunks, separate page component chunks and JSON
route data. Gatsby Link uses IntersectionObserver for visible-link prefetch and
hover hints; catch-links handles eligible ordinary internal HTML links.
Hover/click observations showed About data/component loading and successful
client navigation. Some coincident requests may be background prefetch rather
than caused exclusively by hover.

The main external Gatsby bundles are async, with a nomodule polyfill for older
browsers. Splitting avoids shipping every page component up front, but the
public app still loads React, Gatsby, Theme UI/Emotion and shared machinery.
Search index is part of Layout's static query (`src/components/layout.js:14-42`)
and passed into two responsive Search instances; Index.load happens on first
query, not a separate lazy network fetch. Search is title-oriented, and
searching SSH returned the expected article after hydration.

Cold live and isolated local homepage both emitted **React #418 and #423**. The
installed React DOM source describes hydration mismatch/recovery through client
rendering. This disproves a CDN-only explanation; the exact component cause is
not established. Initial static content remains readable, and interactions work
after initialization, but extra client rendering is a defect to remove. The
first search attempt timed out. A later run with a longer delay succeeded. The
cause of that timing difference remains unproven.

The Google plugin suppresses the automatic configuration pageview and queues a
production route event after two animation frames, or a timer fallback. It
includes pathname, query and fragment. See `gatsby-plugin-google-gtag` 4.22.0,
`gatsby-ssr.js:28-53` and `gatsby-browser.js:3-32`. If retained, test one
intended pageview per visit, including back/forward and fragment navigation.
Disable production tracking in beta. Keep form values out of URLs. The captured
failed external loads cannot establish actual analytics receipt.

Decision: ordinary static anchors, small independent theme/menu/search/contact
scripts, no whole-page React hydration by default. Keep client navigation or
selective prefetch only if its user benefit outweighs added work. Load search
data only on activation. SSR syntax highlighting means Prism can remain a build
dependency; its styles need only reach code-bearing pages.

### CSS and fonts

Gatsby's static entry inlines the complete extracted stylesheet into HTML by
default, alongside font CSS and Emotion styles. It is **not demonstrated
selective critical-CSS extraction or unused-CSS purging**. Built stylesheet:
**11,434 raw bytes**. Live homepage: **33 style tags / approximately 22,446
inline CSS bytes**, no initial stylesheet link. CSS becomes available without a
blocking separate stylesheet round trip, but is repeated in documents; styles
can still be downloaded later through app/worker cache activity.

Shared SCSS imports both Prism default and Monokai plus line numbers. This is a
possible duplicate/global style cost. The three-column card grid starts at
992px. Navigation collapses at 1022px and below. Theme UI display arrays use
their own breakpoints. Different breakpoints alone do not imply a defect. Check
just below, at and above 576, 768, 992 and 1022px. At 576 the two-column rule
overlaps the card's 300px minimum image height. Captured home cards display at
345×300 on narrow screens and 345×260 on desktop despite identical 345×260 query
geometry. Compare actual crop and legibility.

The 1240px border-box container has 20px side padding. Article hero width
therefore caps at 1200px. The home grid uses a 30px gap and two columns from
576px, so a 768px viewport can have a 349px portrait slot while `sizes`
advertises 585px. Prose uses Faustina at 20px with a 70ch limit and 20px
padding, the lead uses 24px and 58ch. Typical body pictures measured 310px at
390px. About caps at 768px. Preserve reading width and code scrolling. See
`src/assets/scss/style.scss:94-263` and `lib/css-grid-utility.scss:38-43`.

Review dark-mode captions. They use fixed translucent black over a near-black
background. Also check focus indication, form labels, and the undefined
`--primary-color` and `--header-bg` references in legacy styles. The mobile
pagination rule at `style.scss:436` contains malformed nesting. Exercise
previous/next with enough posts to expose it.

Verified fonts: local WOFF2, inline font-face declarations, font-display swap,
anonymous cross-origin preload, no Google font CSS request required by visitors.
Two Signika faces and three Faustina faces are emitted/preloaded on every page;
requested italic 600 is not a distinct live face. Total live font bodies
**82,072 bytes**, reproduced build **92,372**. No explicit content-based text
subset or subset list is configured; do not claim site-specific glyph
subsetting. Provider-generated content and plugin merging affect emitted faces.

Self-hosting removes a visitor's dependency on Google's font endpoint; swap
keeps fallback text available. Preloading all faces competes with other
important resources, especially fonts not used above the fold. Some heading
styles request weight 900 although supplied Signika weights are 300/600,
allowing synthetic weight. Migration defaults: retain visual families initially,
preserve fallbacks/swap, use only required weights, preload only proven critical
faces, retain font license files, and commit/version required font binaries so
new builds do not drift with provider responses.

Theme UI injects an early color-mode initializer to reduce incorrect-theme
flash. Theme toggle persisted `theme-ui-color-mode=dark` across reload in
browser checks. The body background was transparent, so that recorded body style
alone does not prove the rendered theme color; source CSS variables and
persisted mode establish the mechanism. A replacement must verify the actual
rendered colors and flash behavior.

### Hosting and compression

Observed live stack: **Cloudflare front with Netlify Edge behind it**, from
server/cache/request headers. This is delivery evidence, not confirmation of all
account settings. Cloudflare also injects email-decode on email-containing pages
and its Web Analytics beacon, independent of the repository's Google Analytics.

| Resource class           | Observed delivery                                                                    | Consequence / replacement default                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTML and page-data JSON  | `public,max-age=0,must-revalidate`; Cloudflare DYNAMIC; Netlify cache observations   | HTML may still be cached/revalidated at origin edge; not evidence of long-lived Cloudflare HTML caching. Use short/revalidation policy and atomic deploys.                                      |
| Hashed JS, images, fonts | `public,max-age=14400,must-revalidate`, various HIT/REVALIDATED/EXPIRED observations | **Four hours, not one-year immutable.** Prefer long immutable caching only for truly content-hashed filenames. Font provider version paths alone are not proof that today's body never changes. |
| JS/HTML/JSON/XML         | Brotli observed on negotiated requests                                               | Hosting compression, not a repository compressor plugin. Verify gzip/Brotli and Vary on target. Already compressed images/WOFF2 need no assumption of further benefit.                          |
| HTTPS                    | HSTS max-age 31536000; h3 advertised                                                 | Preserve secure transport/custom domain. Advertisement is not proof every request used HTTP/3.                                                                                                  |
| Domain variants          | HTTP→HTTPS 301; www→apex 301; `/about`→`/about/` 301                                 | Preserve root host and stable redirects; avoid multi-hop chains.                                                                                                                                |

An automated default request initially received 403; browser/custom browser-like
requests accessed the site. Cause not established. No conclusion about crawler
access or account bot policies follows from that single failure. Geographic
global performance was not measured; observed Cloudflare points of presence were
local to this environment.

No `_headers` file is generated by source/configured plugins. A live request to
`/_headers` returned 404, which does not independently prove host configuration
absence. Delivery rules may exist in account settings; they must be recreated
deliberately, not attributed to missing `gatsby-plugin-netlify`.

### Service worker and update behavior

Verified worker uses Workbox **4.3.1**, with precached
app/framework/runtime/polyfill/offline-shell/font/manifest resources. Rebuilt
worker logged **12 precache files / 784,288 raw bytes**; precache bytes are not
the initial page transfer total.

Rule order matters. Among runtime rules, CacheFirst matches `static/` and JS/CSS
before the broader extension rule. This includes Gatsby's generated `/static/…`
pictures and fonts. Page-data JSON and matching images outside that path can
reach StaleWhileRevalidate. Precaching can take precedence. On activation, the
browser plugin also prefetches head resources and tracked route dependencies.
The shell can answer an online navigation when the app and all recorded path
resources are cached. Otherwise the worker fetches the document. A
worker-handled response alone cannot prove a cache hit.

See offline 5.22.0 `gatsby-node.js:113-165`, `gatsby-browser.js:9-103`,
`sw-append.js:10-33,81-119` and the root reload prompt in `gatsby-browser.js`.
The worker uses skipWaiting and clientsClaim. The old reset clears its key-value
store and matches cache names containing `runtime`. Avoid reusing that broad
cleanup. Check owned path records as well as Cache Storage. The follow-up worker
hash matches the saved response. Both `/sw.js` and `/robots.txt` advertised four
hours of freshness in the original trace. Test revalidation and purge behavior
during promotion and rollback.

Warm homepage revisit in the shared context showed roughly **2.7ms navigation
TTFB / 60ms LCP** through a service worker response. Zero frame-CDP encoded
bytes does **not** mean zero actual network: worker-owned background requests
are outside that frame trace. Fresh beta profiles cannot prove old main-domain
cache compatibility.

**Launch requirement:** serve a deliberate retirement/update worker at the
original `/sw.js` on the main origin, with narrowly scoped cleanup of this
application's caches and registrations. Test a profile previously controlled by
the old site, cached page-data, open tabs and offline→online recovery. Avoid
deleting unrelated origin storage. Keep cleanup compatibility available long
enough for returning visitors; define the retirement interval before launch. Do
not blindly remove the worker URL or immediately cache it for four hours. A
no-new-service-worker default is appropriate unless offline browsing is
explicitly required.

### Lab baseline and measurement limits

[Optimized browser follow-up](optimized-comparison.md) covers both starters
after tuning, alongside a fresh Gatsby baseline. The original findings below
remain for comparison.

[Matched local Chrome comparison](browser-comparison.md) tests Gatsby and both
starters under identical network profiles. The historical live figures below use
a separate environment.

Chrome **154.0.8037.93**, macOS ARM64, 900px viewport height, desktop user agent
even at 390px, no CPU/network throttle. Three independent fresh contexts per
DPR-1 width, additional DPR-2 selections, warm sequence in one context, seven
no-JS routes in another shared context: 21 baseline observations, plus eight
targeted body/featured-image observations and separate interaction checks.
Baseline sampled for three seconds after load; targeted images were scrolled
into view. The probe ignores decode failures. CDN caches uncontrolled. No form
submissions.

| Cold home, DPR 1 | Navigation TTFB ms min / median / max | LCP ms min / median / max | Shift sum median | Frame encoded bytes median | CDP records |
| ---------------- | ------------------------------------- | ------------------------- | ---------------- | -------------------------- | ----------- |
| 390px, 3 runs    | 303 / 306 / 1245                      | 1516 / 1772 / 4584        | 0.00291          | 330,895                    | 32–40       |
| 1440px, 3 runs   | 290 / 294 / 297                       | 664 / 668 / 668           | 0.00115          | 331,163                    | 40          |

Navigation TTFB measures responseStart minus startTime. The older
`performance-summary.json` field `TTFBms` subtracts requestStart instead,
omitting earlier navigation work. Those request-phase medians were 280 and
274ms. Use [recalculated timings](audit-evidence/critical-review.json) for
navigation comparisons. Keep the raw runs and distinguish these intervals.

| First DPR-1 run, encoded bytes | Document | Fonts  | Images | Scripts | XHR   | Other | Total   |
| ------------------------------ | -------- | ------ | ------ | ------- | ----- | ----- | ------- |
| 390px                          | 14,017   | 84,948 | 29,146 | 192,298 | 6,801 | 3,395 | 330,605 |
| 1440px                         | 13,941   | 84,946 | 29,161 | 192,655 | 6,768 | 3,392 | 330,863 |

Each of the eight cold runs had 28 frame records with positive encoded bytes,
two data URLs and two failed external analytics requests. Additional records
include worker responses and unfinished activity. The collector keys records by
request ID, so redirects can overwrite earlier entries. A CDP record count is
unsuitable as a network round-trip budget. The totals include protocol overhead,
omit worker background downloads and miss successful third-party costs. Separate
encoded response bodies from CDP totals when evaluating M12.

All three home cards downloaded in the first narrow trace even with lazy
loading. At 390px the first card starts around y=889 in a 900px viewport. Lazy
loading allows nearby fetches. In the warm About sample the LCP candidate was a
span with an inline SVG URL. Also measure time to the final decoded portrait so
a fast placeholder cannot conceal a slow picture. Warm samples were fresh tabs
in a shared context. Only the separate interaction check actually clicked
through the Gatsby router.

Largest measured homepage content was paragraph text. Low short-window
layout-shift sums demonstrate effective geometry under these conditions, not
whole-session field CLS. No long tasks were captured during the homepage
observation windows; that is not proof of no work on slower devices. INP was
**not measured**; no meaningful interaction timing or field dataset was
available. No-JS observer injection does not execute, so null LCP/default-zero
CLS in those records are **unavailable measurements**, not successful scores.
Width emulation is not a real Android baseline. No Lighthouse score, Search
Console data, ranking measurement or multi-region edge benchmark is claimed.

## 6. Content, semantics and search discoverability

### Exact public content baseline

Seven substantive page identities are preserved; slashless existing URLs must
continue to resolve, with normalized trailing-slash destinations matching
today's direct GET behavior.

| Route                                                                                | Purpose / identity / dates                                                                                        |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `/`                                                                                  | Anup Dhakal; Software Engineer; Kathmandu-based biography, employers/profile links, About CTA, latest three posts |
| `/about/`                                                                            | “About me”; skills, degree and professional biography; portrait with caption and full-size link                   |
| `/contact/`                                                                          | “Get in touch”; contact introduction and four labeled required fields                                             |
| `/blog/`                                                                             | Static dated article cards, links and featured images; future pagination contract                                 |
| `/humane-typography-in-the-digital-age/`                                             | “Humane Typography in the Digital Age”; published 2017-08-19; prose, illustrations, anchors/TOC                   |
| `/a-relatively-secure-lemp-server-stack-setup-in-ubuntu-18-04-lts-php-my-admin/`     | LEMP/Ubuntu/phpMyAdmin guide; 2018-03-11; code, sections, anchors/TOC                                             |
| `/switchable-ssh-profiles-for-git-and-github-signing-commits-with-appropriate-keys/` | SSH/Git/signing article; 2021-12-29; screenshots, code, anchors/TOC                                               |

Also preserve `/thanks/` as a utility page and a genuine HTTP 404 response with
useful navigation. `/404.html` and `/404/` are old build utilities;
`/offline-plugin-app-shell-fallback/` is an implementation artifact, not an
indexable content identity. `/admin/` is an optional editing interface, not
required public SEO content.

### Identity, credits and text fidelity

Home identity is split between `src/content/pages/index.md` (visible name,
tagline, biography, CTA and portrait), `src/util/site.json` (default title and
description), and `src/util/socialmedia.json` (email, GitHub, Twitter, LinkedIn
and Telegram). The logo also takes the site title. Compare visible and head
values together when updating the biography. Employment assertions are
historical content. The footer credits Stackrole for design. It supplies no
article byline.

**Typography is a republication.** Its final two lines
(`src/content/posts/2017-19-08-humane-typography-in-the-digital-age/post.md:145`)
credit Matej Latin and link to Medium. Preserve both links. The local date is
2017-08-19, independent of the unusual folder order. Preserve the displayed
calendar date even when converting the timestamp to another timezone. The three
post files lack author fields. The templates supply no byline and
`twitter:creator` is site-wide. Record author and original source per post. Do
not assign the site owner to every BlogPosting or assume a local date is the
original publication date. Keep site identity distinct from author identity. Use
a local canonical for the historical route by default and document any
deliberate change for syndicated material. Retain repository notices from
`LICENSE` and its four referenced files along with specific article credits.

**Cloudflare rewriting affects content.** The raw homepage GET replaces the
source mailto href with a `/cdn-cgi/l/email-protection` link. On the SSH route
the saved no-JS main text contains nine masked strings. Seven are email examples
and two are the `git@github.com` part of clone commands. The warm JS-enabled
trace contains the literal examples. The follow-up raw response has nine
Cloudflare markers and zero literal clone prefixes. Exclude example code from
rewriting. Verify actual delivered HTML and copy/paste results with JS off as
well as on. Check a usable contact alternative without the decoder. The local
rendered content alone would miss this defect.

The local capture's `mainText` includes inline Emotion CSS on six of the seven
content pages and collapses whitespace in code. Its hash cannot establish
visible text or code parity. Compare normalized prose after removing styles,
scripts, hidden UI and decorative markup. Compare code separately, preserving
indentation, punctuation and line breaks. Use source Markdown and delivered DOM
alongside each other. Live markup has 36 pre elements on LEMP and 14 on SSH.
Include indented code, inline snippets, shell, nginx, bash and diff blocks.
Prism 6.22.0 `index.js:97-129` adds line numbers to blocks and treats inline
code as text with the configured null marker.

### Routes, article order and publishing edge cases

All 41 local heading IDs match saved live headings in order. About has four,
Typography four, LEMP 24 and SSH nine. Each occurs once in its local page's ID
list. The articles have 37 heading targets in total. Keep exact IDs even when
changing heading levels. Fresh GETs confirmed the links inside each
`.table-of-contents` match those 37 IDs in order. Repeat that scoped comparison
on beta. Permalinks and body references can hide a missing TOC entry when
checking all links together.

`gatsby-node.js:34-76` counts template matches before filtering dates.
`src/components/blog-list-home.js:8-12` and `src/templates/blog-list.js:108-121`
drop missing dates after limiting or paginating. A dateless post can have a URL
and inflate counts while disappearing from cards. Zero posts creates no blog
list route. Current article links connect Typography ↔ LEMP ↔ SSH. Create one
validated list of published posts before sorting, slicing, computing neighbors,
indexing and generating sitemap entries. Validate missing dates, duplicate
normalized slugs, reserved paths and missing image references. Preserve /blog/
even with zero posts. Exercise 0, 6, 7, 9 and 10 posts plus a draft. Check
latest six, second page, article endpoints, and draft exclusion from public
files. Rebuild after deletion and slug changes to detect stale files and ensure
old URLs have explicit destinations.

The CMS date format omits zone information. Existing posts contain Z and +05:45
offsets. Keep originals and define a timezone for new zone-less input. Article
templates render a description before the Markdown body, with a 148-character
excerpt fallback. Cards query a 250-character excerpt but render only the
description. About uses a 242-character excerpt fallback. Check for missing or
duplicated leads, date drift, and unused query payload.

### Metadata and crawlable output

Verified initial HTML includes UTF-8, `lang=en-US`, homepage identity/title,
title template `%s - Anup Dhakal`, descriptions, absolute social images/URLs,
Open Graph fields, Twitter summary_large_image/creator and manifest/theme
metadata. Article type is passed for posts and also About. Three hreflang
alternates en-us/en/x-default all point to the same page; there is no actual
multilingual content demonstrated.

Home passes only the generated portrait fallback to Seo. Blog builds a
page-number title and description from titles truncated to 150 characters, with
a raw laptop JPEG. Contact, thanks and 404 use the default icon. About and posts
use generated JPEG fallbacks. The seven distinct social image URLs all returned
JPEGs with status 200 in the follow-up. Use the review JSON as an old-URL
mapping, including the five full-size links. Preserve these externally shareable
URLs directly or via redirects where needed. A new build hash alone breaks an
old incoming link. The old social tags use slashless paths on non-root content
pages. Test one consistent absolute URL across canonical, OG, sitemap and
internal links. Omit redundant hreflang entries while there is only one
language.

**No rel=canonical and no JSON-LD on inspected pages.** `og:url` and hreflang do
not substitute for canonical links. No article publication/author JSON-LD is
generated. Head has both Gatsby default viewport and Helmet viewport with
maximum-scale=1. Replacement should emit one zoom-friendly viewport and one
stable canonical URL per content page.

Source landmarks include header/nav/main/footer and article on posts. All seven
substantive pages rendered substantial text without JavaScript. The SSH
exceptions above affect code fidelity. Every content image had a loaded source
in the no-JS capture. Zero-width intrinsic entries with nonempty alt and no
source are the inactive JS image elements paired with noscript fallbacks. The
collector excluded aria-hidden decorative spacers. Representative no-JS main
text character counts: homepage 1,157; About 1,939; Contact 372; Typography
6,641; LEMP 15,248; SSH 11,501. Crawlable content is not merely an empty app
mount.

Defects: nav ul contains div children; About jumps h1→h3; article time lacks
datetime; menu/search controls and some social SVG links lack meaningful
names/state attributes; mobile menu links are all hidden without JS. Existing
labels on contact fields are a benefit. Generic/filename image alt can be
improved. Correct these while retaining IDs/content relationships and clear
landmarks.

Production robots allows crawling and advertises sitemap index. Sitemap has
seven content URLs and excludes thanks/404. Entries use slashless non-root URLs
which redirect on direct GET; internal links and OG URLs also often lack
trailing slash. Sitemap exclusion alone does not make thanks or 404 noindex; no
such meta was found. Keep real 404 status and explicitly noindex utility pages.

No generated RSS/feed found. Draft fields are not enforced. Content-tag
exclusion in search is ineffective for array tags. Add explicit production
publication rules before a CMS can create draft content; do not change current
three published posts.

### Search interpretation

Static content, clear identity/name/biography, stable URLs, substantive
articles, discoverable links, descriptive titles and responsive assets are
credible technical benefits. External backlinks, age, name uniqueness,
relevance, query/user/location and Google evaluation are outside this repository
audit. Faster delivery helps users but cannot be assigned credit for a
particular position from these observations. JSON-LD/canonical improvements
establish clarity, not a ranking guarantee.

Decision: add fact-grounded Person/WebSite and BlogPosting structured data when
implementing, using stable main-origin IDs, real author/profile links and actual
dates. Treat this as an improvement, not parity with an existing plugin. Do not
invent facts, affiliations or rich-result eligibility.

## 7. Existing contact flow and replacement boundary

Source `src/templates/contact-page.js:48-100`: POST form named contact,
`data-netlify=true`, `netlify-honeypot=bot-field`, hidden `form-name=contact`,
action `/thanks`, required name/email/subject/message fields. The honeypot sits
inside an aria-hidden paragraph positioned offscreen by `style.scss:5-8`. Its
text input still has default keyboard focusability. If retained, exclude it from
Tab order and check autofill. Field styles remove outlines, so verify visible
keyboard focus in both themes. No CAPTCHA widget, token, site verification call,
contact function, collection database or notification destination appears in
source.

Live form retains POST/action/name but Netlify detection attributes are absent,
consistent with hosting post-processing. The hidden form-name/fields remain.
User reports Netlify handles collection. Netlify documentation describes
detecting static form markup during deployment and accepting submissions through
its service; a plain static host would not implement that POST.
[Netlify Forms setup](https://docs.netlify.com/manage/forms/setup/)

**Configured:** honeypot/spam control and Netlify flow. **Verified:**
emitted/live form markup, provider-dependent action, useful field labels.
**Unverified:** enabled form/account state, receipt, notification/delivery
destination, retention, server validation/rate limits, successful thank-you
redirect after an accepted POST. No submission was sent; this audit is not
authorization to send one. Honeypot alone is not proof of human verification and
does not satisfy the locked replacement requirement.

### Provider-independent contract selected for later implementation

Static HTML must render independently of the endpoint. Use a configurable
contact endpoint, not a Netlify-specific form attribute as the app contract.
Input schema: name, email, subject, message, verification token, optional
request/idempotency identifier. Public key/endpoint can be in static output;
verification secret/delivery credentials must remain exclusively server-side.

Receiving service must validate shape/length/email and request limits, verify
the human token server-side, check expected hostname/action, and only then
accept/store/deliver. CORS/origin checks constrain browsers but are not human
verification or protection against direct HTTP clients. Isolate verification and
delivery adapters from the request handler. Do not log tokens/secrets or raw
messages unnecessarily. Define deduplication and receipt semantics before
promising success; no blind retry that duplicates delivery.

Return distinguishable success, field error, verification failure and retryable
service failure. Keep entered text on failure, clear/reacquire expired token as
needed, announce status accessibly, and never show thanks until acceptance is
confirmed. Verification/delivery failure must leave static pages usable.
JS-disabled users need a clear explanation and alternative contact link; do not
silently POST into an unimplemented static route.

Default recommendation: Cloudflare Turnstile as a **replaceable verification
adapter**, usable on sites hosted elsewhere. Receiving function can be on
Cloudflare while static output remains portable. Siteverify tokens expire after
five minutes and are single-use; frontend success alone is insufficient. Server
must fail closed on verification outage, missing/forged/expired/replayed token,
mismatched hostname/action. Allow explicit beta/main configurations; keep test
and production behavior clear.
[Turnstile overview](https://developers.cloudflare.com/turnstile/),
[server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

Delivery/storage provider and destination remain owner decisions. This does not
block the static architecture audit; it blocks claiming verified end-to-end
existing behavior or finishing a replacement contact deployment.

## 8. Decisions and framework-independent requirements

The owner delegated routine audit decisions. Defaults below remove unnecessary
choices while preserving the ticket's explicit open framework/hosting decisions.
These are implementation requirements/recommendations, not source changes or
deployment authorization.

Priority: **P0** required before production promotion; **P1** required before
migration sign-off unless an explicit equivalent/exception is recorded; **P2**
optional benefit. Evidence abbreviations: **CFG** config/lock inventory,
**BUILD** reproduced output/log, **DOM** live DOM/content baseline, **BROWSER**
traces, **HTTP** headers/redirects, **CONTACT** source/observed form.

| ID  | Priority | Requirement / decision                                                                           | Reason and evidence                                                      | Observable acceptance                                                                                                                                                                                                                       |
| --- | -------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M01 | P0       | Entire replacement lives in beta, with its own manifests/lock/build config/source/content/assets | Owner isolation requirement; legacy CFG remains baseline                 | Legacy tracked files unchanged; beta builds from beta with no dependency on legacy node_modules/runtime or files outside its project inputs.                                                                                                |
| M02 | P0       | All pages and required image variants SSG; no SSR, DSG or on-demand image service                | Locked architecture; BUILD already static                                | Complete output serves on ordinary static server with no app process; all seven content routes plus thanks/404 and required assets exist; offline build artifact inspection finds no page runtime requirement.                              |
| M03 | P0       | Git-tracked Markdown, assets and settings are publishing inputs; default full build              | Six files/three posts make incremental complexity unnecessary; CFG/BUILD | Frozen install + documented build yields complete deployable artifact; add/update post rebuilds list, post, metadata, search and sitemap consistently; no runtime CMS required.                                                             |
| M04 | P0       | Preserve main host, seven routes and existing slashless aliases; normalize trailing slash        | DOM/HTTP existing identities/301                                         | Existing paths reach same content; normalized URL is 200, variants 301/308 in at most one normalization hop where feasible; unknown route is 404, no SPA 200 fallback.                                                                      |
| M05 | P0       | Preserve main content, identity relationships, dates, credits and all existing fragments         | DOM/content baseline, Google continuity intent                           | Source/frontmatter reviewed against baseline; no silent missing sections/code/images/profile links; all captured heading fragments resolve; intentional edits listed explicitly.                                                            |
| M06 | P0       | Complete initial HTML; semantic nav/main/article/heading structure; accessible controls and zoom | DOM/BROWSER benefits and defects                                         | With JS disabled all main text/images/navigation usable; one meaningful h1; headings logical; controls named/stateful and keyboard usable; one unrestricted responsive viewport.                                                            |
| M07 | P0       | Build responsive pictures for both featured and body images                                      | CFG/BUILD/BROWSER two pipelines                                          | Source-derived local variants, modern+fallback formats, srcset/sizes and real alt; 390/1440 × DPR1/2 selects suitable candidates; no missing image on no-JS; no request-time generation.                                                    |
| M08 | P1       | Preserve crops, aspect geometry, body captions and full-size/download links                      | Image trace/DOM                                                          | Visual check for portrait/cards/articles; reserved dimensions before load; all five full-size destinations resolve; figures/captions retained. No filename-like alt accepted as descriptive text without review.                            |
| M09 | P1       | Match sizes to actual slots; lazy lower content, prioritize measured LCP dependencies            | BROWSER selection, overly broad current sizes                            | Measure actual slot at breakpoints; inspect currentSrc/request priority; no below-fold image made eager globally; avoid needlessly larger candidates under identical conditions.                                                            |
| M10 | P1       | Keep static TOC, exact IDs and build-time highlighting                                           | DOM/code counts, Remark config                                           | Three article TOCs link to existing IDs; fenced, indented and inline code survives CDN delivery and copying without JS; no browser highlighter necessary.                                                                                   |
| M11 | P1       | Retain self-hosted typography initially, deterministic font inputs, selective preloads           | HTTP/FONT provider drift and payload                                     | Visitor requests no external font CSS; swap/fallback and licenses retained; real required weights rendered; critical fonts preloaded once, other weights demand-loaded; visual/layout check.                                                |
| M12 | P1       | Small enhancement scripts; no whole-page React hydration by default                              | BROWSER payload/hydration errors                                         | Zero hydration errors; JS-disabled pages functional; theme/menu/search/form work with keyboard; initial core JS ≤30 KiB compressed target, excluding explicitly approved third-party widgets.                                               |
| M13 | P1       | Search generated at build, loaded on use; title search parity                                    | CFG/Layout index/BROWSER SSH result                                      | Searching SSH/LEMP/Typography returns correct article routes; no result for excluded drafts; search failure leaves nav/content usable; normal page load does not fetch a heavy search index.                                                |
| M14 | P0       | Static titles/descriptions/social tags plus consistent production canonical links                | DOM existing metadata, missing canonical                                 | One canonical per substantive page; normalized main URL matches sitemap/internal links/OG identity; representative social image URLs return valid image 200; metadata present without JS.                                                   |
| M15 | P1       | Add accurate Person/WebSite/BlogPosting JSON-LD                                                  | Identity baseline; intentional improvement                               | Valid JSON/types/URLs/author/date; matches visible facts; main-origin stable IDs; per-post credits verified, including Matej Latin, and no fabricated employment/modified dates; utility pages not articles.                                |
| M16 | P0       | Explicit beta/production indexing modes; no Netlify-context dependency                           | Robots CFG defect, locked beta sequence                                  | Beta pages noindex and crawlable enough for tag to be read; no beta sitemap promotion; production removes beta restriction; thanks/404 remain noindex; no unintended beta URLs in production metadata/output.                               |
| M17 | P0       | Sitemap lists only normalized indexable production routes; enforce drafts                        | DOM/sitemap/no draft filter                                              | Seven current content URLs retained, each direct 200 and matching canonical; no thanks/404/admin/offline/draft/beta entry; future pagination included correctly. RSS optional.                                                              |
| M18 | P0       | Static output portable; host adapters own headers/redirects/domain/deployment only               | Locked architecture, HTTP                                                | Same application artifact serves on ordinary server and candidate CDN; documented host config supplies compression, custom domain, 404/redirects/cache. Changing host does not rewrite content/templates.                                   |
| M19 | P1       | Hashed assets long immutable, mutable HTML/config/worker revalidate; atomic deployments          | HTTP actual four-hour policy; stale-state risk                           | Inspect representative headers/Vary and compression; publish HTML and assets consistently; old references still resolve for supported transition interval; deployment rollback documented.                                                  |
| M20 | P0       | Separate configurable contact endpoint and replaceable verification/delivery adapters            | CONTACT vendor dependency, locked exception                              | Static site builds/serves when endpoint unavailable; endpoint address and allowed beta/main hostname config explicit; secrets absent from dist; platform-specific APIs confined to adapters.                                                |
| M21 | P0       | Server-enforced human verification before acceptance/storage/delivery                            | Honeypot inadequate; Turnstile default                                   | Direct POST bypass cannot succeed without verified token; missing/forged/expired/replayed/wrong-host/wrong-action/outage tests reject; rejected requests cause zero delivery/storage effects.                                               |
| M22 | P0       | Defined contact receipt/error/deduplication contract and destination                             | CONTACT account unknowns                                                 | Schema/limits checked; success only after documented durable acceptance/delivery state; retryable failure retains text; accessible feedback; destination confirmed; beta tests use controlled test delivery, not real unsolicited messages. |
| M23 | P0       | Retire old main-origin worker deliberately; no replacement worker by default                     | SW verified; beta cannot expose inherited cache                          | Previously controlled main profile reaches new pages/assets, including open-tab/offline recovery; cleanup only owned caches/registration; /sw.js transition and cache policy proven; rollback does not strand clients.                      |
| M24 | P1       | Compare matched cold/warm conditions and inspect every representative page                       | Lab variability and limited coverage                                     | Alternate before/after runs under fixed browser/device/network/cache conditions; record medians/variability/bytes/errors; rerun real mobile/throttled route set; explain host effects; no unsupported field/ranking claim.                  |
| M25 | P2       | Install manifest, offline browsing, client routing, body search and RSS optional                 | Existing capabilities differ in user value/cost                          | If retained, separately prove feature without breaking SSG/portability/indexing; absence of dormant features not a content regression.                                                                                                      |
| M26 | P1       | Explicit analytics choice, preserve measurement continuity if used                               | Repository GA + injected CF beacon                                       | Inventory chosen scripts and IDs; no accidental duplicate injection after host move; actual third-party bytes included in final performance check. Analytics never treated as a required ranking signal.                                    |

Core JavaScript target is a new proposed budget, not a baseline measurement. 30
KiB compressed is feasible for small enhancements and deliberately below the
observed ~193 KB total script transfer; confirm actual implementation rather
than adding frameworks to meet a nominal number. Contact verification script
should load on the contact page or when needed, separately accounted for. For
this proposed gate, count initial first-party external script bodies and
executable inline scripts, each compressed with the same Brotli settings on both
builds. Report actual wire totals separately. The 15% LCP tolerance flags
substantial changes for investigation. Repeat noisy runs before drawing
conclusions given the narrow viewport outlier. The 0.01 shift limit allows some
variance above the observed medians while keeping layout changes small.

### Architecture defaults and Astro assessment

The [starter comparison](starter-comparison.md) now recommends a trimmed
Eleventy Excellent. The owner selected it on 2027-01-01. Astro Cactus is the strongest
alternative. Astro’s default static output, static Markdown routes, unhydrated
components, and build-time local image/Picture support fit M02/M07/M12. Static
mode needs no rendering adapter. Local images in source can be transformed;
public assets pass through unprocessed.
[Astro output configuration](https://docs.astro.build/en/reference/configuration-reference/#output),
[Astro images](https://docs.astro.build/en/guides/images/)

An Astro port is not automatically equivalent: implement the slug/content
schema, published/draft policy, pagination, title/description/canonical
generation, body-image captions/full-size links, static TOC and legacy IDs,
body/featured crops, real sizes, self-hosted fonts, search, theme/menu,
sitemap/robots/manifest and contact contract. Astro islands only where required;
no client directive on the whole layout. No server image provider required.
Select compatible supported versions and pin them at implementation time.

Cloudflare is preferred if a provider is needed. Current Cloudflare guidance
recommends **Workers Static Assets for new projects**, rather than automatically
choosing Pages. A pure static-assets deployment can exist without a Worker
script; a separate contact Worker is an independent exception. Keep dist
portable and Cloudflare deployment/header/domain files outside core content
logic.
[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/),
[Cloudflare recommendation](https://developers.cloudflare.com/workers/best-practices/workers-best-practices/#use-workers-static-assets-for-new-projects)

GitHub Pages remains a static-host candidate with an externally hosted contact
service. It hosts built static output, but every candidate must prove required
redirect/header/cache/404/custom-domain behavior; do not assume one host's
configuration file is portable to another. Full host evaluation is
implementation/deployment work, not an audited current fact.
[GitHub Pages overview](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

Use two explicit concepts: physical site/deployment origin and production
canonical identity origin. On beta, page/resource/form behavior uses beta where
appropriate, while corresponding identity/canonical/structured-data URLs stay
anchored to main. Beta must emit noindex; avoid robots Disallow hiding the
noindex directive from crawlers. On production rebuild, use main
resources/origin, allow substantive-page indexing, exclude utilities and inspect
the entire output for beta references. Promote the **same project**, rebuilding
host-specific configuration rather than copying beta HTML with stale settings.
[Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing)

### Equivalence versus exact continuity

Exact continuity: main domain, existing content route identity/aliases, heading
fragments, source content and code unless explicitly edited, published dates,
attribution/profile relationships, full-size/download link availability, utility
behavior/status. Generated hashed filenames, GraphQL IDs, Gatsby wrappers,
compression quality number, placeholder implementation, nine-item pagination
implementation and framework packages need not be identical if observable
requirements pass. Preserve future list pagination and current ordering without
prescribing framework internals.

Intentional improvements: canonical/JSON-LD, coherent
headings/nav/controls/zoom, correct image slot declarations and loading
priority, effective draft/tag filters, lazy search data, deterministic fonts,
removal of hydration errors/duplicate styles, portable contact and worker
retirement. Removing offline/cache-driven 60ms warm behavior is an explicit
tradeoff; compare ordinary HTTP/browser-cache visits consistently, not an old
worker-served page against a new cold navigation.

## 9. Migration acceptance checklist and launch sequence

These are **future gates**, intentionally unchecked; the audit does not imply a
replacement exists.

### Before beta deployment

-   [ ] Publish only the generated directory. Verify no reports, traces, test
        credentials, draft pages or unintended source files ship.
-   [ ] Test the post-count boundaries in section 6 and remove one published
        fixture. Verify sitemap, cards, search, neighbors and redirects.
-   [ ] Compare all 41 fragments, 37 article TOC targets, five full-size links,
        seven social image URLs and the Typography source credit against
        [review evidence](audit-evidence/critical-review.json).
-   [ ] Check mobile card crops, readable dark captions, keyboard focus and
        no-JS navigation around each CSS breakpoint.

-   [ ] M01–M03: isolated beta build, frozen lock/runtime, complete static
        pages/assets; serve without app runtime.
-   [ ] M04–M06: compare all seven pages, source
        content/code/dates/credits/profile links, utility routes, status codes,
        normalized aliases and every captured fragment.
-   [ ] M07–M11: check featured/card/body/icon pipelines; JPEG/PNG fallbacks and
        modern formats; 390/1440 × DPR1/2; no-JS images;
        geometry/crops/captions/full-size links; fonts/critical preloads.
-   [ ] M12–M15: zero hydration/runtime errors, accessible menu/theme/search,
        static highlighting/TOC, title/description/social/canonical and accurate
        JSON-LD.
-   [ ] M16–M19: beta noindex, production build counterpart, consistent
        sitemap/robots/drafts, host compression/cache/redirect/404 rules and
        atomic artifact handoff.
-   [ ] M20–M22: controlled contact tests with defined destination; direct
        bypass and all verification failure cases; outage/retry/deduplication;
        no browser secrets.

### Beta validation

-   [ ] Compare raw CDN HTML and browser output for both Git clone examples,
        seven email examples and the home contact link. Check JS on and off.
-   [ ] Separate full navigations, actual clicks, fresh profiles and returning
        profiles. Save navigation timing, completed transfers, worker activity
        and failed requests separately. Verify decoded image dimensions and
        visual quality. Keep hero and card slot measurements per breakpoint.
-   [ ] Disable production analytics on beta. Test contact against an isolated
        receiver. Reject beta verification credentials at production and vice
        versa. Test double submit and a lost success response without
        duplicating delivery. A direct GET of thanks proves only that the page
        exists.

-   [ ] Beta DNS/TLS/custom domain available. At audit time beta hostname did
        not resolve; no beta site was deployed.
-   [ ] Ordinary HTTP and JS-disabled routes functional on deployed CDN,
        including hard refresh deep links; unknown route returns 404.
-   [ ] Five or more alternating cold runs per condition on representative
        homepage, About, blog, contact and each distinct article; controlled
        cache, DPR/network/CPU; include successfully loaded chosen third
        parties.
-   [ ] Compare transfer bytes per resource type, selected images,
        TTFB/LCP/layout shifts, keyboard interactions/theme flash and errors;
        capture at least one realistic mobile/throttled device condition.
-   [ ] Proposed performance gate: no unexplained median LCP regression >15%
        under matched conditions; absolute observed layout shift ≤0.01 in
        comparable windows; initial core JS target ≤30 KiB compressed; no
        unexplained increase in page image/font transfer. These are proposed
        tolerances, awaiting agreement at implementation sign-off, not claims of
        field Core Web Vitals compliance.
-   [ ] Record timing variance and hosting differences; investigate regressions
        before waiving gates. Measure interaction timing in the replacement; INP
        field verification remains a later monitoring item.
-   [ ] Confirm beta cannot accidentally become indexable; no indexing request
        or beta sitemap submission.

### Main-domain promotion and rollback

-   [ ] Rehearse old-to-new and rollback on the same controlled test origin
        using the legacy build first. Verify the old worker actually controls
        the client before replacing the site. Confirm a returning profile
        reaches the new release without manual storage clearing.
-   [ ] Preserve `/sitemap/sitemap-index.xml` and its child URL, or redirect old
        paths to working XML. Recheck cached robots and worker responses. Retire
        beta after promotion or keep it deliberately excluded from indexing.
        Avoid redirecting all beta paths to the production homepage.

-   [ ] Archive a restorable legacy build/deployment plus relevant host settings
        before switching.
-   [ ] Build main mode; inspect canonical/OG/JSON-LD/sitemap/robots and
        asset/form configuration for beta leakage or retained noindex on
        substantive pages.
-   [ ] M23: old worker-controlled main-origin profiles, cached route data, open
        tabs and offline→online cases all reach new site safely; cleanup scoped;
        transition worker not stale-cached.
-   [ ] Host/domain change preserves HTTPS/apex normalization and all public
        paths; direct checks from more than one geography validate available
        edge delivery.
-   [ ] Contact production verification/delivery tested with an owner-approved
        controlled message; test destination/credentials not left active.
-   [ ] Check sitemap, representative metadata/social images, all legacy
        links/fragments and 404 status immediately after promotion.
-   [ ] Keep rollback artifact/config and supported old assets available;
        document rollback behavior including worker state, not merely Git
        revert.
-   [ ] Monitor owner-provided Search Console crawl/indexing and
        performance/error signals after launch. Record name-query results with
        date/location conditions without promising a fixed position.

## 10. Remaining unknowns and owner decisions

| Item                                                               | Known evidence / boundary                                                         | What resolves it                                                                                                             |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Existing Netlify contact acceptance/delivery                       | Source/live markup and owner report; no POST sent                                 | Read-only owner/account configuration evidence, or separately authorized controlled delivery test. Ticket item remains open. |
| Exact deployment commit/environment                                | Gatsby version, matching image paths/JS and substantive page data                 | Netlify deploy record/build environment; not needed to explain observed behavior, needed for exact provenance.               |
| Analytics success/full payload                                     | Both GA and CF beacon present; execution environment blocked them                 | Successful browser capture on normal network and chosen analytics policy.                                                    |
| Field CWV/INP, backlinks and ranking causes                        | Short lab windows only; owner-reported ranking                                    | Owner Search Console/field data; causal plugin ranking claims remain unjustified regardless.                                 |
| Global edge response behavior                                      | CDN headers/local browser checks only                                             | Controlled regional checks on beta/main and target host setup.                                                               |
| Framework/static host choice                                       | Eleventy Excellent recommended; Cloudflare preferred; portable architecture fixed | Resolved 2027-01-01: Eleventy Excellent on Cloudflare Pages. No account set up yet.                                          |
| Contact destination/provider, offline/admin need, analytics policy | Contracts/defaults documented                                                     | Owner product decisions before implementing those features; do not block static requirements work.                           |
| Performance tolerances                                             | Proposed explicit budgets and matched-method baseline                             | Agree actual launch conditions/budgets during implementation review.                                                         |

Documentation research used Context7 for Astro, Cloudflare and Gatsby, then
primary references. Existing behavior was checked against pinned sources and
output rather than assumed from modern docs. Future behavior remains a
requirement until implemented and tested. This audit delivers the preservation
map and reproducible evidence; account-only unknowns remain visible instead of
being marked verified.
