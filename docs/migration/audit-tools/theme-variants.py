from pathlib import Path
import shutil,re
src=Path('excellent/dist')
s=(src/'index.html').read_text()
def write(name,html):
 d=Path(name,'dist')
 d.mkdir(parents=True,exist_ok=True)
 for p in src.iterdir():
  q=d/p.name
  if p.name!='index.html' and not q.exists():q.symlink_to(p.resolve())
 (d/'index.html').write_text(html)
def font(h):
 return h.replace('Redhat,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif','system-ui,sans-serif')
def theme(h):
 h=re.sub(r'function o\(\)\{.*?function a\(\)', 'function o(){document.documentElement.dataset.theme=t.value}function a()',h)
 return h.replace('o(),a(),e.addEventListener','e.addEventListener').replace('[data-preload-transitions] *{transition:none!important}','')
def island(h):
 return h.replace('<script type="module" src="/assets/components/is-land.min.js"></script>','').replace('<is-land on:idle="">','').replace('</is-land>','')
write('font',font(s))
write('theme',theme(s))
write('island',island(s))
write('wrap',s.replace('hyphens:auto','hyphens:manual').replace('text-wrap:pretty','text-wrap:wrap'))
write('combined',island(theme(font(s))))
base=theme(font(s))
def style(h,css):return h.replace('</head>','<style>'+css+'</style></head>')
def move(h):
 switch=re.search('<is-land.*?</is-land>',h,re.S)[0]
 return h.replace(switch,'').replace('</header>',switch+'</header>')
write('top',move(base))
write('still',style(base,'*,*::after,*::before{transition:none!important;animation:none!important}'))
write('meta',re.sub('function a\\(\\)\\{.*?\\}o\\(\\);','function a(){}o();',base))
write('palette',re.sub(r'color-mix\(in oklab, var\(([^)]+)\) [^,]+, var\([^)]+\)\)',r'var(\1)',base))
write('lean',style(re.sub('<style>.*?</style>','',base,flags=re.S),'body{font-family:system-ui}html[data-theme=dark] body{color:white;background:#222}'))
write('external',base.replace('url(/assets/images/template/external.svg)','none'))
write('scheme',base.replace('color-scheme:light dark','color-scheme:normal').replace('accent-color:var(--color-primary)','accent-color:auto'))
write('svg',re.sub(r'<svg.*?</svg>','',base,flags=re.S))
write('focus',base.replace('id="dark-theme-toggle"','onmousedown="event.preventDefault()" id="dark-theme-toggle"'))
write('native',re.sub('<button id="(light|dark)-theme-toggle"[^>]*>',r'<button id="\1-theme-toggle">',base))
write('flat',style(base,'html,body{background:var(--color-bg)!important}html{color:var(--color-text)}'))
def strip(h,attr):return re.sub(r'(?<=[{;])'+attr+':[^;}]*;?', '',h)
write('adjust',strip(base,'font-size-adjust'))
write('view',base.replace('@view-transition{navigation:auto}',''))
write('track',base.replace('ch;','em;').replace('ch}','em}'))
write('scroll',base.replace('scroll-behavior:smooth','scroll-behavior:auto'))
write('render',base.replace('text-rendering:optimizeSpeed','text-rendering:auto'))
write('motion',style(base,'body{transition:background-color .12s linear,color .12s linear}'))
def buttons(h):
 h=re.sub('<button id="(light|dark)-theme-toggle"[^>]*>',r'<button id="\1-theme-toggle" class="mode">',h)
 return style(h,'.mode{font:inherit;cursor:pointer;min-height:44px;padding:.4rem .9rem;color:inherit;background:transparent;border:1px solid currentColor;border-radius:.35rem}.mode[aria-pressed=true]{background:var(--color-text);color:var(--color-bg)}.mode:hover{text-decoration:underline}.mode:focus-visible{outline:3px solid var(--color-primary);outline-offset:3px}')
write('buttons',buttons(base))
write('onlybuttons',buttons(s))
write('simple',buttons(island(base)))
write('nofonts',strip(s,'font-size-adjust'))
write('utility',s.replace('.font-display{font-family:Redhat,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif}', '.font-display{font-family:system-ui,sans-serif}'))
write('quick',buttons(font(s)))
write('quick2',buttons(island(font(s))))
write('justfont',s.replace('class="font-display"','class="system-brand"'))
