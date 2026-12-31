# Chrome comparison on Anup's content

[Optimized browser follow-up](optimized-comparison.md) covers both starters
after tuning, alongside a fresh Gatsby baseline. The original findings below
remain for comparison.

**114 navigations.** Excellent and Cactus tied on narrow cold homepage LCP.
Excellent used fewer script bytes and transferred less on image-heavy prose.
Cactus showed the steadiest layout.
[Decision and remaining risks](#decision-and-remaining-risks).

## What the experiment compares

[Captured runs](audit-evidence/perf-runs.json) and
[reproduction instructions](audit-tools/README.md#matched-three-site-browser-comparison)
supplement the [starter source review](starter-comparison.md). All three sites
ran as production builds on the same Mac. Gatsby came from the existing
repository. Excellent and Cactus used temporary content fixtures. No changes to
the deployed website.

The [fixture generator](audit-tools/perf-content.py) uses the real homepage
introduction, portrait, three post titles and their source images. It puts them
in the same simple grid inside each starter's own base layout. It uses
Excellent's image shortcode and Astro's constrained Image component with
priority on the hero. Gatsby retains its original homepage. Crops, typography,
navigation, link prefetch opportunities and visible area differ. The candidate
cards exercise image delivery and headings only. No click-through conclusions.

The three posts retain Markdown bodies, sibling images, full titles,
descriptions, dates and featured images. The Gatsby TOC marker is removed for
both starters. Cactus builds its own TOC and search index. Excellent lacks
equivalent features. Cactus's title limit was raised to 140 to accept existing
titles. About uses the article renderer with a synthetic date and no additional
cover. Starter demo pages remain in the builds. These are realistic content
probes, with different feature sets and layouts. They cannot isolate generator
speed.

## Measurement method

-   Headless Chrome 159.0.8154.113. Three rounds, rotating site order. Fresh
    context per cold navigation. Repeat home in a new tab using that context's
    HTTP cache. No router click, DNS lookup to a public host or field traffic.
-   Narrow profile uses 390 × 900 CSS pixels, DPR 2, 4× CPU slowdown, 80 ms
    emulated latency, 4 Mbps down and 1 Mbps up. Desktop uses 1440 × 900, DPR 1,
    unthrottled loopback. Desktop Chrome user agent throughout. No physical
    phone.
-   Local HTTP servers use Brotli quality 4 for text, no-store HTML and one-hour
    asset caching. First file read and compression can affect first-run timing.
    Service workers blocked. External DNS disabled. Third-party transfer costs
    excluded. Production cache policies and edge routing remain separate checks.
-   Observe through three seconds after load. First round then scrolls to
    images, checks decoding and records selected URLs. Transfer snapshot
    precedes scroll. Repeat visits in that round can reuse additional scrolled
    assets.
-   Tables give median **LCP in milliseconds / frame transfer in KiB** across
    three samples per cell. FCP is first contentful paint. Transfer sums
    completed CDP encoded bytes including overhead and prefetch. Script column
    covers external Script requests. Inline code counts toward HTML. Shift sum
    excludes recent input and does not use field CLS session windows. Long task
    duration in raw runs is neither TBT nor INP. Compare small differences
    cautiously.

## Local results

### 390px viewport

| Page        | Gatsby       | Excellent   | Cactus      |
| ----------- | ------------ | ----------- | ----------- |
| Home        | 1328 / 376.0 | 388 / 179.2 | 384 / 189.7 |
| About       | 256 / 317.8  | 348 / 139.6 | 332 / 280.2 |
| Typography  | 1280 / 355.3 | 376 / 139.5 | 400 / 230.3 |
| LEMP        | 1272 / 344.2 | 420 / 135.4 | 380 / 127.8 |
| SSH         | 300 / 320.0  | 396 / 118.8 | 336 / 100.7 |
| Repeat home | 180 / 12.1   | 224 / 13.6  | 224 / 20.5  |

| Cold home | FCP ms | LCP range ms | Shift sum | Script KiB | Image KiB | Font KiB | Prefetch KiB |
| --------- | ------ | ------------ | --------- | ---------- | --------- | -------- | ------------ |
| Gatsby    | 244    | 1320–1644    | 0.00492   | 192.7      | 72.0      | 91.1     | 0.0          |
| Excellent | 328    | 384–548      | 0.00000   | 7.5        | 83.7      | 73.2     | 0.0          |
| Cactus    | 372    | 380–412      | 0.00000   | 39.9       | 109.6     | 0.0      | 16.4         |

### 1440px viewport

| Page        | Gatsby     | Excellent  | Cactus     |
| ----------- | ---------- | ---------- | ---------- |
| Home        | 80 / 330.8 | 68 / 252.5 | 60 / 124.8 |
| About       | 80 / 317.8 | 72 / 163.0 | 60 / 280.2 |
| Typography  | 84 / 468.1 | 64 / 174.8 | 60 / 222.3 |
| LEMP        | 96 / 382.6 | 76 / 150.6 | 76 / 123.6 |
| SSH         | 96 / 329.7 | 64 / 123.0 | 68 / 121.4 |
| Repeat home | 72 / 12.1  | 56 / 13.6  | 52 / 20.5  |

| Cold home | FCP ms | LCP range ms | Shift sum | Script KiB | Image KiB | Font KiB | Prefetch KiB |
| --------- | ------ | ------------ | --------- | ---------- | --------- | -------- | ------------ |
| Gatsby    | 56     | 36–100       | 0.00000   | 192.7      | 26.8      | 91.1     | 0.0          |
| Excellent | 68     | 48–76        | 0.00000   | 7.5        | 157.1     | 73.2     | 0.0          |
| Cactus    | 60     | 56–264       | 0.00000   | 39.9       | 44.6      | 0.0      | 16.4         |

## Decision and remaining risks

**Keep Excellent as the starting point, conditional on fixing layout
stability.** On the narrow homepage both candidates cut median LCP by about 71%
versus local Gatsby. Four milliseconds between starters is too small to choose
on. Excellent saved transfer on About and Typography and requested much less
external JavaScript. Cactus wins for stability and delivers built-in search and
TOC. Adding those features and matching fonts could change the comparison.

-   **Keep Gatsby's strengths.** Its narrow homepage painted first, won repeat
    homepage LCP, and recorded smaller narrow About and SSH LCP. Excellent
    exceeds the proposed 15% regression threshold on all three narrow LCP
    comparisons. Cactus exceeds it on repeat home and About but is 12% slower
    on SSH, within the threshold. Inspect actual elements before sign-off.
    Gatsby's narrow About LCP was an SVG placeholder, SSH a paragraph. Cactus measured its SSH cover.
    Gatsby measured homepage text while both starters measured the portrait.
    Timing alone cannot establish equivalent progression to finished content.
-   **Fix Excellent's slots.** Chrome selected 1400px AVIF for the 585px
    portrait and all three 345px cards on desktop. Hero declared 100vw and cards
    auto. [Six additional cold runs](audit-evidence/perf-slots.json) changed
    only source sizes in the local response. Chrome picked 650px candidates.
    Median desktop transfer fell from 252.5 to 142.4 KiB (43.6%), LCP from 68 to
    60 ms. Narrow stayed at 179.2 KiB, 960px and 380 ms versus 388 ms. Add
    smaller card widths and test both DPRs before launch. This experiment did
    not change repository site code.
-   **Fix Excellent's shifts.** All three narrow LEMP visits accumulated 0.03847
    shift, above 0.01 proposed limit. Trace affected elements and font swaps.
    Cause unproven. Gatsby About reached 0.01476. Cactus recorded zero on every
    sample. Remove Excellent's demo Easter egg and hidden author icon download.
-   **Fix Cactus's Markdown images.** Chrome reported a 3264px natural width for
    the About portrait displayed at 358px on the narrow profile. Excellent chose
    a 960px file. Add responsive body pictures and defer Pagefind UI from idle
    to interaction. Cactus shipped zero font bytes in these samples. Its desktop
    homepage was lightest even after the Excellent slot experiment.
-   **Check runtime behavior.** All 108 principal navigations returned 200. All
    80 first-round inspected images decoded with positive natural width,
    including eight hidden Excellent author icons. No uncaught candidate page
    errors. Cactus prefetched the SSH article's /contact link and received 404
    on all six SSH runs. Neither candidate fixture included the migrated contact
    page. Gatsby produced React errors 418 and 423 on all 36 visits. Analytics
    DNS failures were intentional. Ten Gatsby request records had no completion
    or failure at cutoff. Their bytes are unknown. Prefetch column counts only
    CDP Prefetch, so zero does not rule out speculative loads via other request
    types.

## Historical deployment reference

[Original live measurement](migration-audit.md#lab-baseline-and-measurement-limits)
used Chrome 154, DPR 1, no throttling and real network delivery. Cold Gatsby
homepage medians were 1,772 ms and 330,895 bytes at 390px, 668 ms and 331,163
bytes at 1440px. Do not calculate production improvements against those times.
Repeat on beta with equivalent content, interactions, final caching, fonts,
third-party services and returning Gatsby worker clients before release.
