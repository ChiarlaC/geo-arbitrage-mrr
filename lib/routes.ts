import data from "@/public/data.json";

export const siteUrl = "https://subpricing.com";
export const serviceSlug = (value: string) => value.toLowerCase().replace(/\+/g, "-plus").replace(/\s+/g, "-");
export const countrySlug = (value: string) => value.toLowerCase().replace(/\s+/g, "-");
export const services = Array.from(new Map(data.subscriptions.map(row => [serviceSlug(row.service), { name: row.service, slug: serviceSlug(row.service) }])).values());
export const countries = Array.from(new Map(data.subscriptions.map(row => [countrySlug(row.country), { name: row.country, slug: countrySlug(row.country) }])).values());
export const priceRoutes = Array.from(new Map(data.subscriptions.map(row => {
  const service = serviceSlug(row.service), country = countrySlug(row.country);
  return [service + "/" + country, { service, country }];
})).values());
export const guides = [
  { name: "Netflix", slug: "netflix" },
  { name: "Spotify", slug: "spotify" },
  { name: "YouTube Premium", slug: "youtube-premium" },
  { name: "Disney+", slug: "disney-plus" },
  { name: "Canva Pro", slug: "canva-pro" },
  { name: "Tidal", slug: "tidal" },
];
export const staticPaths = ["/", "/ai-pricing", "/guide", "/about", "/privacy", "/terms"];
export const canonicalPaths = [
  ...staticPaths,
  ...guides.map(g => "/guide/" + g.slug),
  ...services.map(s => "/" + s.slug),
  ...countries.map(c => "/country/" + c.slug),
  ...priceRoutes.map(r => "/" + r.service + "/" + r.country),
];
