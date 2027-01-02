# New site guide

How the new site in `beta/` works, and everything that differs from stock
Eleventy Excellent 4.10.0. Written 2027-01-01.

## Run it

From `beta/`:

| Task                    | Command                               |
| ----------------------- | ------------------------------------- |
| Install packages        | `npm install`                         |
| Local site with reload  | `npm start`, then open `localhost:8080` |
| Build into `beta/dist`  | `npm run build`                       |
| Build for the live site | `URL=https://anupdhakal.com ALLOW_INDEXING=true npm run build` |
| Accessibility tests     | `npm run test:a11y`                   |

Two settings come from the build environment:

-   `URL` is the site's address. Unset, it is `http://localhost:8080`.
    Cloudflare Pages does not set it, so set it there.
-   `ALLOW_INDEXING=true` opens the site to search engines. Without it every
    page says `noindex`, and so does the `X-Robots-Tag` header.

The build stops if `ALLOW_INDEXING=true` is set without a real `URL`, or if
`ALLOW_INDEXING` is anything but `true` or `false`. It cannot tell when
`ALLOW_INDEXING` was forgotten on the live site, so check that after the
first deploy.

## Write a post

Add `beta/src/posts/<year>/<slug>/index.md`, with its images beside it.

```yaml
---
title: "Post title"
description: "Shown under the title, on cards and in link previews."
date: 2027-01-01T10:00:00.000Z
tags: ["Tag one", "Tag two"]
image: "/posts/2027/post-slug/photo.jpg"
alt: ""
---
```

-   `image` is the featured photo. It is also the card photo and the link
    preview picture.
-   The address comes from the folder name: `posts/2027/my-post/` becomes
    `/my-post/`. Editing the title never moves a post. A `permalink` line
    overrides it.
-   `date` is required. The build stops without it.
-   `draft: true` keeps a post, and its photos, out of the build. Drafts
    show while `npm start` runs.
-   Tags that differ only by capitals, like `Github` and `GitHub`, share one
    tag page. The first spelling found is shown.
-   For a post written by someone else, add an author. It is used in the
    hidden search data, share tags and feeds:

    ```yaml
    author:
        name: "Matej Latin"
        url: "http://matejlatin.co.uk/"
    ```

-   Dates are shown in UTC, as on the old site.
-   A heading gets its link from its text. To pin one, write
    `### Title {#my-id}`.
-   Markdown files are plain text. `{{ }}` and `{% %}` in them are not run,
    so code samples stay as written. Template tags only work in `.njk` files.
-   Attributes go in braces at the end of a line and start with `.` or `#`,
    or hold `=`: `{.wide}`, `{#my-id}`, `{loading="eager"}`. Other text in
    braces, like `{username}`, stays text.
-   Code can be fenced or indented by four spaces.
-   Typed smileys like `:)` stay as typed.

## Images in posts

Write `![Caption text](photo.jpg)` on a line of its own. The build then:

-   wraps it in a figure, with the alt text as the caption. A title, as in
    `![alt](photo.jpg "Caption")`, is used as the caption if given.
-   links it to the largest file, opening in a new tab.
-   makes sizes 480, 768, 1024, 1536 and 2048, plus the original width.
-   makes AVIF, WebP and JPEG for photos.
-   keeps PNG as PNG, cut to 256 colours, so screenshots stay sharp. For a
    photo saved as PNG, write
    `![alt](photo.png){eleventy:formats="avif,webp,jpeg"}`.
-   shows a blurred 64px copy while the real image loads. It sits inside the
    page, at about 1 KB per image. Images with see-through parts get none.
-   keeps SVG as SVG, and GIF as GIF with a WebP copy, at their own size.
-   puts a class or id written on the next line, like `{.wide}`, on the
    figure.

When the caption is the alt text, screen readers get it once, from the image.

For a small round photo with no visible caption, as on the About page, write
`{.portrait}` on the line below the image.

An image inside a sentence, a heading or a link stays a plain image, with no
figure, caption or link.

Featured photos are made at 480, 768, 1024, 1280, 1920 and 2560. Card photos
are made at 480, 768 and 1280.

## Where settings live

| What                                   | File                                         |
| -------------------------------------- | -------------------------------------------- |
| Site name, description, title ending, default share photo, indexing switch | `src/_data/meta.js` |
| Menu                                   | `src/_data/navigation.js`                    |
| Email, GitHub and LinkedIn links       | `src/_data/personal.yaml`                    |
| Fonts                                  | `src/assets/css/global/base/fonts.css`, `src/_data/designTokens/fonts.json` |
| Home page                              | `src/pages/index.njk`                        |
| Post layout                            | `src/_layouts/post.njk`                      |
| Markdown and image rules               | `src/_config/plugins/markdown.js`            |

A social link needs an icon with the same name in `src/assets/svg/platform/`.

## Colours

Sage, blush and butter. The owner picked them from screenshots on 2027-01-01.

| Name         | Value     | Used for                                      |
| ------------ | --------- | --------------------------------------------- |
| Sage         | `#4c7a60` | Light theme: links, menu, titles, buttons     |
| Blush        | `#b44f6b` | Light theme: titles, selected page button     |
| Butter       | `#d7b05c` | Light theme: highlights behind dark text only |
| Sage Pale    | `#d3e4d6` | Light theme: header band, with dark text      |
| Sage Light   | `#b9dcc4` | Dark theme: links, titles, header band        |
| Blush Light  | `#f2b9c8` | Dark theme: titles                            |
| Butter Light | `#f0dca5` | Dark theme: titles, highlights                |

-   To change one, edit `src/_data/designTokens/colorsBase.json`, then run
    `npm run colors`. Which colour does what is set in
    `src/assets/css/global/base/variables.css`.
-   Sage and blush are as light as they can be and still pass 4.5:1 as text
    on the light page. Butter does not pass as text there, so light-theme
    titles use sage and blush only.
-   Text on a coloured button is light in the light theme and dark in the
    dark theme (`--color-on-accent`).
-   The logo is a small terminal window with a prompt and an AI spark, in
    sage (`#5f9177`). The owner picked it on 2027-01-01 to say "software
    engineer who works with AI". It is `src/assets/svg/misc/logo.svg`, and
    the app icons are made from it: after changing it, run
    `npm run favicons`.
-   Sage does not pass as text on grey card backgrounds, so hover text there
    uses the normal text colour. Coloured buttons get darker on hover.

## Text sizes

All text grows with the screen width. Two changes from the template, both
asked for by the owner on 2027-01-01:

-   On wide screens the limit is lower: body text tops out at 22px, not 28px.
    Phone sizes are the template's. The scale is in
    `src/_data/designTokens/textSizes.json`.
-   Headings are one step smaller on that scale: titles use step 5, section
    headings step 3, sub-headings step 1
    (`src/assets/css/global/base/global-styles.css`). On a wide screen that
    is 55px, 38px and 26px.

## Deployment

Host: Cloudflare Workers, serving the built `dist` folder as static files.
The GitHub repository is connected, so every push to the production branch
deploys. The domain's DNS is on Cloudflare.

Why Workers and not Pages: Cloudflare's docs tell new static sites to start
on Workers, and Pages no longer gets new features. Pages is not deprecated.
Checked against the docs, and by serving the real build with Cloudflare's
local runtime, on 2027-01-01.

In the repository, `beta/wrangler.jsonc` holds: the folder to serve, the 404
page rule, the site's address (`routes`), and two switches that turn off the
default `workers.dev` address and preview links.

In the Cloudflare dashboard (Workers & Pages, import the repository):

| Setting            | Value                                      |
| ------------------ | ------------------------------------------ |
| Root directory     | `beta`                                     |
| Build command      | `npm ci && npm run build`                  |
| Deploy command     | `npx wrangler deploy`                      |
| Production branch  | `worktree-migration-benchmark` (test site) |
| Preview builds     | Off                                        |
| `URL`              | `https://beta.anupdhakal.com`              |
| `PUPPETEER_SKIP_DOWNLOAD` | `true` (the build needs no Chrome)  |
| `NODE_VERSION`     | `24`                                       |
| `SKIP_DEPENDENCY_INSTALL` | `true`                              |

-   Set the variables as build variables.
-   `packageManager` in `beta/package.json` pins the npm version, so
    Cloudflare installs with the same npm as the lock file was written with.
-   Leave `ALLOW_INDEXING` unset on the test site. At launch: set it to
    `true`, set `URL` to `https://anupdhakal.com`, change `routes` to the
    live addresses, and change the production branch to `main`.

### Undo after launch

The site moved to `anupdhakal.com` on 2027-01-03. Still to change, each
one only when its condition is met (not before, or the build fails):

-   [ ] Production branch: `worktree-migration-benchmark` back to `main`.
-   [x] `URL`: to `https://anupdhakal.com`.
-   [x] `ALLOW_INDEXING`: add it, set to `true`.
-   [ ] `routes` in `beta/wrangler.jsonc`: to `anupdhakal.com` and
        `www.anupdhakal.com`. Remove the `beta.anupdhakal.com` address and its
        DNS record, or keep it as a test address that stays blocked from
        search.
-   [ ] `NODE_VERSION` = `24`: added because Cloudflare read the old Gatsby
        site's `.node-version` (16.17.0) at the top of the repository.
        Remove the variable once that old file is gone or says 24.
-   [ ] `SKIP_DEPENDENCY_INSTALL` and the `npm ci &&` in the build command:
        added because Cloudflare saw the old site's `yarn.lock` at the top
        of the repository and tried yarn. Remove both once that file is
        gone.
-   [ ] Path (`beta`): change it if the site folder is renamed or moved to
        the top of the repository.
-   [ ] Worker name `anupdhakal-com`: fine to keep.

### Rollback to the old site

Before launch (2027-01-03) the main domain pointed at Netlify with these
DNS records, all named `anupdhakal.com` and all Proxied:

| Type | Content |
| --- | --- |
| A | `18.208.88.157` |
| A | `98.84.224.111` |
| AAAA | `2600:1f18:16e:df01::259` |
| AAAA | `2600:1f18:16e:df01::258` |

To bring the old site back: remove the `anupdhakal.com` custom domain from
the Worker, then add these four records again. This works only while the
old site still exists on Netlify.

### After-launch follow-ups

-   [ ] `www.anupdhakal.com` still redirects through Netlify. Replace it
        with a Cloudflare redirect rule, then the Netlify site can go.
-   [ ] Merge this branch into `main` and delete the old Gatsby code.
-   [ ] Leftover DNS records: four `NS` records pointing at `nsone.net`
        and two `test` records. Owner to decide.
-   [ ] Cloudflare adds its own AI-bot rules at the top of `robots.txt`
        (a zone setting). They block AI training bots everywhere, which is
        stricter than the site's own rule (home and About allowed).
-   [ ] Accessibility, link and performance checks on the live site.

### Deep cleanup of the old site and the test site

Do these only once the new site has run well for a while, because the
first group removes the way back to the old site.

Old site (Netlify):

-   [ ] Move the `www` redirect to Cloudflare first (see follow-ups).
-   [ ] Then delete the `www` A and AAAA records that point at Netlify.
-   [ ] Delete the site in Netlify, and its custom domain and form
        settings there.
-   [ ] Remove Netlify's GitHub access: the Netlify app under GitHub
        Settings, Applications, plus any Netlify deploy key or webhook on
        the repository.
-   [ ] Delete the four `NS` records pointing at `nsone.net` (Netlify's
        old DNS).
-   [ ] Delete the old Gatsby code, `.node-version`, `yarn.lock` and
        `netlify.toml` from the repository. Then remove the build
        variables listed under "Undo after launch".
-   [ ] Old accounts the Gatsby site used: Google Analytics property,
        and any Netlify environment variables or API tokens.

Test site (beta):

-   [ ] Check `beta.anupdhakal.com` is gone from the Worker's Domains &
        Routes and from DNS. Remove it by hand if it is still there.
-   [ ] Decide what the two `test.anupdhakal.com` records are for, and
        delete them if unused.
-   [ ] Rename the `beta/` folder or move it to the top of the
        repository, and update Path in the build settings.
-   [ ] Delete the `worktree-migration-benchmark` branch after it is
        merged into `main`, and point the Cloudflare build at `main`.

### Notes

-   `/about` redirects to `/about/` with a temporary code (307).
-   Do not switch on Workers Cache: it makes static requests billable.
-   Known rough edges in late 2026: a deploy can report success while old
    files are still served, so check a changed page after deploying.

## Contact form

The form on `/contact/` posts to `/api/contact`. A small script,
`beta/worker/index.js`, handles it on the same Cloudflare Worker as the site:

1.  A hidden trap field catches simple bots.
2.  Cloudflare Turnstile confirms the sender is human. Without a valid
    check the message is refused.
3.  The message is emailed to the owner through Cloudflare Email Sending.
    Replying in the mail app answers the visitor.
4.  The visitor lands on `/thanks/`.

Only addresses under `/api/` run the script (`run_worker_first` in
`wrangler.jsonc`). Every other address is still a free static file.

Settings:

-   Turnstile site key (public): `turnstileLiveKey` in `src/_data/meta.js`.
    While it is empty, the live site hides the form and shows the email link.
-   Turnstile secret: a Secret named `TURNSTILE_SECRET_KEY` on the Worker
    (Settings, Variables and Secrets). Not a build variable.
-   Destination and sender addresses: top of `worker/index.js` and the
    `send_email` block in `wrangler.jsonc`. The destination must be a
    verified address in Cloudflare, and the sender's domain must be set up
    for Email Sending.
-   `compatibility_date` in `wrangler.jsonc` must not be newer than the
    installed tool supports, or local runs fail.

To try it locally: put
`TURNSTILE_SECRET_KEY="1x0000000000000000000000000000000AA"` (Cloudflare's
always-pass test secret) in `beta/.dev.vars`, build, then run
`npx wrangler dev`. Nothing is really sent; the email is printed in the
terminal.

Good to know: Email Sending is in beta. Cloudflare keeps message content for
about 7 days in its activity log. Do not mark these emails as spam in Gmail,
or Cloudflare may stop delivering them.

## Analytics

Cloudflare Web Analytics counts visits without cookies. It runs in
"automatic setup": Cloudflare adds its script to every page as it serves
it, for `anupdhakal.com` and all subdomains. Nothing in this repo loads
it, so do not add the script by hand, or visits are counted twice.
See the numbers in the Cloudflare dashboard under Web Analytics.

## Changes from the stock template

### Removed

-   Demo posts, docs and sample pages (Built with, Get started, Style guide,
    Sustainability, Accessibility, Legal, Privacy).
-   The easter egg, the style guide styles and the template author's GitHub
    data.
-   The title-card share image generator and the screenshot script.
-   The Atkinson Hyperlegible and Red Hat Display fonts.
-   "View this page on GitHub" links.
-   Demo images, the template's funding file, the Netlify and Vercel config
    files, and five unused packages.
-   Emoji shortcuts in Markdown.
-   The `<base>` tag, so in-page links work at any address.
-   The template version in the footer, and the footer's "Made with … by
    Lene Saile" line. The template is still credited in `humans.txt` and
    the licence file.

### Markdown

-   Line endings no longer become visible line breaks.
-   Images become figures, as described above.
-   A table of contents is added before the first heading of each post
    (`src/_config/filters/toc.js`).

### Images

-   New sizes, formats and `sizes` values, matched to the measured layout.
-   Small images keep their original width. Stock shrank an 800px image to
    650px.
-   Blurred placeholders (`src/_config/plugins/image-placeholders.js`).
-   Full-size links (`src/_config/plugins/full-size-image-links.js`).
-   Generated file names carry an id, so same-named photos cannot collide.

### Posts

-   Description under the title.
-   Previous and next post links.
-   Per-post author.
-   Post text in Faustina.

### Home, blog and footer

-   Home shows the tagline, photo, intro, a "Know more" button and social
    icons.
-   Post cards show the featured photo.
-   Footer links: feed, email, GitHub, LinkedIn.

### Site-wide

-   Signika and Faustina, self-hosted. Signika comes in 300 and 600 only, so
    regular text is 300 and bold is 600.
-   Page titles end in "- Anup Dhakal", except home.
-   Link previews use the post's photo, or the home photo, cropped to
    1200x630 (`src/_data/eleventyComputed.js`).
-   The X large-picture card tag.
-   Search engines blocked unless `ALLOW_INDEXING=true`.
-   Dates in UTC.
-   `/sw.js` removes the old Gatsby site's service worker. Keep it for a good
    while after launch.
-   Dark mode text is drawn at its true weight on macOS.

### From the code review

The [issue list](code-review-issues.md) has all 57. The larger changes:

-   `_headers` and `_redirects` files for Cloudflare Pages
    (`src/common/headers.njk`, `src/common/_redirects.njk`). The old sitemap
    address redirects to the new one.
-   `robots.txt` no longer blocks Applebot, Bravebot, PetalBot or Facebook's
    link preview fetcher.
-   AI bots (owner's choice, 2027-01-01): training scrapers may read the home
    page and About only. Assistants and AI search bots may read everything.
    The lists are in `src/common/robots.njk`, the switches in `meta.js`.
-   The sitemap lists every tag page. Pages without a written date carry no
    date there.
-   Hidden search data, the JSON feed and the manifest are written with a
    `json` filter, so quotes in a title cannot break them.
-   The 404 page stays out of search engines (`noindex: true` works on any
    page).
-   Post defaults moved to `src/posts/posts.11tydata.js`.
-   Tag pages use the same cards as the blog, newest first.
-   Code colours meet the 4.5:1 contrast minimum in both themes.
-   `humans.txt` names the site's author and credits the template.
-   Font licences sit beside the font files.

### Stock bugs fixed

-   `humans.txt` link only worked from the home page.
-   Page descriptions with an apostrophe showed as `&#39;` in search results
    and link previews.
-   Share images for titles of six or more lines.
-   Dates depended on the build machine's time zone.

## How changes were checked

Each change was built and checked with a link checker over all 18 pages, and
most were reviewed before commit. Screenshots and layout measurements used a
browser test tool that has since been deleted. The template's accessibility
tests pass on nine pages (2027-01-01, one colour theme only). Not done
yet: a check on a real phone, and the repo's commit hook.

## Not done

See the [plan](stock-excellent-plan.md): contact form, deployment to
Cloudflare Pages, analytics, the site address, and the design.
