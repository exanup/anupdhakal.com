# Current site vs stock Excellent

Read from the Gatsby config, page code, templates and built pages on
2027-01-01, and compared with the Excellent build of the same content. Each gap
is to be discussed one by one. Nothing here is decided yet.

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

-   [ ] Line numbers on code blocks
-   [ ] External links open in a new tab with `nofollow noopener noreferrer`.
        Excellent uses the same tab and `noopener`.
-   [ ] Description under the post title
-   [ ] Previous and next post links

### Home and blog pages

-   [ ] Photo on each post card
-   [ ] Social icons on home: email, GitHub, Twitter, LinkedIn, Telegram.
        Excellent has GitHub only, in the footer.
-   [ ] Styled "Know more" button on home
-   [ ] Custom 404 page text
-   [ ] "Got your message" page at `/thanks`

### Site-wide

-   [ ] Search. The current one matches post titles only.
-   [ ] Twitter card tags
-   [ ] Browser tab title ends in "- Anup Dhakal"
-   [ ] Share image is the page's photo. Excellent makes a title card for
        posts and uses the template's picture elsewhere.
-   [ ] Offline support and the "reload to update" prompt
-   [ ] Google Analytics. The live site also has a Cloudflare analytics beacon,
        added outside the repo.
-   [ ] Structured data names the wrong author on the Typography post.
-   [ ] Signika and Faustina fonts. Excellent uses its own. Design phase.
-   [ ] `/admin` editor
-   [ ] Contact form. See the [plan](stock-excellent-plan.md).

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
-   AI crawler blocking in `robots.txt`
-   Much less JavaScript: 2.5 KiB against 193 KiB transferred on home in our
    tests

## Corrections to the first report

An earlier chat summary was wrong on these points.

-   Dark mode is not an Excellent extra. Both sites have it.
-   The current site does have a service worker.
-   Gatsby already preloads linked pages, so fast navigation is not an extra.
-   Body images are capped at 1024px wide, not the original 3264px.
-   The JavaScript figures were uncompressed file sizes, not transfer sizes.
