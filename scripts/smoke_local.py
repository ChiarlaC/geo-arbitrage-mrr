"""Local HTTP smoke test for static output; emulates (does not configure) the host's 301 rules."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, unquote
from urllib.request import build_opener, HTTPRedirectHandler
from urllib.error import HTTPError
from threading import Thread
import functools, sys, xml.etree.ElementTree as ET

root = Path(__file__).resolve().parent.parent
out = root / "out"
rules = dict(line.split()[:2] for line in (out/"_redirects").read_text().splitlines() if line.strip())
class StaticHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        p = out / path.lstrip("/")
        if path in rules:
            self.send_response(301); self.send_header("Location",rules[path]); self.end_headers(); return
        if (path != "/" and not p.is_file() and Path(str(p)+".html").is_file()):
            self.path=path+".html"
        super().do_GET()

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs): return None
server=ThreadingHTTPServer(("127.0.0.1",0), functools.partial(StaticHandler,directory=out))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
opener=build_opener(NoRedirect())
def fetch(path):
    try:
        with opener.open(base+path,timeout=10) as response: return response.status,response.headers
    except HTTPError as e: return e.code,e.headers
try:
    urls=[urlsplit(x.text).path or "/" for x in ET.parse(out/"sitemap.xml").getroot().iter() if x.tag.endswith("}loc")]
    for path in urls: assert fetch(path)[0]==200,path
    for src,dest in rules.items():
        status,headers=fetch(src)
        assert status==301 and headers["Location"]==dest,(src,status)
        assert fetch(dest)[0]==200,dest
    for path in ["/canva-pro_turkey","/tidal_turkey","/nordvpn_review","/not-a-real-page"]:
        assert fetch(path)[0]==404,path
    for path in ["/manifest.json","/og-image.png","/logo.png","/robots.txt","/favicon.ico"]:
        assert fetch(path)[0]==200,path
    print(f"Local HTTP: {len(urls)} pages 200; {len(rules)} redirects 301 -> 200; 4 retired/missing URLs 404; assets 200.")
    if "--browser" in sys.argv:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True)
            page=browser.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
            page.route("**/*",lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
            page.goto(base+"/",wait_until="networkidle")
            nav=page.get_by_role("navigation",name="Main navigation")
            assert nav.is_visible()
            nav.get_by_text("Services",exact=False).first.click()
            assert nav.get_by_role("link",name="Apple Music",exact=True).is_visible()
            nav.get_by_role("link",name="Apple Music",exact=True).click()
            page.wait_for_url("**/apple-music")
            assert page.get_by_role("heading",name="Apple Music Prices by Country").is_visible()
            page.goto(base+"/guide/netflix",wait_until="networkidle")
            assert page.locator('link[rel="canonical"]').get_attribute("href")=="https://subpricing.com/guide/netflix"
            assert page.locator("img").count()>0
            # Verify local image resources, excluding any expressly external affiliate resources.
            page.locator("img").evaluate_all("(imgs) => Promise.all(imgs.filter(i => i.src.startsWith(location.origin)).map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); }))")
            broken=page.locator("img").evaluate_all("(imgs) => imgs.filter(i => i.src.startsWith(location.origin) && (!i.complete || i.naturalWidth === 0)).map(i => i.src)")
            assert not broken,broken
            # Native menu controls remain visible at a desktop viewport as well.
            page.set_viewport_size({"width":1440,"height":900})
            page.goto(base+"/",wait_until="networkidle")
            assert nav.get_by_text("Countries",exact=False).first.is_visible()
            browser.close()
            print("Chromium: mobile menu navigation, guide canonical and images, desktop controls PASS.")
finally:
    server.shutdown(); server.server_close()
