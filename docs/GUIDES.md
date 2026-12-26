# Functivo guides
## Add a calculator
See docs/CONTINUE_PROMPT.md "How to add a calculator": registry entry -> engine function + tests -> ui/<Name>.tsx + ui/index.ts -> translation keys (name, desc, formula, g.intro, g.s1-3, g.ex, g.tip, labels) -> `npm test` and `npm run check:i18n`. Icons: add the shapes to PATHS in src/components/Icon.tsx and use the name in registry.ts.
## Add a language
Copy src/i18n/locales/en.json to xx.json, translate, import it in src/i18n/index.ts and add one line to LOCALES and MESSAGES (use dir "rtl" for right-to-left). Run `npm run check:i18n`. Texts missing in a language show in English.
## Enable ads (later)
Edit src/config/ads.ts: enabled=true, publisherId, and a unit ID per placement; then add the AdSense script to src/app/layout.tsx. Do not use placeholder IDs.
## Deploy / site URL
Set NEXT_PUBLIC_SITE_URL (see .env.example) on the host at deploy time. Until then sitemap.xml is empty and no canonical URL is emitted. No domain is hard-coded anywhere.
## SEO notes
Each calculator page has its own title, description, Open Graph tags and WebApplication JSON-LD. Every language has its own URL (/en, /es, /ar ...) rendered on the server, and each page emits canonical + hreflang (incl. x-default) once NEXT_PUBLIC_SITE_URL is set; the sitemap lists every page in every language.
