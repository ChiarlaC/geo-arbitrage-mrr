# P0 deployment checklist (not deployed)

- Existing production site: subpricing.com. Confirm the actual hosting service and branch before any deployment.
- Build npm ci then npm run build. Publish only the generated out folder, not the old Streamlit sitemap, repository root, or stale export.
- npm run check regenerates the static host redirect file, builds, and verifies the export.
- Render Static Sites: configure the exact 301 rules in render-redirects.csv via the existing service's Redirects/Rewrites tab, or merge render-routes.yaml into its existing Blueprint. Do not create a new service or replace unrelated settings. Render does not consume _redirects automatically. Other hosts may support out/_redirects directly.
- Preserve true 404 for old Canva/Tidal country detail routes and NordVPN review: there is no equivalent current price detail or review. Do not rewrite unknown paths to the home page.
- Confirm all clean URLs serve exact static HTML (no SPA fallback). The public sitemap must be the generated sitemap. Recheck each sitemap URL (200 and self canonical), each old equivalent URL (301 then 200), missing URLs (404), manifest and image assets.
- Only after production validation, submit https://subpricing.com/sitemap.xml in Google Search Console; monitor indexing and impressions. No rankings are guaranteed.
- Render documentation: https://render.com/docs/redirects-rewrites and https://render.com/docs/static-sites.
- Next 14 is unsupported: upgrade separately in P2, not in this emergency patch. Review production security headers in the host dashboard; static export cannot set them.

## Local verification (2027-01-01)
- TypeScript and production Next.js static build completed.
- Export test: 78 indexable canonical URLs, 88 exact redirect targets, 0 errors on all internal href/src and manifest resources.
- Local HTTP host emulation: all 78 URLs 200; all 88 legacy aliases 301 to a 200 page; four retired/unknown paths 404; core assets 200.
- Chromium mobile 390px: menu opened, Apple Music route loaded; Netflix guide image and canonical checks passed; desktop navigation visible.
- Original master working tree still contains all six prior uncommitted edits. P0 is isolated in fix/p0-technical-health.
- These are local tests, not assertions about production. Production remains untouched until the deployment is approved and host routing configured.
- To rerun: npm run check; python scripts/smoke_local.py; optional browser test: python scripts/smoke_local.py --browser (requires installed Playwright Chromium).
