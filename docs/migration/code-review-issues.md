# Code review issues

Full review of the new site in `beta/`, run on 2027-01-01 at commit `79ac11f`,
plus a check of the built pages. Every finding is listed, big or small. Each
was then checked against the code or the build.

**The goal used to rank them:** move the site without losing what the old one
had. Same addresses, same content, found by search engines, good link previews,
plain static files, and no dependence on Netlify.

## Result

| Verdict                                   | Count |
| ----------------------------------------- | ----- |
| Valid, checked by me                      | 39    |
| Valid by the reviewer's test, not rerun   | 12    |
| Plausible, needs a browser to confirm     | 4     |
| Real but not worth fixing                 | 2     |
| False positive                            | 0     |

No finding was wrong outright. Two overstate their effect, noted below.
Nothing is fixed yet.

**Source** says where the problem comes from: *stock* is the template's own
code, *ours* is code added during the migration, *leftover* is template content
we did not clean up.

## A. Fix before launch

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

## B. Visible on the site today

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

## C. Only matters for future posts or local work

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

## Found outside the review

| ID  | Issue | Verdict |
| --- | ----- | ------- |
| D1  | The favicon, logo and manifest colour are still the template's star and pink. Design phase. | Valid |
| D2  | Old addresses have no ending slash, new ones do. Already in the plan as a host test. | Valid, open |
| D3  | The accessibility tests have not been run. | Open |

## Suggested order

1.  A1 to A6 and A8 to A16: small fixes, all in files we already changed.
2.  B1 to B8, B10 to B12, B14 to B23: small fixes.
3.  C1 to C11: small fixes and a few notes in the site guide.
4.  A7, A17 and D2 with the Cloudflare deployment.
5.  B9, B17, B24 to B26 and D1 in the design phase, with a browser to check.
6.  B13 only if the owner wants to edit content.
