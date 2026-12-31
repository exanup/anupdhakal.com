// Benchmark-only postbuild for the pinned comparison fixtures. Run in their parent.
const fs = require('node:fs'),
    path = require('node:path')
const { load } = require(path.resolve('excellent/node_modules/cheerio'))
const sharp = require(path.resolve('cactus/node_modules/sharp'))
const root = 'optimized'
fs.mkdirSync(root, { recursive: true })
for (const name of ['gatsby', 'browser'])
    if (!fs.existsSync(root + '/' + name))
        fs.symlinkSync(path.resolve(name), root + '/' + name)
const photos = fs
    .globSync('gatsby/src/content/posts/*/*')
    .filter((p) => /\.(jpg|png)$/.test(p))
const find = (s) => photos.find((p) => p.includes(s))
const covers = [find('typography-by'), find('phpstorm'), find('flash-drive')]
const pages = {
    home: [
        'gatsby/static/assets/anupdhakal-sideway.jpg',
        ...covers.slice().reverse(),
    ],
    testabout: ['gatsby/src/content/pages/about/anupdhakal.jpg'],
    test2017: [covers[0], find('42-line'), find('type-through')],
    test2018: [covers[1]],
    test2021: [covers[2], find('verified-signature'), find('ssh-link')],
}
const scripts = `<details id="lookup"><summary>Search articles</summary><label>Title <input type="search"></label><ul></ul></details>
<script>
(()=>{const box=document.querySelector('#lookup'),q=box.querySelector('input'),list=box.querySelector('ul');let titles;
function draw(){list.replaceChildren();for(const [title,url] of titles.filter(([t])=>t.toLowerCase().includes(q.value.toLowerCase()))){const a=document.createElement('a');a.href=url;a.textContent=title;const li=document.createElement('li');li.append(a);list.append(li)}}
box.addEventListener('toggle',async()=>{if(box.open){titles??=await(await fetch('/titles.json')).json();draw();q.focus()}});q.oninput=()=>titles&&draw()})()
</script>`
async function image(src, kind, out) {
    const meta = await sharp(src).metadata(),
        png = meta.format === 'png'
    const limit = { hero: 585, card: 345, cover: 748, body: 768 }[kind]
    const ratio = {
        hero: 585 / 439,
        card: 345 / 260,
        cover: 748 / 420,
        body: meta.width / meta.height,
    }[kind]
    const cap = Math.min(meta.width, limit * 2)
    const widths = [
        ...new Set(
            [320, 360, limit, 690, 720, 960, cap].filter((w) => w <= cap),
        ),
    ].sort((a, b) => a - b)
    const types = png ? ['webp', 'png'] : ['avif', 'webp', 'jpeg']
    const urls = {}
    for (const type of types) {
        urls[type] = []
        for (const w of widths) {
            const h = Math.round(w / ratio)
            const name = path.basename(src) + '-' + kind + '-' + w + '.' + type
            const dest = out + '/bench/' + name
            if (!fs.existsSync(dest)) {
                const op = sharp(src).resize(w, h, { fit: 'cover' })
                await op
                    .toFormat(
                        type,
                        type === 'avif'
                            ? { quality: 50, effort: 3 }
                            : png
                            ? { lossless: true }
                            : { quality: 80 },
                    )
                    .toFile(dest)
            }
            urls[type].push('/bench/' + name + ' ' + w + 'w')
        }
    }
    return { limit, ratio, urls, types }
}
async function build(site) {
    const out = root + '/' + site + '/dist'
    fs.mkdirSync(out, { recursive: true })
    fs.cpSync(site + '/dist', out, { recursive: true })
    fs.mkdirSync(out + '/bench', { recursive: true })
    const prefix = site === 'excellent' ? '/blog/' : '/posts/'
    const titles = []
    for (const [key, images] of Object.entries(pages)) {
        const home = key === 'home',
            route = home ? '/' : prefix + key + '/'
        const file = out + route + 'index.html'
        const $ = load(fs.readFileSync(file, 'utf8'))
        $(
            'script[type=speculationrules],script[src*=easteregg],custom-easteregg,link[as=font],script[src*="/Search."],pagefind-config,pagefind-modal-trigger,pagefind-modal',
        ).remove()
        $('img.u-author').replaceWith(
            '<span class="u-author h-card">Anup Dhakal</span>',
        )
        if (site === 'excellent')
            $('style').each((_, el) =>
                $(el).html(
                    $(el)
                        .html()
                        .replace(/@font-face\s*\{[^}]*\}/g, ''),
                ),
            )
        $('head').append(
            '<style>:root{--font-base:system-ui!important;--font-display:system-ui!important;--font-body:system-ui!important}body,h1,h2,h3,h4,h5,h6,button,input,summary{font-family:system-ui,sans-serif!important}#lookup{position:relative;z-index:10}#lookup summary{cursor:pointer}#lookup input{border:1px solid currentColor}main img{max-width:100%;height:auto}#bench-toc{margin:1rem 0}</style>',
        )
        $('main').before(scripts)
        $('a[href="/about/"],a[href="/about"]').attr(
            'href',
            prefix + 'testabout/',
        )
        const imgs = $('main img').toArray()
        if (imgs.length !== images.length)
            throw Error(file + ' image count ' + imgs.length)
        for (const [i, src] of images.entries()) {
            const kind = home
                ? i
                    ? 'card'
                    : 'hero'
                : i || key === 'testabout'
                ? 'body'
                : 'cover'
            const { limit, ratio, urls, types } = await image(src, kind, out)
            const el = $(imgs[i]),
                picture = el.parent().is('picture')
                    ? el.parent()
                    : el.wrap('<picture></picture>').parent()
            picture.find('source').remove()
            const sizes =
                '(min-width: ' +
                (limit + 32) +
                'px) ' +
                limit +
                'px, calc(100vw - 32px)'
            const fallback = urls[types.at(-1)]
            el.attr({
                width: limit,
                height: Math.round(limit / ratio),
                loading: kind === 'card' || kind === 'body' ? 'lazy' : 'eager',
                decoding: 'async',
                src: fallback[0].split(' ')[0],
                srcset: fallback.join(', '),
                sizes,
                style:
                    'width:100%;max-width:' +
                    limit +
                    'px;height:auto;display:block',
            })
            if (i === 0 && kind !== 'body') el.attr('fetchpriority', 'high')
            for (const type of types.slice(0, -1))
                el.before(
                    '<source type="image/' +
                        type +
                        '" sizes="' +
                        sizes +
                        '" srcset="' +
                        urls[type].join(', ') +
                        '">',
                )
            if (kind === 'body') {
                const url = '/bench/' + path.basename(src)
                fs.copyFileSync(src, out + url)
                picture.wrap('<a href="' + url + '"></a>')
            }
        }
        if (key.startsWith('test2')) {
            titles.push([$('h1').first().text(), route])
            const old =
                key === 'test2018' ? 'specifications/target' : 'conclusion-1'
            const id =
                key === 'test2018' ? 'specificationstarget' : 'conclusion'
            $('main [id="' + old + '"]').attr('id', id)
            $('main a[href="#' + old + '"]').attr('href', '#' + id)
            if (site === 'excellent') {
                const toc = $(
                    '<details id="bench-toc" open><summary>Table of Contents</summary><nav><ol></ol></nav></details>',
                )
                $('main :is(h2,h3,h4,h5,h6)[id]').each((_, h) =>
                    toc.find('ol').append(
                        $('<li>').append(
                            $('<a>')
                                .attr('href', '#' + h.attribs.id)
                                .text($(h).text()),
                        ),
                    ),
                )
                $('main .meta').first().after(toc)
            }
        }
        fs.writeFileSync(file, $.html())
    }
    fs.writeFileSync(out + '/titles.json', JSON.stringify(titles))
    fs.mkdirSync(out + '/contact', { recursive: true })
    fs.writeFileSync(
        out + '/contact/index.html',
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>Contact Anup Dhakal</title><main><h1>Get in touch</h1><a href="https://twitter.com/nup66">Send Anup a direct message</a> <a href="/">Home</a></main></html>',
    )
}
build('excellent')
    .then(() => build('cactus'))
    .catch((e) => {
        console.error(e)
        process.exitCode = 1
    })
