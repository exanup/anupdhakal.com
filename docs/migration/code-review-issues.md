# Code review issues

Full review of the new site in `beta/`, run on 2027-01-01 at commit `79ac11f`,
plus a check of the built pages. Every finding is listed, big or small. Each
was checked against the code or the build, then fixed.

**The goal used to rank them:** move the site without losing what the old one
had. Same addresses, same content, found by search engines, good link previews,
plain static files, and no dependence on Netlify.

## Result

| Status                            | Count |
| --------------------------------- | ----- |
| Fixed                             | 56    |
| Left for the design phase         | 1 (part of B9) plus D1 |
| Needs the live host               | D2, and a recheck of A7 and A17 |
| False positive                    | 0     |

All fixes were built and checked in the built pages. Page text and heading
links are unchanged, apart from the changes listed here. The link checker
finds 0 broken links, and the accessibility tests pass.

**Source** says where the problem came from: *stock* is the template's own
code, *ours* is code added during the migration, *leftover* is template content
we did not clean up.

## How each was fixed

| ID | Fix |
| -- | --- |
| A1 | The build stops if indexing is on without a real address, or if the switch has a bad value. An ending slash on the address is dropped. |
| A2 | Applebot, Bravebot, PetalBot and `facebookexternalhit` taken off the block list. Amazonbot and FacebookBot stay blocked: both collect for AI training. |
| A3 | All tag pages and later blog pages are in the sitemap. |
| A4 | `@id` filled in. All JSON written with a `json` filter. |
| A5 | `noindex: true` on the 404 page. |
| A6 | Line break restored. |
| A7 | `_headers` file added. HSTS is set without `includeSubDomains`, so other subdomains are not forced to HTTPS. Body images are now written to `/assets/images/`, so they get the year-long cache too. |
| A8 | `humans.txt` names the site's author and credits the template. The footer credit to the template author stays. |
| A9 | Licence file corrected. `OFL.txt` added beside each font. |
| A10 | Address comes from the folder name. |
| A11 | Markdown no longer runs through the template engine. |
| A12 | Cards skip a missing description. |
| A13 | The build stops when a post has no date. |
| A14 | Tags are matched by their address. Note: `C`, `C#` and `C++` would share one page. |
| A15 | Only written dates go in the sitemap. |
| A16 | Each step runs even if another fails. |
| A17 | `<base>` tag removed. |
| B1 | Uses the existing accent colour. |
| B2 | Version removed. `package.json` carries this site's name. |
| B3 | Empty landmark removed. |
| B4 | Blog is marked while reading a post. |
| B5 | Tag pages use the blog cards, newest first. |
| B6 | Narrow images are centred above their caption. |
| B7 | Serif covers tables, footnotes and collapsed sections. A one-line quote keeps the serif. |
| B8 | Stray rule removed. |
| B9 | Code colours now 4.7:1 or better in both themes. **Not fixed:** the gold in gradient titles, left for the design phase. |
| B10 | Both colour tags are updated. |
| B11 | A caption that repeats the alt text is hidden from screen readers. |
| B12 | Labels in `personal.yaml`. Empty links skipped on home. |
| B13 | About headings are now second level. Their links are unchanged. |
| B14 | Posts sit in an `<article>`. The three stock size rules that would have changed heading sizes were removed. |
| B15 | `en_US` for social sites, `en` for search data. |
| B16 | Manifest name is the site name. |
| B17 | Icon is 512px with a solid background. Still the template's star. |
| B18 | Says Cloudflare. |
| B19 | Deleted. |
| B20 | Exempts `anupdhakal.com`. |
| B21 | Fallback is the 1024px file. |
| B22 | First blog card loads at once. Home and featured photos ask for high priority. |
| B23 | Feeds carry no placeholders. |
| B24 | Normal letter spacing and kerning on post text. |
| B25 | Print rule added. Not checked in a print preview. |
| B26 | Links that open a file are left out of prefetching. Not checked in Chrome's network panel. |
| C1 | Drafts are left out before anything is made from them. |
| C2 | SVG and GIF keep their format and size. |
| C3 | Emoji plugin removed. |
| C4 | Plain text in braces stays text. |
| C5 | Indented code works. |
| C6 | Attribute values are escaped. |
| C7 | Only top-level headings are listed. A skipped level no longer splits the list. |
| C8 | Table styles load on posts. |
| C9 | Compiled CSS keeps `{` and `#` apart. Scripts are not covered. |
| C10 | More file types watched. Placeholder cache follows the file's time. |
| C11 | The test script stops its server. |
| C12 | Entry matches the installed version. |
| C13 | The class goes on the figure. |
| C14 | `./src/` paths work. Other values stop the build. |
| D3 | Run: 0 errors on home, about, blog, contact, three posts, tags and 404. |

## Still open

-   **B9, gradient titles:** gold on the light background is 1.6:1. Design phase.
-   **D1:** favicon, logo and manifest colour are the template's. Design phase.
-   **D2:** old addresses have no ending slash. Test on Cloudflare.
-   **A7 and A17:** check the headers and in-page links on Cloudflare.
-   **B25 and B26:** check once in a browser.
-   Forgetting `ALLOW_INDEXING` on the live site cannot be caught by the build.

## The issues

### A. Launch blockers

These touch the goal directly.

| ID  | Issue | Source | Verdict |
| --- | ----- | ------ | ------- |
| A1  | A live build with no site address set publishes `localhost:8080` in canonical tags, share tags, the sitemap and feeds, with no error. Forgetting `ALLOW_INDEXING` publishes `noindex` on the live site. Cloudflare does not set the address for us. | ours | Valid |
| A2  | `robots.txt` blocks Facebook's link preview fetcher, Apple's and Brave's search crawlers, Amazonbot and PetalBot, as part of the AI bot list. Link previews on Facebook, Messenger and Threads may be empty. | stock | Valid |
| A3  | The sitemap lists 1 of the 9 tag pages, and would miss later blog pages. Ties in with the open decision on tag pages. | stock | Valid |
| A4  | Each post's hidden search data has an empty `@id`, and apostrophes show as `&#39;`. A quote or backslash in a title would break it. Same escaping in the JSON feed and the manifest. | stock | Valid |
| A5  | With indexing on, the 404 page also says `index,follow`. | ours | Valid |
| A6  | In live mode the `Sitemap:` line of `robots.txt` runs into the next comment line. | ours | Valid |
| A7  | No security or cache headers on Cloudflare. They exist only in `netlify.toml` and `vercel.json`, which Cloudflare ignores. Needs a `_headers` file. Do with the deployment. | stock | Valid |
| A8  | `/humans.txt`, linked from every page as author information, names the template's author as developer, with their email. | leftover | Valid |
| A9  | The licence file credits the two removed fonts and says nothing about Signika and Faustina. Their licence asks for the notice to travel with the files. | ours | Valid |
| A10 | A new post without a `permalink` line lands at `/blog/<title>/`, not at the top level like the others. | stock | Valid |
| A11 | Code samples with double curly braces are changed or stop the build, since Markdown runs through the template engine first. A GitHub Actions line like `${{ secrets.X }}` loses its content silently. Likely to bite on a tech blog. | stock | Valid, reviewer's test |
| A12 | A post without a description stops the build. | stock | Valid, reviewer's test |
| A13 | A post without a date shows the build day as its date, changing on every deploy. | stock | Valid, reviewer's test |
| A14 | Two tags that differ only by capitals, like `Github` and `GitHub`, stop the build. | stock | Valid, reviewer's test |
| A15 | Sitemap dates for home, blog, about, contact and tag pages change on every deploy. | stock | Valid |
| A16 | The cleanup worker stops halfway if clearing the old saved pages fails. It then never removes itself or reloads tabs. | ours | Valid |
| A17 | In-page links on the 404 page go to `/404.html#…`, because of the `<base>` tag. Other pages depend on the host redirecting to the ending-slash address. Test on Cloudflare. | stock | Valid for 404, host-dependent otherwise |

### B. Visible on the site

| ID  | Issue | Source | Verdict |
| --- | ----- | ------ | ------- |
| B1  | The post description, image captions and Previous/Next labels are meant to be grey but show in the normal text colour. The colour name used does not exist. | ours | Valid |
| B2  | The footer shows `4.10.0`, the template's version. `package.json` still has the template's name, author and repository. | leftover | Valid |
| B3  | Every page has an empty navigation landmark in the footer. | ours | Valid |
| B4  | While reading a post, no menu item is marked as current. | ours | Valid |
| B5  | Tag pages have no card photos, and `/tags/` lists posts oldest first. | stock and ours | Valid |
| B6  | Captions sit off-centre under images narrower than the column, such as the 800px Bible photo. | ours | Valid, seen in an earlier screenshot |
| B7  | Some post text stays in Signika: footnotes, tables, and a quote's last paragraph, which also loses its italics. | stock and ours | Valid |
| B8  | Visitors who ask for reduced motion still get the cross-fade between pages. | stock | Valid |
| B9  | Code colours are hard to read in light mode: orange 1.8:1, grey 2.3:1, pink 2.8:1, against a 4.5:1 minimum. The gold in gradient titles is 1.6:1. Design phase. | stock | Valid, reviewer's test |
| B10 | On a phone in light mode, choosing the dark theme leaves the browser's top bar light. | stock | Valid |
| B11 | A screen reader reads each body image's text twice, as alt text and as caption. | ours | Valid |
| B12 | Screen readers hear "Github" and "Linkedin". An empty social link would still show an icon on home. | ours | Valid |
| B13 | The About page jumps from the main heading to third-level headings. The old site did the same, and the text was copied as it is. | content | Valid. Your call, it changes content. |
| B14 | Posts are not wrapped in an `<article>` element, which the audit asks for. | stock | Valid |
| B15 | The language code for social sites is `en_EN`, which is not a real one. | stock | Valid |
| B16 | The app name in the manifest is about 190 characters long. | stock | Valid |
| B17 | The maskable icon is declared 512px but is 612px. Redo with the real logo. | stock | Valid |
| B18 | `/carbon.txt` says the site is served by Netlify. | leftover | Valid |
| B19 | Unused template files are still in the project: 4.8 MB of demo images, the template author's funding file, three unused packages. One demo picture is served on the live site. | leftover | Valid |
| B20 | A full-address link to this site's own pages would get the external link icon. | stock | Valid |
| B21 | The fallback `src` for featured, card and home photos is the largest file, up to 2560px. Only very old browsers and simple crawlers use it. The review's mention of feed readers is overstated: feeds do not carry these photos. | stock | Valid, small effect |
| B22 | The first photo on `/blog/` loads lazily, and no main photo asks for high priority. | ours | Valid |
| B23 | Both feeds carry the blurred placeholder for every body image, about 1 KB each. | ours | Valid |
| B24 | Post text has the template's tightened letter spacing, and may be set without kerning or joined letters. | stock | Spacing valid. Kerning needs a browser to confirm. |
| B25 | Printing a post may lose its gradient title. | stock | Plausible, needs a browser |
| B26 | Hovering a body image may make Chrome fetch its full-size file early. | ours | Plausible, needs a browser |

### C. Future posts and local work

| ID  | Issue | Source | Verdict |
| --- | ----- | ------ | ------- |
| C1  | A draft post's photo is published even though its page is not. | ours | Valid, reviewer's test |
| C2  | An SVG or GIF in a post body is turned into AVIF, WebP and JPEG. | ours | Valid |
| C3  | Typed smileys like `:)` turn into emoji. | stock | Valid |
| C4  | Text in curly braces at the end of a paragraph disappears, as in "replace with {username}". | stock | Valid |
| C5  | Code indented by four spaces is shown as a normal paragraph. The audit expects it to work. | stock | Valid |
| C6  | A double quote in a featured photo's alt text breaks the image tag. | stock | Valid, reviewer's test |
| C7  | The table of contents lands in the wrong place if the first heading is inside a quote or list. | ours | Valid, reviewer's test |
| C8  | A table in a post gets its mobile wrapper but no styles. | stock | Valid, reviewer's test |
| C9  | Some CSS patterns stop the build with a confusing error. | stock | Valid, reviewer's test |
| C10 | With `npm start` running, swapping a `.jpg` does not refresh, and a replaced image keeps its old placeholder. | stock and ours | Valid, reviewer's test |
| C11 | Running the accessibility tests leaves a server on port 8080. | stock | Valid, reviewer's test |
| C12 | The install-script allowance names an older sharp version than the one installed. | stock | Unverified. Local installs work. |
| C13 | A class written on the line under a lone image is dropped. | ours | Real, not worth fixing. Nothing needs it. |
| C14 | A featured photo path starting with `./src/` shares the default photo in link previews. | ours | Real, not worth fixing. Posts use `/…` paths. |

### Found outside the review

| ID  | Issue | Verdict |
| --- | ----- | ------- |
| D1  | The favicon, logo and manifest colour are still the template's star and pink. Design phase. | Valid |
| D2  | Old addresses have no ending slash, new ones do. Already in the plan as a host test. | Valid, open |
| D3  | The accessibility tests have not been run. | Open |
