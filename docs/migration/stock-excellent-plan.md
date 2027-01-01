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

Stock template links start from the top of the site, like `/about/`. From
reading the source, they work on both addresses without changes. They would
break at `anupdhakal.com/beta`. A real build has not confirmed this yet.

-   [ ] Write links between pages without a domain or `/beta`.
-   [ ] Build the site and check every link.
-   [ ] Copy the contents of `beta/` to another folder, build there and check
        again.
-   [ ] Test addresses with and without the ending slash on the chosen host.
        Live addresses have none, like `/about`. The template builds `/about/`.
-   [ ] Set up `beta.anupdhakal.com`. It did not exist at the October audit.
        This needs the host decision below.
-   [ ] At launch, change the site address setting and allow search engines.

## Decisions needed before going online

Neither blocks moving the content. The
[migration ticket](migration-audit-ticket.md) rules out depending on Netlify
and prefers Cloudflare where a provider must be chosen.

-   [ ] **Host.** GitHub Pages and Cloudflare are the candidates.
-   [ ] **Contact form backend.** Today Netlify handles the form. The ticket
        requires a separate service that checks the sender is human before it
        accepts a message. Service and delivery destination are not chosen.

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
        changed file and may fail on, or reformat, the template's files.
-   [ ] Keep its license notices.
-   [ ] Set site name, author, links and site address.
-   [ ] Block search engines on the beta site. The template allows them by
        default.

### Move the content

Copy the text as it is. Edit posts later, one at a time.

-   [ ] Home
-   [ ] About
-   [ ] Contact text
-   [ ] Humane Typography post. Keep the credit to Matej Latin.
-   [ ] LEMP post
-   [ ] SSH post
-   [ ] Images used by those pages

### Needed before launch

-   [ ] **Same web addresses.** The template puts posts under `/blog/`. Keep:
    -   `/`
    -   `/about`
    -   `/contact`
    -   `/blog`
    -   `/humane-typography-in-the-digital-age`
    -   `/a-relatively-secure-lemp-server-stack-setup-in-ubuntu-18-04-lts-php-my-admin`
    -   `/switchable-ssh-profiles-for-git-and-github-signing-commits-with-appropriate-keys`
-   [ ] **Same heading links.** One of 41 changed in our test:
        `specificationstarget` became `specifications/target`.
-   [ ] **Contact form.** The template has none. Build the form page and
        `/thanks` page. Do not copy the Netlify form handling. Connect the
        backend chosen above. The page must stay usable if that service is
        down.
-   [ ] **Table of contents** for the long posts.
-   [ ] **Code blocks.** Check every one in the LEMP and SSH posts. The template
        turns off code made by indenting alone.

### Remove

-   [ ] Demo posts and their tags
-   [ ] Docs, Built with, Get started, Sustainability and Style guide pages
-   [ ] Demo text on the blog page
-   [ ] Easter egg and unused demo scripts
-   [ ] Replace or remove the sample About, Imprint, Privacy and Accessibility
        pages. Do not publish their sample text.

## Optional: decide later

| Feature                          | Current site | Suggestion                         |
| -------------------------------- | ------------ | ---------------------------------- |
| Search                           | Yes          | Skip for now. There are 3 posts.   |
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
