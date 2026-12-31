"""Run only in disposable sibling checkouts named cactus, excellent, gatsby."""
from pathlib import Path
import re, shutil, json
g = Path("gatsby/src/content")
c = Path("cactus/src")
e = Path("excellent/src")
schema = c/"content.config.ts"
schema.write_text(schema.read_text().replace(".max(60)", ".max(140)"))
photos = [Path("gatsby/static/assets/anupdhakal-sideway.jpg")]
titles = ["Anup Dhakal"]
for p in [*sorted((g/"posts").glob("*/post.md"),reverse=True),g/"pages/about/about.md"]:
    head, body = p.read_text().split("\n---\n",1)
    def field(key):
        return " ".join(re.search("^"+key+r":([^\n]*(?:\n    [^\n]+)*)",head,re.M)[1].split())
    about = p.name=="about.md"
    key = "testabout" if about else "test"+p.parent.name[:4]
    title = field("title")
    photo = p.parent/field("featuredImage")
    if not about:
        photos.append(photo)
        titles.append(title)
    for astro,base in [(True,Path("cactus/content/posts")),(False,e/"posts")]:
        dest = base/key
        dest.mkdir(exist_ok=True)
        for img in p.parent.iterdir():
            if img.suffix in [".jpg",".png"]:
                shutil.copy(img,dest)
        data = dict(title=title,description=field("description"))
        data["publishDate" if astro else "date"]="2021-12-29" if about else field("date")
        if not astro:
            data["permalink"]="/blog/"+key+"/index.html"
        if not about:
            if astro:
                data["coverImage"]=dict(src="./"+photo.name,alt=title)
            else:
                data.update(image="/assets/images/"+photo.name,alt=title)
        front="".join(k+": "+json.dumps(v)+"\n" for k,v in data.items())
        (dest/"index.md").write_text("---\n"+front+"---\n"+re.sub(r'```toc.*?```',"",body,flags=re.S))
intro=(g/"pages/index.md").read_text().split("\n---\n")[1].strip()
intro=re.sub(r"\[([^\]]+)\]\(([^)]+)\)",r'<a href="\2">\1</a>',intro)
for astro in [True,False]:
    start = """---
import Base from "@/layouts/Base.astro";
import {Image} from "astro:assets";
""" if astro else """---
layout: base
permalink: /index.html
title: Anup Dhakal
---
"""
    markup = """<div style="max-width:1100px;margin:auto;padding:16px"><h1>Anup Dhakal</h1><p>Software Engineer</p>"""
    for i,p in enumerate(photos):
        w,h=(345,260) if i else (585,439)
        shutil.copy(p,c if astro else e/"assets/images")
        if astro:
            start+=f'import img{i} from "../{p.name}";\n'
            img='<Image src={img%d} alt="%s" layout="constrained" width={%d} height={%d} %s />'%(i,titles[i],w,h,'' if i else 'priority')
        else:
            img='{% imageKeys '+json.dumps(dict(src="/assets/images/"+p.name,alt=titles[i],loading="lazy" if i else "eager"))+' %}'
        markup+=f'<div style="max-width:{w}px">'+img
        if i:
            markup+='<h2>'+titles[i]+'</h2></div>'
        else:
            markup+='</div><p>'+intro+'</p><a href="/about/">Know more</a><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:16px">'
    if astro:
        start+='---\n<Base meta={{title:"Anup Dhakal",description:"Software Engineer"}}>'
    target=c/"pages/index.astro" if astro else e/"pages/index.njk"
    target.write_text(start+markup+'</div></div>'+('</Base>' if astro else ''))
