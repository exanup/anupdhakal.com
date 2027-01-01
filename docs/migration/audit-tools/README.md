# Audit reproduction and evidence conventions

These scripts inspect pages and interactions. They never submit contact forms,
change account settings, or deploy a site. Use fresh output paths. Browser
profiles are temporary; never reuse a personal profile for the cold baseline.

## Browser observations

Requirements: Node, Playwright installed in a separate tools directory, and
Chrome. No dependency was added to either website manifest for this audit.
Configure locations instead of relying on the original temporary defaults:

```sh
AUDIT_PLAYWRIGHT=/absolute/path/to/node_modules/playwright \
AUDIT_CHROME=/absolute/path/to/chrome \
AUDIT_ORIGIN=https://anupdhakal.com \
AUDIT_OUTPUT=/absolute/path/to/browser-observations.json \
node docs/migration/audit-tools/browser-audit.cjs
```

The script runs three cold homepage contexts at each of 390 and 1440 CSS pixels,
height 900, DPR 1; one additional cold context at each width with DPR 2; a warm
sequence in one context; and seven no-JS routes in another context. Sampling
ends three seconds after load. The browser user agent remains desktop Chrome and
CPU/network are unthrottled. This is viewport comparison, not Android emulation
or field data.

Frame CDP encoded bytes can include response overhead. They exclude worker-owned
background requests and unsuccessful third-party downloads. No-JS
PerformanceObserver values are unavailable because instrumentation does not
execute; default zeros are not scores. Browser/CDN caches differ between fresh,
warm and no-JS contexts. Report actual successful third-party loading and cache
conditions in any comparison.

`browser-checks.cjs` additionally expects a legacy static build at
`http://127.0.0.1:8765` and checks local errors, live search/navigation, theme
storage and scrolled image loading. It always targets the existing live site;
review the script before adapting it to another origin. It waits three seconds
after load before interacting. Hydration readiness is unchecked.
`AUDIT_PLAYWRIGHT` and `AUDIT_CHROME` override its tool locations. Its output is
`docs/migration/audit-evidence/additional-browser-checks.json`.

On this macOS sandbox, launching Chrome required permitted execution. The same
checks then completed successfully. Do not interpret a sandbox process startup
error as a website failure.

`image-selection-checks.cjs` checks About's Markdown portrait and Typography's
FULL_WIDTH featured image at both widths/DPRs in eight fresh contexts. It
scrolls the image into view and attempts decoding, recording currentSrc,
displayed width and source sets. It accepts AUDIT_PLAYWRIGHT, AUDIT_CHROME and
AUDIT_ORIGIN; writes `docs/migration/audit-evidence/body-image-selections.json`; never
submits forms. This is a separate selection check, not additional homepage
performance samples.

The selection probe catches decode errors. Require successful decode, positive
naturalWidth and the expected currentSrc in future assertions. Inspect sizes on
the chosen source as well as the img. A complete flag alone can include a failed
load.

### Preserve historical captures

Both auxiliary scripts overwrite fixed paths relative to the working directory.
The main script also overwrites its default path unless AUDIT_OUTPUT is set.
From the repository root, with tool paths exported and the local build served,
isolate reruns as follows.

```sh
tools_dir="$PWD/docs/migration/audit-tools"
run_dir="$(mktemp -d)" || exit 1
mkdir -p "$run_dir/docs/migration/audit-evidence"
(
    cd "$run_dir" || exit 1
    AUDIT_OUTPUT="$run_dir/browser-observations.json" node "$tools_dir/browser-audit.cjs"
    node "$tools_dir/browser-checks.cjs"
    node "$tools_dir/image-selection-checks.cjs"
)
```

### Interpret the corrected baseline

[Review evidence](../audit-evidence/critical-review.json) supplements the saved
measurements. For each cold observation subtract navigation startTime from
responseStart for navigation TTFB. Subtract requestStart instead to reproduce
the historical performance summary. Group positive encoded bytes by resource
type. Count data URLs, failures and service worker responses independently.
These categories can overlap. A request ID can span redirects. Each route opens
a new page, even when sharing a warm or no-JS context. Measure router clicks
separately.

For each route compare local heading IDs to live headings in order. Extract
article links only inside `.table-of-contents` and compare their fragments
against those IDs. Inspect raw HTML with scripts disabled for masked addresses.
GET the recorded image targets separately and verify status and media type.

## Reproducing the legacy build

Use a temporary copy of the legacy project excluding `.git`, `beta`, `.env*`,
dependencies, caches and output. Preserve manifests and lockfile exactly. Node
16.17.0 ARM64 and Yarn 1.22.19 were used; the official Node archive SHA-256 was
`a3f73e1b63b1c624a5f057ffe989ac60839122c09ce1028ec84e77b8e2322e8a`. Verify the
official archive for the platform being used rather than applying this checksum
to another platform.

Redirect npm/Yarn caches and XDG_CONFIG_HOME into writable temporary locations;
set HUSKY=0, GATSBY_TELEMETRY_DISABLED=1, GATSBY_CPU_COUNT=2 and CI=1. With that
legacy runtime on PATH, run:

```sh
yarn install --frozen-lockfile --non-interactive
yarn build
```

Do not run the placeholder `yarn test` as though it were a real suite. Serve
produced `public/` with an ordinary static directory server for HTML/no-JS
checks. The repository root manifests remain unchanged. Font downloads need
network access and can drift; do not assume bit-for-bit determinism from the
lockfile alone.

Cold and cached logs are retained in audit-evidence. Cached run used the same
copy/output/cache and no source changes. Sandbox FSEvents errors, including a
failed polling attempt, were resolved by permitted temporary execution. Do not
modify Gatsby configuration merely to reproduce these environment conditions.

## Other evidence

HTTP snapshots used read-only GETs, recording response/redirect/header/body
sizes. Initial captures requested identity encoding; negotiated captures
observed Brotli. Raw bodies were inspected in temporary storage and relevant
structure retained as JSON. `rawFile` references are provenance only and may
expire.

`content-and-url-baseline.json` retains source Markdown hashes/frontmatter and
generated main text, headings, all IDs and links. This is a migration comparison
input, not permission to replace unchanged prose with new content. Six of seven
substantive local main text extracts include CSS. Whitespace was normalized.
Compare visible prose separately and check preformatted code with line breaks
and indentation intact against Markdown. The JSON link/ID lists also include
framework utilities; use page purpose and the report to distinguish content
fragments from incidental framework IDs.

`configured-plugins.json` serializes function-valued fields as empty objects or
omissions; inspect gatsby-config for actual search resolvers/filter and sitemap
functions. Its parent options repeat child plugin entries; count configured
instances from the flattened entries once, not both representations.

Observed state is dated 2026-10-04. Future reruns should preserve the original
evidence and write a new output directory, record source
revision/browser/runtime/cache/network conditions, and compare like units. This
directory is audit tooling, not the replacement application's build system.

## Matched three-site browser comparison

[Results and limitations](../browser-comparison.md) cover local production
builds. Keep the source worktree separate. The fixture generator overwrites
candidate files. Only run it in disposable copies. Never point it at a working
website.

1. Create sibling directories named `gatsby`, `excellent`, and `cactus` in a new
   temporary directory. Use Gatsby revision
   `75f89bf23fcfa401d446cb117dbeca3348294d01` and the two exact starter commits
   linked in the [starter comparison](../starter-comparison.md). Use clean
   checkouts without the earlier test posts or control paragraph. Set
   `tools_dir` to the absolute path of this audit-tools folder.
2. Build Gatsby following the legacy instructions above. The SHA-256 there
   refers to the .tar.xz archive. This run used the equivalent Node 16.17.0
   darwin-arm64 .tar.gz with SHA-256
   `96eefac1e168ec1bf39c5ae1e7b2760522624adfbe2e0c92875cd33ef9a07792`. Set
   npm_config_cache to a writable temporary directory for legacy Sharp.
3. Return to Node 26.15.1. Use the candidate package managers and frozen install
   flags documented in the starter comparison. Run these commands from the
   temporary directory with no personal environment files.

```sh
python3 "$tools_dir/perf-content.py"
(cd excellent && URL=http://127.0.0.1:18762 npm run build)
(cd cactus && npm run build)
npm install --prefix browser --no-audit --no-fund playwright@1.66.1
node "$tools_dir/perf-browser.cjs"
python3 "$tools_dir/perf-summary.py" runs.json
```

Set AUDIT_CHROME for a different executable. Ports 18761–18763 must be free. The
harness serves only the three local production output directories, maps external
DNS to failure, launches isolated headless Chrome, and writes runs.json in the
temporary directory. Keep OUTPUT unset or assign a fresh path. SMOKE=1 checks
the candidate homepages only, with a shorter window. Its smoke.json cannot be
combined with full runs. Use RESUME=1 only after an interruption with unchanged
environment, builds and browser. Run without other workloads. Save each
completed capture separately. The summary validates run count, page groups,
paint availability, byte sums and code block counts. Inspect failures, missing
responses and image decode checks separately.

For the isolated Excellent homepage follow-up run
`SLOTS=1 node "$tools_dir/perf-browser.cjs"` separately from the same temporary
directory. Leave SMOKE, OUTPUT and RESUME unset. This writes slots.json. The
server changes only picture source sizes in the homepage response, using the
585px and 345px slot limits and 32px total horizontal padding. The existing
width list, compression, image files and rendering CSS stay unchanged. Do not
mix these six cold runs into the original 108.

## Optimized fixture rerun

Use the same three built directories, dependencies and ports as the matched
comparison above. Run from their temporary parent with Node 26.15.1. Start with
no optimized directory. Do not enable SMOKE, SLOTS, RESUME or OUTPUT. The
transformation is scoped to the five benchmark routes per starter. It resolves
Cheerio from Excellent and Sharp from Cactus. Original builds stay in place.
Temporary optimized/browser and optimized/gatsby are symlinks.

```sh
node "$tools_dir/optimize-fixtures.cjs"
cd optimized
node "$tools_dir/perf-browser.cjs"
python3 "$tools_dir/perf-summary.py" runs.json
node "$tools_dir/perf-checks.cjs"
```

The second Chrome invocation is a separate interaction and no-JS check. Keep
runs.json and checks.json in a new directory for each experiment.
[Optimized comparison](../optimized-comparison.md) is in the parent docs folder.

For a standalone Cactus CSS experiment, after completing the optimized
comparison and browser checks, stay in optimized/ and run

```sh
node "$tools_dir/inline-fixture-css.cjs"
INLINE=1 node "$tools_dir/perf-browser.cjs"
```

This embeds the existing base and code stylesheets in the five temporary Cactus
HTML pages. The harness records only Cactus at 390px in inline.json. To restore
the main experiment, rerun optimize-fixtures.cjs from its parent. Do not combine
INLINE with the other harness flags. Keep each raw file.

## Interaction fix rerun

Run from optimized/ after the optimized fixture rerun and before the inline CSS
experiment. Start with no tuned directory. Ports 18861–18864 must be free.

```sh
python3 "$tools_dir/interaction-fixture.py"
node "$tools_dir/interaction-bench.cjs" click
node "$tools_dir/interaction-bench.cjs" load
SITES=excellent,tuned KEYS=home ROUNDS=24 OUT=load-home \
    node "$tools_dir/interaction-bench.cjs" load
```

Results go to click.json, load.json and load-home.json. Rerunning a command
resumes its file and refuses a different Chrome version. Set DRY=1 to count what
is left. To check the fixed build, run perf-checks.cjs from a directory where
excellent links to tuned, with browser and cactus linked beside it.
