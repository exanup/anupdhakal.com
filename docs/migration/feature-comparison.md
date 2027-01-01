# Current site vs stock Excellent

Read from the Gatsby config, page code, templates and built pages on
2027-01-01, and compared with the Excellent build of the same content. Every gap
was discussed with the owner on 2027-01-01. The decisions are below.

## Same in both

-   Curly quotes, dashes and ellipses
-   50 code blocks in the same 7 languages, with the same colouring
-   Inline code, quotes and lists
-   41 heading links and the 37-link table of contents
-   Post and About text, word for word
-   Dark and light modes
-   Sitemap, `robots.txt`, app manifest and icons. The sitemap address differs.

## Gaps in Excellent

### Images

Decided and done on 2027-01-01.

-   [x] Captions from the title, or else the alt text. The Typography post's
        two italic caption lines became the images' alt text.
-   [x] Body images link to the largest file, opening in a new tab.
-   [x] Screenshots stay PNG, with a limited palette to keep them small.
-   [x] Sizes match the measured slots. Body images and the home photo:
        480, 768, 1024, 1536, 2048 and the original width. Featured photos:
        480, 768, 1024, 1280, 1920, 2560. Photos also get AVIF.
-   [x] Small images keep their original width. The 800px Bible photo was
        being shrunk to 650px.
-   [x] Placeholder while loading: a blurred 64px colour copy inside the page,
        about 0.8 to 1.4 KB per image. Chosen by the owner from
        [samples](https://claude.ai/artifact/3Nnksj3RY2815hDk8nwHbA). Images
        with see-through parts get none.

### Posts

Decided 2027-01-01.

-   [x] Description under the post title, below the date and tags.
-   [x] Previous and next post links at the end of each post.
-   Skipped: line numbers on code blocks. The code is mostly short commands.
-   Skipped: external links in a new tab. Same tab is the accessible default,
    and Excellent marks external links with an icon.

### Home and blog pages

Decided 2027-01-01.

-   [x] Photo on each post card.
-   [x] Social icons on home and in the footer: email, GitHub, LinkedIn.
        Twitter and Telegram dropped. The email address carries a `+blog` tag
        so messages from the site can be told apart.
-   [x] Styled "Know more" button on home.
-   Skipped: custom 404 page text. The stock page is fine.
-   [x] "Got your message" page, now at `/thanks/`.

### Site-wide

Decided 2027-01-01.

-   [x] Signika and Faustina fonts, copied from the old site's build and
        self-hosted. Signika for headings and interface text, Faustina for
        post text. The two Signika files are preloaded.
-   [x] Structured data named the wrong author on the Typography post. It now
        names Matej Latin, from the post's `author` front matter.
-   [x] Twitter card tag, for a large picture when a link is shared on X.
-   [x] Browser tab title ends in "- Anup Dhakal" on every page but home.
-   [x] Share image is the post's photo, cropped to 1200x630. Other pages use
        the home photo.
-   [x] Cleanup worker at `/sw.js`, to remove the old site's service worker.
        To be tested at launch. No offline support beyond this.
-   [ ] Analytics: Cloudflare Web Analytics, set up with the Cloudflare Pages
        deployment. Google Analytics is not carried over.
-   Skipped: search. There are 3 posts.
-   Skipped: `/admin` editor. Posts are edited as Markdown files.
-   [x] Contact form and its "Got your message" page, with a human check.
        See the [site guide](site-guide.md#contact-form).

### Found along the way

-   [x] Dark mode text looked semi-bold on macOS. Now drawn at true weight.
-   [x] Page descriptions with an apostrophe were garbled in search results
        and link previews. A stock template bug.
-   Dates stay in UTC, to match the current site.

## Do not carry over

-   Phone zoom is blocked by a viewport setting.
-   Tags and category are in the post files but never shown.
-   The footer credits Stackrole, the old starter's author.
-   There is no canonical tag, feed or structured data.

## Extras in Excellent

-   Tags on posts, with a page per tag
-   Atom and JSON feeds
-   Canonical address and structured post data
-   AVIF images, with width and height set
-   Skip-to-content link
-   Icon on external links
-   AI crawler blocking in `robots.txt`: training scrapers get home and About only; assistants and AI search get everything
-   Much less JavaScript: 2.5 KiB against 193 KiB transferred on home in our
    tests

## Corrections to the first report

An earlier chat summary was wrong on these points.

-   Dark mode is not an Excellent extra. Both sites have it.
-   The current site does have a service worker.
-   Gatsby already preloads linked pages, so fast navigation is not an extra.
-   Body images are capped at 1024px wide, not the original 3264px.
-   The JavaScript figures were uncompressed file sizes, not transfer sizes.
