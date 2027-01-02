// The site's address, with no ending slash. Set URL on the host: Cloudflare Pages does not set it.
export const url = (process.env.URL || 'http://localhost:8080').trim().replace(/\/+$/, '');
// Extract domain from `url`
export const domain = new URL(url).hostname;
export const siteName = "Anup Dhakal";
export const siteDescription =
  "Personal blog by Anup Dhakal - Kathmandu-based team lead and software engineer with almost a decade of experience, who loves working remotely! Currently at Optible. Previously at Penji, Leapfrog, Microsoft, and Technorio.";
export const siteType = 'Person'; // schema
export const locale = 'en_US'; // used for og:locale
export const lang = 'en';
export const skipContent = 'Skip to content';
// for the site content author, used in <head> meta and post h-card microformat
export const author = {
  name: 'Anup Dhakal', // i.e. Lene Saile - page / blog author's name. Must be set.
  avatar: '/icon-512x512.png', // path to the author's avatar. In this case just using a favicon.
  fediverse: '', // used for highlighting journalism on the fediverse. Can be Mastodon, Flipboard, Threads, WordPress (with the ActivityPub plugin installed), PeerTube, Pixelfed, etc. https://blog.joinmastodon.org/2024/07/highlighting-journalism-on-mastodon/
  me: [
    // loop over verified rel=me profiles in the HTML <head>
  ]
};
// the template this site is built on, credited in the footer and in humans.txt
export const template = {
  name: 'Eleventy Excellent',
  url: 'https://github.com/madrilene/eleventy-excellent',
  author: 'Lene Saile',
  authorUrl: 'https://www.lenesaile.com'
};
export const pathToSvgLogo = 'src/assets/svg/misc/logo.svg'; // used for favicon generation
export const themeColor = '#4c7a60'; // used in manifest, for example primary color value
export const themeLight = '#f8f8f8'; // used for meta tag theme-color, if light colors are prefered. best use value set for light bg
export const themeDark = '#2e2e2e'; // used for meta tag theme-color, if dark colors are prefered. best use value set for dark bg
export const shareImageDefault = '/assets/images/anupdhakal-sideway.jpg'; // link preview picture for pages without their own photo
export const shareImageDefaultAlt = 'Anup Dhakal';
export const titleSuffix = ' - Anup Dhakal'; // added to the browser tab title of every page but home
export const blog = {
  // RSS feed
  name: 'Anup Dhakal',
  description: "Personal blog by Anup Dhakal - Kathmandu-based team lead and software engineer with almost a decade of experience, who loves working remotely! Currently at Optible. Previously at Penji, Leapfrog, Microsoft, and Technorio.",
  // feed links are looped over in the head. You may add more to the array.
  feedLinks: [
    {
      title: 'Atom Feed',
      url: '/feed.xml',
      type: 'application/atom+xml'
    },
    {
      title: 'JSON Feed',
      url: '/feed.json',
      type: 'application/json'
    }
  ],
  // Tags
  tagSingle: 'Tag',
  tagPlural: 'Tags',
  tagMore: 'More tags:',
  // pagination
  paginationLabel: 'Blog',
  paginationPage: 'Page',
  paginationPrevious: 'Previous',
  paginationNext: 'Next',
  paginationNumbers: true
};
export const details = {
  aria: 'section controls',
  expand: 'expand all',
  collapse: 'collapse all'
};
export const dialog = {
  close: 'Close',
  next: 'Next',
  previous: 'Previous'
};
export const navigation = {
  navLabel: 'Menu',
  ariaTop: 'Main',
  ariaBottom: 'Complementary',
  ariaPlatforms: 'Platforms',
  drawerNav: false,
  subMenu: false
};
export const themeSwitch = {
  title: 'Theme',
  light: 'light',
  dark: 'dark'
};
export const greenweb = {
  // https://carbontxt.org/
  disclosures: [],
  services: [{domain: 'cloudflare.com', serviceType: 'cdn'}]
};
// Search engines are blocked unless the build sets ALLOW_INDEXING=true (production only).
const indexingFlag = (process.env.ALLOW_INDEXING || '').trim().toLowerCase();
if (!['', 'true', 'false'].includes(indexingFlag)) {
  throw new Error(`ALLOW_INDEXING must be "true" or "false", got "${process.env.ALLOW_INDEXING}"`);
}
export const allowIndexing = indexingFlag === 'true';
// A site open to search engines must not carry the local address in its tags, sitemap and feeds.
if (allowIndexing && /^https?:\/\/(localhost|127\.0\.0\.1)(:|$)/.test(url)) {
  throw new Error('ALLOW_INDEXING=true needs URL set to the live address, such as https://anupdhakal.com');
}
export const robots = {
  // AI bot user agents live in `src/common/robots.njk` (sourced from
  // https://github.com/ai-robots-txt/ai.robots.txt).
  // Training / AI-search scrapers
  allowAiCrawlers: false,
  // Pages the training scrapers may still read: the home page ("/$" means exactly "/") and About.
  aiOpenPaths: ['/$', '/about/'],
  // On-demand assistants and browsing agents. They fetch a page when a person asks, and link back.
  allowAiAgents: true,
  // emit /llms.txt at build time.
  generateLlmsTxt: false
};
// The contact form. The site key is public; the matching secret lives in Cloudflare as TURNSTILE_SECRET_KEY.
// Local and test builds use Cloudflare's test key, which always passes.
// A live build with no key hides the form and shows the email link only.
const turnstileLiveKey = '0x4AAAAAAHMy2FYM-015HWQ5';
const turnstileTestKey = '1x00000000000000000000AA';
export const contactForm = {
  action: '/api/contact',
  turnstileSiteKey:
    process.env.ELEVENTY_ENV === 'production'
      ? (process.env.TURNSTILE_SITE_KEY || turnstileLiveKey).trim()
      : (process.env.TURNSTILE_SITE_KEY || turnstileTestKey).trim()
};
// Cloudflare Web Analytics. The token is public (it is in the page).
// Only live builds load it, so local visits are never counted. Empty means off.
const webAnalyticsToken = '';
export const analytics = {
  cloudflareToken:
    process.env.ELEVENTY_ENV === 'production'
      ? (process.env.CF_WEB_ANALYTICS_TOKEN || webAnalyticsToken).trim()
      : ''
};
export const tests = {
  pa11y: {
    // keep customPaths empty if you want to test all pages
    customPaths: ['/', '/about/', '/blog/', '/contact/'],
    globalIgnore: []
  }
};
export const viewRepo = {
  // this is for the view/edit on github link. The value in the package.json will be pulled in.
  allow: false,
  infoText: 'View this page on GitHub'
};
