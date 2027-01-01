# Stock Excellent plan

**Decision (2027-01-01):** move the site to the stock Eleventy Excellent
template first. No design changes and no performance work until that is done.

Background: [starter comparison](starter-comparison.md),
[speed tests](optimized-comparison.md),
[full requirements](migration-audit.md).

## Web address and links

The test site goes on `beta.anupdhakal.com`, then the same site moves to
`anupdhakal.com`, as the [migration ticket](migration-audit-ticket.md) says.
`beta/` is only a folder name, not part of any web address. It holds just the
new website. These notes live in `docs/migration/`.

Stock template links start from the top of the site, like `/about/`. In
a real build, all 573 links between pages and files work on both addresses
without changes. They would break at `anupdhakal.com/beta`. The only full
addresses are in places that need them, such as canonical tags and feeds. Those
come from one site address setting.

One stock link was wrong and is fixed: `humans.txt` only worked from the home
page.

-   [x] Write links between pages without a domain or `/beta`.
-   [x] Build the site and check every link.
-   [x] Copy the contents of `beta/` to another folder, build there and check
        again. Same output.
-   [ ] Test addresses with and without the ending slash on the chosen host.
        Live addresses have none, like `/about`. The template builds `/about/`.
-   [ ] Set up `beta.anupdhakal.com`. It did not exist at the October audit.
        This needs the host decision below.
-   [ ] At launch, change the site address setting and allow search engines.

## Decisions needed before going online

Neither blocks moving the content. The
[migration ticket](migration-audit-ticket.md) rules out depending on Netlify
and prefers Cloudflare where a provider must be chosen.

-   [x] **Host.** Cloudflare Pages, decided 2027-01-01. Deployment waits until
        the site is fully moved and tested locally.
-   [ ] **Contact form backend.** Today Netlify handles the form. The ticket
        requires a separate service that checks the sender is human before it
        accepts a message. Service and delivery destination are not chosen.
        Parked for now.

## Phase 1: stock template, real content

Keep the template's own fonts, colours, layout, buttons and image settings.
The one exception is the line break setting below.

### Set up

-   [x] Add stock Excellent in `beta/`. The version we tested is
        [4.10.0](https://github.com/madrilene/eleventy-excellent/tree/4c6a8d0cd4914ef20d6a0ea52b722f9b5a5ad279).
-   [x] Turn off automatic line breaks in
        `beta/src/_config/plugins/markdown.js`. The stock setting turns every
        line ending into a visible break. The posts are wrapped at 80
        characters, so test builds had 66 to 93 stray breaks per post.
-   [ ] Check the repo's commit hook in the main checkout. It formats every
        changed file and may fail on, or reformat, the template's files. Not
        testable yet: the main checkout has no packages installed.
-   [ ] Keep its license notices.
-   [x] Set site name, author and links.
-   [ ] Set the site address. Builds use `http://localhost:8080` until then.
-   [x] Block search engines by default. Pages say `noindex` unless the build
        sets `ALLOW_INDEXING=true`. Set that only for the live site.
-   [x] Show dates in UTC. The stock setting used the build machine's time
        zone, which moved one post from 19 to 20 August 2017.

### Move the content

Copy the text as it is. Edit posts later, one at a time.

-   [x] Home
-   [x] About
-   [x] Contact text
-   [x] Humane Typography post. Keep the credit to Matej Latin.
-   [x] LEMP post
-   [x] SSH post
-   [x] Images used by those pages

### Needed before launch

-   [x] **Same web addresses.** All seven are built. The ending slash check
        on the host is still open.
    -   `/`
    -   `/about`
    -   `/contact`
    -   `/blog`
    -   `/humane-typography-in-the-digital-age`
    -   `/a-relatively-secure-lemp-server-stack-setup-in-ubuntu-18-04-lts-php-my-admin`
    -   `/switchable-ssh-profiles-for-git-and-github-signing-commits-with-appropriate-keys`
-   [x] **Same heading links.** All 41 match. `specificationstarget` is pinned
        in the LEMP post.
-   [ ] **Contact form.** The template has none. Build the form page and
        `/thanks` page. Do not copy the Netlify form handling. Connect the
        backend chosen above. The page must stay usable if that service is
        down.
-   [x] **Table of contents** for the posts. All 37 links match the current
        site in order, text and nesting.
-   [x] **Code blocks.** All 50 match the current site line by line.
-   [x] **Text.** Post and About text matches the current site word for word.

### Remove

-   [x] Demo posts and their tags
-   [x] Docs, Built with, Get started, Sustainability and Style guide pages
-   [x] Demo text on the blog page
-   [x] Easter egg, style guide styles and the Built with data
-   [x] Replace or remove the sample About, Imprint, Privacy and Accessibility
        pages. Do not publish their sample text.
-   [x] Sample contact details in `beta/src/_data/personal.yaml`
-   [ ] The contact text no longer mentions a form. Restore the original
        wording when the form exists.
-   [ ] Replace the default share image. Pages other than posts still use the
        template's own picture.
-   [ ] Post share images are made once, by hand, and saved in
        `beta/src/assets/og-images/`. Remake them when a title changes. They
        use a fallback font, and the long SSH title is a tight fit.

## Requirements from the audit not yet covered

Checked against M01 to M26 in the [full requirements](migration-audit.md) on
2027-01-01.

-   [ ] **Old service worker (M23, must).** The current site installs one.
        Returning visitors could keep seeing the old site after launch. Plan
        and test its removal on the main domain.
-   [ ] **Old sitemap address.** Keep or redirect
        `/sitemap/sitemap-index.xml`. The new one is `/sitemap.xml`.
-   [ ] **Structured data author (M15).** The Typography post names Anup Dhakal
        as author. It was written by Matej Latin. The credit in the text is
        kept.
-   [ ] **Sitemap contents (M17).** It lists tag pages. Decide if they belong.
-   [ ] **Twitter card tags (M14, must).** Missing.
-   [ ] **Captions and full-size image links (M08).** The audit says keep.
-   [ ] **Title search (M13).** The audit says keep. This plan says skip for
        now. Decide.
-   [ ] **Fonts (M11).** The audit says keep Signika and Faustina at first. The
        stock-first decision overrides that until the design phase.
-   [ ] **Human check for the contact form (M21).** The audit suggests
        Cloudflare Turnstile.
-   [ ] **Analytics (M26).** The live site has Google Analytics and a
        Cloudflare beacon. Choose what to keep.
-   [ ] **Speed gates.** The proposed limits still need agreement.

## Optional: decide later

The full list of gaps and extras is in the
[feature comparison](feature-comparison.md). It replaces the short table below
as the list to go through, one item at a time.

| Feature                          | Current site | Suggestion                         |
| -------------------------------- | ------------ | ---------------------------------- |
| Search                           | Yes          | Skip for now. There are 3 posts.   |
| Description under the post title | Yes          | Stock design leaves it out         |
| Previous/next post links         | Yes          | Easy to add                        |
| Browser editor at `/admin`       | Yes          | Only if still used                 |
| Google Analytics                 | Yes          | Only if still looked at            |
| Image captions, click to enlarge | Yes          | Keep, mainly for the screenshots   |

## Phase 2: design

Start only after phase 1 is finished.

-   [ ] Live with the stock look, then list what to change.
-   [ ] Decide on the plainer theme buttons and system font from the
        [click fix](optimized-comparison.md#interaction-fix-for-excellent).

## Phase 3: performance

-   [ ] Correct image sizes and add smaller versions.
-   [ ] Load only the fonts the pages use.
-   [ ] Apply the theme click fix, if the look was approved.
-   [ ] Repeat the speed tests against the current site.

## Already in the template

Tags, blog pages, RSS, sitemap, social share images, code colouring, responsive
images, light and dark modes, 404 page.
