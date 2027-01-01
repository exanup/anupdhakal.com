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
| Build for the live site | `ALLOW_INDEXING=true npm run build`   |

Without `ALLOW_INDEXING=true`, every page tells search engines to stay away.
Set it only for the live site.

The site address is still unset, so feeds, canonical tags and share tags say
`http://localhost:8080`.

## Write a post

Add `beta/src/posts/<year>/<slug>/index.md`, with its images beside it.

```yaml
---
title: "Post title"
description: "Shown under the title, on cards and in link previews."
date: 2027-01-01T10:00:00.000Z
permalink: /post-slug/index.html
tags: ["Tag one", "Tag two"]
image: "/posts/2027/post-slug/photo.jpg"
alt: ""
---
```

-   `image` is the featured photo. It is also the card photo and the link
    preview picture.
-   `permalink` keeps the post at the top level, like the old site.
-   For a post written by someone else, add an author. It is used in the
    hidden search data, share tags and feeds:

    ```yaml
    author:
        name: "Matej Latin"
        url: "http://matejlatin.co.uk/"
    ```

-   Dates are shown in UTC, as on the old site.
-   A heading gets its link from its text. To pin one, write
    `### Title {% raw %}{#my-id}{% endraw %}`. The `raw` tags are needed,
    or the build reads `{#my-id}` as a comment and drops it.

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

## Changes from the stock template

### Removed

-   Demo posts, docs and sample pages (Built with, Get started, Style guide,
    Sustainability, Accessibility, Legal, Privacy).
-   The easter egg, the style guide styles and the template author's GitHub
    data.
-   The title-card share image generator and the screenshot script.
-   The Atkinson Hyperlegible and Red Hat Display fonts.
-   "View this page on GitHub" links.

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

### Stock bugs fixed

-   `humans.txt` link only worked from the home page.
-   Page descriptions with an apostrophe showed as `&#39;` in search results
    and link previews.
-   Share images for titles of six or more lines.
-   Dates depended on the build machine's time zone.

## How changes were checked

Each change was built and checked with a link checker over all 18 pages, and
most were reviewed before commit. Screenshots and layout measurements used a
browser test tool that has since been deleted. Not done yet: the template's
accessibility tests, a check on a real phone, and the repo's commit hook.

## Not done

See the [plan](stock-excellent-plan.md): contact form, deployment to
Cloudflare Pages, analytics, the site address, and the design.
