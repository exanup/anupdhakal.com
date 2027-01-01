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

-   [ ] Captions from the alt text on body images (5)
-   [ ] Body images link to the full-size file, opening in a new tab (5)
-   [ ] Placeholder while loading. Gatsby traces an outline for body images
        and uses a grey block for featured photos. Excellent has none, but
        reserves the space.
-   [ ] Check screenshot quality. Gatsby keeps PNG screenshots as PNG plus
        WebP. Excellent's settings may turn them into lossy JPEG. Not checked.
-   [ ] Sizes. Gatsby shows body images at 1024px at most, with files at 256,
        512, 1024, 1536 and the original width. Excellent makes 650, 960 and
        1400.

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
