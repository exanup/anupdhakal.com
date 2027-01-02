# Stock Excellent plan

**Decision (2027-01-01):** move the site to the stock Eleventy Excellent
template first. No design changes and no performance work until that is done.

**Status (2027-01-01):** all content is moved and every feature gap is decided.
Left: the contact form, deployment, and the design. How the site works and
what differs from stock is in the [site guide](site-guide.md).

Background: [full requirements](migration-audit.md). The starter comparison
and speed test notes were removed on 2027-01-01. They are in git history at
commit `745e1fe`.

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

-   [x] **Host.** Cloudflare, decided 2027-01-01. First planned as Pages,
        then changed the same day to Workers with static files, which is
        what Cloudflare recommends for new sites. See the
        [site guide](site-guide.md#deployment).
-   [x] **Contact form backend.** Built 2027-01-01: a script on the same
        Cloudflare Worker, Cloudflare Turnstile for the human check, and
        Cloudflare Email Sending to the owner's Gmail. It goes live once the
        owner finishes the Cloudflare setup. See the
        [site guide](site-guide.md#contact-form).

## Phase 1: stock template, real content

The template's colours, layout and buttons are kept. Along the way the owner
chose to restore the old fonts and fix image handling now, not later. See the
[feature comparison](feature-comparison.md).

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
-   [x] Share images. Each post uses its own photo, cropped to 1200x630 at
        build time. Other pages use the home photo. The template's title-card
        generator and its picture are no longer used.

## Requirements from the audit not yet covered

Checked against M01 to M26 in the [full requirements](migration-audit.md) on
2027-01-01.

-   [ ] **Old service worker (M23, must).** A cleanup worker is in place at
        `beta/src/assets/sw.js`, served as `/sw.js`. It clears the old site's
        saved pages, removes itself and reloads open tabs. Still to do: test it
        at launch against a browser that has the old site installed. The owner
        wants no offline support beyond this.
-   [ ] **Old sitemap address.** Keep or redirect
        `/sitemap/sitemap-index.xml`. The new one is `/sitemap.xml`.
-   [x] **Structured data author (M15).** The Typography post now names Matej
        Latin, in structured data, share tags and both feeds.
-   [ ] **Sitemap contents (M17).** It lists tag pages. Decide if they belong.
-   [x] **Twitter card tags (M14, must).** The large-picture card tag is back.
        X reads the title, description and picture from the Open Graph tags.
-   [x] **Captions and full-size image links (M08).** Restored.
-   [x] **Title search (M13).** Decided: skip for now. There are 3 posts.
-   [x] **Fonts (M11).** Signika and Faustina are back, self-hosted.
-   [x] **Human check for the contact form (M21).** Cloudflare Turnstile,
        checked on the server before a message is accepted.
-   [x] **Analytics (M26).** Cloudflare Web Analytics, added automatically
        by Cloudflare on every page (checked on the beta site 2027-01-03).
        Google Analytics is dropped.
-   [ ] **Speed gates.** The proposed limits still need agreement.

## Code review

A full review on 2027-01-01 found 57 issues. All are fixed. See the
[issue list](code-review-issues.md) for each one and for what is left.

## Feature decisions

All gaps were gone through with the owner on 2027-01-01. The decisions and what
was built are in the [feature comparison](feature-comparison.md).

## Phase 2: design

Start only after phase 1 is finished.

-   [x] Direction: keep the stock layout and recolour it. Chosen 2027-01-01.
-   [x] Colours: sage, blush and butter, a pastel set the owner picked from
        screenshots. Built in and checked for contrast. See the
        [site guide](site-guide.md#colours).
-   [x] Template leftovers, chosen by the owner from screenshots on
        2027-01-01: wavy header bands stay, two-colour post titles stay, the
        footer credit line is removed, the About photo is small and round.
-   [x] Logo: a terminal window with a prompt and an AI spark replaces the
        template's star.
-   [x] Fonts: Signika and Faustina restored.
-   [x] Dark mode text looked too heavy on macOS. Fixed.
-   [ ] Decide on the plainer theme buttons and system font from the
        click fix.

## Phase 3: performance

-   [x] Correct image sizes and add smaller versions.
-   [x] Preload only the two Signika files. Faustina loads on posts only.
-   [ ] Apply the theme click fix, if the look is approved. In tests it cut
        click-to-paint on the theme buttons from 56 ms to about 20 ms, level
        with Astro Cactus, at no clear cost to load time. It is three changes:
        use the system font for display text, replace the layered theme
        buttons with plain ones, and drop the `is-land` wrapper and script
        around the theme control.
-   [ ] Repeat the speed tests against the current site.

## Already in the template

Tags, blog pages, RSS, sitemap, code colouring, light and dark modes, 404 page.
