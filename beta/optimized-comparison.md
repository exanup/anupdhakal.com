# Optimized Chrome comparison

**Recommendation stays with Excellent.** It transferred less on every cold page
at both widths. Its narrow homepage median LCP was 284 ms versus 352 ms for
Cactus and 1,332 ms for Gatsby. Cactus had the smallest warm transfer and fewest
external script bytes on home. Gatsby won narrow repeat LCP.

A later [interaction fix](#interaction-fix-for-excellent) brings Excellent's theme
click level with Cactus or better, with no reliable load slowdown.

[108 measurements](audit-evidence/perf-optimized.json) ·
[Interaction checks](audit-evidence/perf-optimized-checks.json) ·
[Reproduction](audit-tools/README.md#optimized-fixture-rerun)

## What changed

The [postbuild script](audit-tools/optimize-fixtures.cjs) adapts disposable
copies of the [first comparison](browser-comparison.md). Each retains its own
markup, theme, styling, header, main content and syntax highlighting. The
following choices apply only to these test builds.

-   Same original photos, Sharp transformations and responsive pictures on both.
    Hero, cards and covers use 585 × 439, 345 × 260 and 748 × 420 aspect ratios.
    Body pictures keep original ratios. Widths start at 320 and stop at 2× the
    slot cap or the source width. Source sizes include explicit layout caps and
    32px padding. Actual gutters can be wider. Use AVIF, WebP and JPEG for
    photos and lossless WebP with PNG fallback for screenshots. Priority on
    first hero or cover. Lower images remain lazy.
-   Both use system fonts for this experiment. Excellent drops custom font
    faces, font preloads, the hidden author icon request and demo Easter egg.
    Cactus loses its speculative navigation rules and idle Pagefind loader. Both
    use the same on-demand title search. This trades full-text Pagefind for the
    title search required by M13. Neither downloads the index before activation.
    Excellent gets a static TOC. Both correct the previously missed article
    anchors and expose five full-size image links. The fixture links point to
    original files for testing. Production should preserve legacy destinations
    and deliver processed high-resolution files.
-   The SSH article's contact link now opens a local contact page with the
    existing Twitter DM alternative. No submission handler or verification
    service was built. About links target the benchmark content. All other demo
    routes and unused build assets stay outside the scope of the changes.

## Controls

Same Chrome 159, local Brotli servers, throttling, viewport sizes, three rounds,
rotated site order and 3-second post-load window as the
[first experiment](browser-comparison.md#measurement-method). Fresh Gatsby
measurements in the same run. No change to Gatsby files. All external DNS and
service workers blocked. The separate interaction runs do not affect timing
samples. Local results cannot predict CDN latency or ranking.

Compare **median LCP ms / transferred KiB**. Shift sums cover the observation
window. Script column excludes inline code included in HTML. The original
report's 108-run results are the baseline for changes, before its six-run
sizes-only follow-up. Measurements compare bundles of changes. They cannot
attribute an improvement to one change or isolate generator performance.

### 390px viewport

| Page        | Gatsby       | Excellent  | Cactus     |
| ----------- | ------------ | ---------- | ---------- |
| Home        | 1332 / 376.0 | 284 / 76.9 | 352 / 84.5 |
| About       | 236 / 317.8  | 248 / 33.8 | 468 / 41.5 |
| Typography  | 1272 / 355.3 | 260 / 39.7 | 400 / 85.8 |
| LEMP        | 1268 / 344.2 | 280 / 39.6 | 544 / 54.5 |
| SSH         | 304 / 320.0  | 280 / 28.7 | 488 / 42.8 |
| Repeat home | 168 / 12.1   | 236 / 13.9 | 216 / 4.6  |

| Cold home | FCP ms | LCP range ms | Shift sum | Script KiB | Image KiB | Font KiB | Prefetch KiB |
| --------- | ------ | ------------ | --------- | ---------- | --------- | -------- | ------------ |
| Gatsby    | 240    | 1324–1336    | 0.00292   | 192.7      | 72.0      | 91.1     | 0.0          |
| Excellent | 236    | 276–284      | 0.00000   | 2.5        | 59.4      | 0.0      | 0.0          |
| Cactus    | 316    | 352–368      | 0.00000   | 1.2        | 59.0      | 0.0      | 0.0          |

### 1440px viewport

| Page        | Gatsby      | Excellent | Cactus    |
| ----------- | ----------- | --------- | --------- |
| Home        | 80 / 330.8  | 64 / 45.1 | 56 / 52.8 |
| About       | 92 / 317.8  | 56 / 35.5 | 72 / 43.3 |
| Typography  | 80 / 468.1  | 56 / 41.9 | 56 / 93.0 |
| LEMP        | 92 / 382.6  | 76 / 40.9 | 92 / 55.8 |
| SSH         | 108 / 329.7 | 72 / 28.9 | 76 / 70.8 |
| Repeat home | 76 / 12.1   | 52 / 13.9 | 48 / 4.6  |

| Cold home | FCP ms | LCP range ms | Shift sum | Script KiB | Image KiB | Font KiB | Prefetch KiB |
| --------- | ------ | ------------ | --------- | ---------- | --------- | -------- | ------------ |
| Gatsby    | 56     | 76–92        | 0.00000   | 192.7      | 26.8      | 91.1     | 0.0          |
| Excellent | 64     | 48–64        | 0.00000   | 2.5        | 27.6      | 0.0      | 0.0          |
| Cactus    | 56     | 40–56        | 0.00000   | 1.2        | 27.2      | 0.0      | 0.0          |

## Before and after

The last column is a separate
[18-run Cactus experiment](audit-evidence/perf-inline.json) embedding its own
CSS into HTML after the matched comparison. Keep the same ms / KiB units.
Regenerate with [perf-deltas.py](audit-tools/perf-deltas.py).

| Narrow page | Excellent original | Excellent tuned | Cactus original | Cactus tuned | Cactus inline CSS |
| ----------- | ------------------ | --------------- | --------------- | ------------ | ----------------- |
| Home        | 388 / 179.2        | 284 / 76.9      | 384 / 189.7     | 352 / 84.5   | 324 / 84.0        |
| About       | 348 / 139.6        | 248 / 33.8      | 332 / 280.2     | 468 / 41.5   | 388 / 41.0        |
| Typography  | 376 / 139.5        | 260 / 39.7      | 400 / 230.3     | 400 / 85.8   | 292 / 85.3        |
| LEMP        | 420 / 135.4        | 280 / 39.6      | 380 / 127.8     | 544 / 54.5   | 400 / 53.4        |
| SSH         | 396 / 118.8        | 280 / 28.7      | 336 / 100.7     | 488 / 42.8   | 396 / 41.8        |
| Repeat home | 224 / 13.6         | 236 / 13.9      | 224 / 20.5      | 216 / 4.6    | 248 / 22.5        |

## What the numbers mean

-   Excellent's narrow homepage transfer fell 57%, Cactus's 55%. Excellent
    reduced narrow LCP on all five cold pages. Both recorded zero shift in the
    main comparison, including Excellent's LEMP page (previously 0.03847).
    Recheck with final typography. System fonts are an experimental choice, not
    approval to drop the existing self-hosted fonts.
-   Cactus's initial About page transfer dropped from 280.2 to 41.5 KiB. The
    narrow portrait now uses a 720px AVIF instead of the single 3264px WebP. Its
    LCP changed from a paragraph to the image. A smaller download can accompany
    later LCP. Cactus also regressed on LEMP and SSH despite smaller transfers.
    On narrow articles it measured cover images while Excellent measured text
    containers. Gatsby's narrow About measured an SVG placeholder. Avoid
    treating those LCP figures as equivalent time to a decoded picture.
-   The two tuned homepages requested the same portrait and three card files at
    each width. Narrow used 720px and 690px respectively. Excellent inlines
    styles while Cactus requested a separate 18.4 KiB base stylesheet. With all
    Cactus styles inlined, narrow cold medians were 28–144 ms lower, but repeat
    home was 32 ms slower and transferred 17.9 KiB more. That run was a separate
    session without a control. The unchanged Cactus build later measured 20–64
    ms faster on the same cold pages by itself, so the timing differences cannot
    be credited to inlining alone. Alternate both builds in one session, and
    test a small critical subset, before adopting either extreme.
    Even with inline CSS, Cactus's narrow About, LEMP and SSH medians exceeded its original times.
-   Chrome fetched the Bible illustration before scroll on Cactus Typography,
    adding about 39 KiB on narrow. Excellent deferred it. Some transfer savings
    reflect layout and when images load. These are initial transfers, not totals
    after reading to the end.
-   Both miss the proposed 15% narrow repeat-home tolerance versus fresh Gatsby.
    Cactus also misses narrow About and SSH. Excellent stays within that
    threshold on cold narrow pages. Desktop timing gaps of a few milliseconds
    are weak evidence with three trials. Keep repeat delivery and actual device
    tests open.

## Verification

All 108 principal navigations succeeded. No candidate page errors, failed
requests or missing completion bytes. All 72 sampled images decoded after
scrolling with positive natural width. Each starter fetched its search index
only on activation, returned the SSH article for a keyboard-opened search, then
reached the contact fallback. With scripts off, each retained 41 heading IDs, 37
ordered TOC links and five working full-size image targets. Both retained 36
LEMP and 14 SSH pre elements. These checks do not establish pixel equivalence,
accessible mobile menus, full code-copy parity or backend delivery. Gatsby again
logged React errors in all 36 runs. Its analytics requests were blocked by
design and eight records had no completion at cutoff.

The postbuild is a reproducible experiment for these pinned pages. It assumes
specific image order, uses fixed file names, and leaves unused assets on disk.
Port successful changes into source templates with content hashes and proper
content validation before shipping. No domain, contact or legacy site changes.

## First interaction on home

[Raw first-click events](audit-evidence/first-click.json) from 30 fresh Chrome
159 pages. Run [first-click.cjs](audit-tools/first-click.cjs) with Node from
optimized/ before the optional inline CSS experiment. Five trials per cell,
rotating order, 1440 × 900, light mode, local network. After load, wait 1.3 s,
scroll theme control into view, wait 700 ms and click once. Verify label or
pressed state changes. Median first-input processingStart minus startTime and
maximum Event Timing duration within each click, summarized by median across
trials. Chrome rounds duration in 8 ms steps.

| Site | Input delay ms | Click to paint ms | Delay at 4× CPU slowdown | Click to paint at 4× |
| --- | --- | --- | --- | --- |
| Gatsby | 1.7 | 48 | 5.1 | 64 |
| Excellent | 1.9 | 56 | 5.9 | 64 |
| Cactus | 2.1 | 24 | 5.8 | 24 |

Cactus painted soonest for this action. Initial input delays were close.
This tests one interaction after load. It does not measure readiness during
startup, animation completion, physical mobile behavior or field INP.

## Interaction fix for Excellent

**The fix closes the click gap without a reliable load cost.** It is a test
build only. [interaction-fixture.py](audit-tools/interaction-fixture.py) copies
the tuned Excellent build and changes three things on the five benchmark pages:

-   The display text uses the system font directly, not a list of named fonts.
-   Plain theme buttons replace the starter's layered button component.
-   The theme control loses its `is-land` wrapper and script.

The changes were measured together. These runs do not show how much each one
contributes. The new buttons and font are visible design changes to approve.

### Click to paint

Median of eight fresh pages per cell, 1440 × 900, same method as the section
above. [128 raw clicks](audit-evidence/interaction-click.json).

| Page and CPU     | Gatsby ms | Excellent before | Excellent after | Cactus |
| ---------------- | --------- | ---------------- | --------------- | ------ |
| Home             | 56        | 56               | 20              | 24     |
| Home, 4× slower  | 64        | 56               | 16              | 16     |
| LEMP             | 56        | 56               | 16              | 24     |
| LEMP, 4× slower  | 72        | 68               | 24              | 72     |

Chrome rounds to 8 ms steps and 16 ms is near the floor of this test. Treat the
first three rows as a tie with Cactus. The slowed LEMP gap is clear in all eight
rounds. The first 17 clicks predate a pause in the run. Leaving them out does not
change the conclusion.

### Load

Median LCP ms. Narrow pages have five rounds with the same slowdown as the main
comparison, desktop three.
[192 raw loads](audit-evidence/interaction-load.json).

| Page        | 390 before | 390 after | 390 Cactus | 1440 before | 1440 after | 1440 Cactus |
| ----------- | ---------- | --------- | ---------- | ----------- | ---------- | ----------- |
| Home        | 244        | 276       | 332        | 48          | 40         | 36          |
| About       | 208        | 188       | 440        | 52          | 40         | 56          |
| Typography  | 220        | 208       | 360        | 44          | 40         | 44          |
| LEMP        | 220        | 172       | 480        | 56          | 56         | 72          |
| SSH         | 188        | 168       | 436        | 60          | 44         | 76          |
| Repeat home | 220        | 192       | 196        | 44          | 44         | 40          |

Each fixed page transfers about 2.5 KiB less on a cold load.

Narrow cold home was the one slower median, so it was rerun after seeing that
result: [24 alternating rounds](audit-evidence/interaction-load-home.json) of
before and after only. Cold LCP was 284 ms before and 290 ms after. The median
paired difference was +8 ms, with a bootstrap 95% interval of −8 to +20 ms, so
a small slowdown is neither shown nor ruled out. Cold FCP improved from 200 to
188 ms. Repeat LCP improved from 216 to 192 ms, faster in 20 of 24 pairs.

### Checks and limits

No failed requests, and no page errors outside Gatsby's known React errors.
Every click changed the theme control's state. The fixed build passed the same
search, contact, no-JS heading, contents and image link checks as before. The
Mac ran on battery. This is one click on one local desktop machine, not a phone
test or field INP. Appearance and accessibility were not reviewed.
