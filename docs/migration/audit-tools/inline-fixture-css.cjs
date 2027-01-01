// Optional follow-up. Run in optimized/ after the full comparison.
const fs = require('node:fs')
const root = 'cactus/dist'
const files = [
    'index.html',
    ...['testabout', 'test2017', 'test2018', 'test2021'].map(
        (name) => 'posts/' + name + '/index.html',
    ),
]
const changes = []
for (const file of files) {
    const input = fs.readFileSync(root + '/' + file, 'utf8')
    const output = input.replace(
        /<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)">/g,
        (_, url) => {
            const css = fs.readFileSync(root + url, 'utf8')
            if (/url\(\s*["']?\.\.?\//.test(css) || /<\/style/i.test(css))
                throw Error(url)
            changes.push([file, url])
            return '<style>' + css + '</style>'
        },
    )
    if (output === input) throw Error(file)
    if (!process.env.CHECK_ONLY) fs.writeFileSync(root + '/' + file, output)
}
console.log(changes)
