from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json, re, sys, xml.etree.ElementTree as ET
root = Path(__file__).resolve().parent.parent
out = root / "out"
base = "https://subpricing.com"
errors = []
def check(ok, message):
    if not ok: errors.append(message)
def route(path):
    path=unquote(path).rstrip("/")
    if not path: return out/"index.html"
    p=out/path.lstrip("/")
    for candidate in [p, Path(str(p)+".html"), p/"index.html"]:
        if candidate.is_file(): return candidate
    return None
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.canon=[]; self.references=[]; self.noindex=False
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=="link" and a.get("rel")=="canonical": self.canon.append(a.get("href"))
        if tag=="meta" and a.get("name","").lower()=="robots" and "noindex" in a.get("content","").lower(): self.noindex=True
        if tag=="meta" and a.get("property")=="og:image": self.references.append(a.get("content",""))
        if tag in ("a","link","script","img","source","video"):
            for key in ("href","src","poster"):
                if a.get(key): self.references.append(a[key])
        if a.get("srcset"):
            self.references.extend(part.strip().split()[0] for part in a["srcset"].split(",") if part.strip())
def internal(url):
    x=urlsplit(url)
    if url.startswith("/") and not url.startswith("//") or x.netloc=="subpricing.com": return x.path or "/"
    return None
urls=[x.text for x in ET.parse(out/"sitemap.xml").getroot().iter() if x.tag.endswith("}loc")]
check(len(urls)==len(set(urls)), "Duplicate sitemap URL")
data=json.loads((root/"public/data.json").read_text(encoding="utf-8"))["subscriptions"]
slug=lambda x: re.sub(r"\s+", "-", x.lower().replace("+","-plus"))
expected={"/","/ai-pricing","/guide","/about","/privacy","/terms"}
expected.update("/guide/"+p.name for p in (root/"app/guide").iterdir() if (p/"page.tsx").is_file())
for item in data:
    s,c=slug(item["service"]),slug(item["country"])
    expected.update(("/"+s,"/country/"+c,"/"+s+"/"+c))
check({urlsplit(x).path or "/" for x in urls}==expected,"Sitemap does not match generated routes")
for url in urls:
    p=urlsplit(url)
    check(p.scheme=="https" and p.netloc=="subpricing.com", "Bad sitemap origin: "+url)
    path=p.path or "/"
    f=route(path)
    check(f is not None, "Missing sitemap page: "+url)
    if f is None: continue
    parser=Page(); parser.feed(f.read_text(encoding="utf-8"))
    check(parser.canon==[base if path=="/" else base+path], "Canonical mismatch: "+path+" "+str(parser.canon))
    check(not parser.noindex,"Indexable page unexpectedly noindex: "+path)
    for link in set(parser.references):
        target=internal(link)
        if target is not None: check(route(target) is not None, path+" -> broken "+target)
redirects={}
for line in (out/"_redirects").read_text(encoding="utf-8").splitlines():
    if not line.strip(): continue
    source,dest,status=line.split()
    check(source not in redirects,"Duplicate redirect: "+source)
    check(status=="301", "Wrong redirect status: "+source)
    check(dest in expected and route(dest) is not None,"Bad redirect target: "+source+" -> "+dest)
    check(route(source) is None,"Legacy path shadows redirect: "+source)
    redirects[source]=dest
check(len(redirects)>0,"No redirect rules")
check(route("/favicon.ico") is not None,"Missing favicon")
manifest=json.loads((out/"manifest.json").read_text(encoding="utf-8"))
for icon in manifest.get("icons",[]): check(route(icon["src"]) is not None,"Missing manifest icon: "+icon["src"])
check(route("/this-page-does-not-exist") is None,"Unexpected catch-all path")
print(f"Canonical pages: {len(urls)} | Exact redirect rules: {len(redirects)} | Errors: {len(errors)}")
for e in sorted(set(errors))[:100]: print(e)
sys.exit(1 if errors else 0)
