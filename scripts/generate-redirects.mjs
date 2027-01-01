import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const data = JSON.parse(readFileSync(new URL("../public/data.json", import.meta.url), "utf8")).subscriptions;
const slug = value => value.toLowerCase().replace(/\+/g, "-plus").replace(/\s+/g, "-");
const rules = new Map();
for (const row of data) {
  const service = slug(row.service), country = slug(row.country), target = "/" + service + "/" + country;
  rules.set("/" + service + "_" + country, target);
  if (service.includes("-")) rules.set("/" + service.replaceAll("-", "_") + "_" + country, target);
}
for (const [old, target] of Object.entries({
  "/ai_api_pricing": "/ai-pricing",
  "/privacy_policy": "/privacy",
  "/guide_spotify": "/guide/spotify",
  "/guide_netflix": "/guide/netflix",
  "/guide_youtube_premium": "/guide/youtube-premium",
  "/guide_disney_plus": "/guide/disney-plus",
  "/guide_canva_pro": "/guide/canva-pro",
  "/guide_tidal": "/guide/tidal",
})) rules.set(old, target);
const ordered = [...rules].sort(([a], [b]) => a.localeCompare(b));
writeFileSync(new URL("../public/_redirects", import.meta.url), ordered.map(([a,b]) => a + " " + b + " 301").join("\n") + "\n");
mkdirSync(new URL("../docs", import.meta.url), {recursive:true});
writeFileSync(new URL("../docs/render-redirects.csv", import.meta.url), "Source,Destination,Action\n" + ordered.map(([a,b]) => a+","+b+",Redirect").join("\n")+"\n");
writeFileSync(new URL("../docs/render-routes.yaml", import.meta.url), "# Merge these routes into the EXISTING static site config; do not create a new service.\nroutes:\n" + ordered.map(([a,b]) => "  - type: redirect\n    source: "+a+"\n    destination: "+b).join("\n")+"\n");
console.log("Generated "+ordered.length+" exact redirects to real content.");
