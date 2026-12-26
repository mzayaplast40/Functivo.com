> ملاحظة أرشيفية: هذا الملف يجمع ملاحظات تطوير سابقة. أزيل قسم أدوات الصور لاحقًا في المرحلة 59؛ أي إشارات قديمة إليه أدناه تاريخية وليست مهامًا حالية.

# نقطة الاستكمال المعتمدة — المرحلة 51 (5 ديسمبر 2026)

هذه أحدث نقطة تسليم للمشروع. استكمل من نسخة المرحلة 51 دون إعادة إنشاء المشروع أو حذف المراحل والوظائف السابقة.

- طلب المرحلة 51: تكبير معاينة الحاسبات داخل بطاقات الأقسام، ووضعها بجوار اسم الحاسبة في الشاشات الواسعة. الضغط على المعاينة يفتح صفحة الحاسبة نفسها.
- على الهاتف والأجهزة اللمسية يظهر زر عين بجوار اسم الحاسبة؛ يؤدي الضغط عليه إلى عرض معاينة كبيرة أسفل الاسم بعرض المساحة المتاحة. لا يعتمد الاستخدام على hover فقط.
- بطاقات الأقسام الأصلية، الألوان، العناوين، ترتيب الاختيارات، حد سبع حاسبات إضافية، ورابط «عرض المزيد» محفوظة. المعاينة SVG توضيحية وليست لقطة شاشة فعلية من صفحة الأداة.
- الملفات المعدلة: `src/components/HomeCalculatorCategories.tsx`، `src/app/globals.css`، `tests/home-categories.test.mts`، و`src/i18n/locales/*.json` (نص التعليمات في 12 لغة). تم تحديث `CATEGORY-HOVER-MENUS.md` وإضافة التقرير `docs/PHASE-51-CALCULATOR-PREVIEW-RESPONSIVE-AR.md`.
- النتائج: `npm test` = **321/321 ناجح**؛ `npm run check:i18n` = نجاح، 3,036 مفتاحًا في جميع اللغات الاثنتي عشرة. الاختبارات المركزة لقسم الأقسام = **5/5 ناجحة**.
- `npm run typecheck` لم يكتمل لأن الاعتماديات غير مثبتة (`next` و`react` وتعريفات JSX/Node مفقودة)، كما أن البيئة الحالية تعرض تشخيصات TypeScript في ملفات أخرى. `npm run build` توقف لأن الأمر `next` غير موجود. لم يتم اختبار العرض في متصفح فعلي أو على جهاز هاتف في بيئة التسليم.
- التقرير السابق لإعادة تنظيم قسم الحاسبات: `docs/PHASE-50-HOMEPAGE-CATEGORY-EXPLORER-AR.md`.
- أول خطوة بعد الاستلام: `npm ci`، ثم `npm test` و`npm run check:i18n` و`npm run typecheck` و`npm run build`. بعد ذلك اختبر `/ar` و`/en` على الهاتف وسطح المكتب، وتأكد من معاينة SVG، زر العين، ورابط صفحة الحاسبة.
- الأولوية التقنية القديمة مستمرة: تحديث Next.js/React/OpenNext/Cloudflare إلى إصدارات مدعومة ومتوافقة بعد استعادة الاعتماديات، دون ترقية غير مختبرة أو تغيير المسارات.

---

# FUNCTIVO — CONTINUATION PROMPT (paste this in any new chat, together with the project ZIP)

## سجل المرحلة السابقة — المرحلة 49 (5 ديسمبر 2026)

هذه الملاحظة هي المرجع الأحدث عند استلام المشروع. **المرحلة 49** حسّنت إعادة التمرير إلى أعلى الصفحة عند تغيير المسار، وأزالت زر اختيار الصورة المكرر من لوحة محرر الصور واستبدلته بأداة «ملاءمة الصورة لمساحة العمل»، وجعلت سطح معاينة المحرر أبيض وثابتًا، وخفّضت حركة البطاقات، وأضافت تصدير BMP وAVIF المشروط بدعم المتصفح وزر مشاركة للمخرجات. التقرير الكامل: `docs/PHASE-49-EDITOR-NAVIGATION-AND-EXPORT-AR.md`.

- `src/components/Providers.tsx`: يستخدم `useIsomorphicLayoutEffect` لضبط التمرير فور تغيّر المسار، ويعطّل استعادة موضع التمرير السابقة من History API خلال حياة الموفر، ثم يعيد الضبط مرتين بإطارين متتاليين بعد تحديث App Router. روابط `#section` مستثناة. اختبار المتصفح الفعلي ما زال مطلوبًا.
- `src/components/image-tools/PhotoEditorWorkspace.tsx`: زر «تغيير الصورة الأساسية» منفصل في رأس المحرر، وزر «إضافة صورة» يدرج طبقة إضافية، والزر الذي كان يكرر اختيار الصورة داخل لوحة الصور والأشكال أصبح «ملاءمة الصورة لمساحة العمل». سطح المعاينة أبيض، وتبقى شفافية التصميم مستقلة عن خلفية المعاينة.
- تصدير محرر الصور: PNG/JPG/WebP/BMP؛ AVIF يظهر فقط إذا أثبت المتصفح دعم التصدير. زر المشاركة يستخدم Web Share API ثم Clipboard API ثم التنزيل كخيار احتياطي.
- `src/lib/image-tools/bmp.ts`: مُرمّز BMP 24-bit يعمل محليًا، ويضع المناطق الشفافة على خلفية بيضاء.
- `src/app/globals.css`: اهتزاز أخف للبطاقات، وبطاقات مساحة المعاينة والتصدير لا تهتز.
- الاختبارات: `npm test` = **316/316**؛ `npm run check:i18n` = نجاح، **3,034 مفتاحًا × 12 لغة**.
- لم يتم اختبار الواجهة داخل متصفح فعلي أو هاتف. `node_modules` غير متوفر، لذا يلزم `npm ci` عند توفر الشبكة ثم `npm run typecheck` و`npm run build`.
- خطوات التحقق التالية: افتح `/{locale}/image-tools/photo-editor` بالعربية والإنجليزية، اختبر التنقل بعد تمرير الصفحة إلى أسفل، تحقق من روابط الهاش، جرّب ملاءمة طبقة صورة، جرّب كل الصيغ، وشارك ملفًا على جهاز يدعم Web Share. راجع تقرير المرحلة 49.

المرحلة 48 محفوظة كتاريخ سابق: `docs/PHASE-48-IMAGE-TOOLS-UI-AND-CONTEXT-AR.md`.

- `src/components/Header.tsx`: الشعار ومحدد اللغة داخل `site-header-brand`، محدد اللغة يتبع RTL/LTR، وارتفاع الحاوية الأدنى 72px. التنقل `flex-nowrap` وروابطه لا تنكمش؛ عند ضيق الشاشة يصبح صفًا أفقيًا قابلًا للتمرير بدل التفاف الروابط إلى سطرين.
- `src/app/globals.css`: قواعد إخفاء شريط تمرير التنقل وتحسين التمرير والتجاوب.
- `src/components/image-tools/ImageToolPageHeader.tsx` و`src/app/[locale]/image-tools/[tool]/page.tsx`: عنوان الأداة والوصف والمسار وروابط النبذة والخصوصية وجميع الأدوات داخل رأس واحد مدمج.
- `src/components/InfoPage.tsx` و`src/app/[locale]/[info]/page.tsx`: صفحات `about` و`privacy` تقرآن `tool` من query وتعرضان سياق الأداة، مع canonical/hreflang للمسار السياقي.
- `src/i18n/image-tool-context.ts`: نصوص سياقية لـ12 لغة، بما فيها تفاصيل العملية داخل الخصوصية وإفصاحات Google المستقبلية.
- Ads لا تزال OFF: `src/config/ads.ts` فيها `enabled: false` والمعرفات فارغة. لا تفعّلها قبل دمج CMP ومزودي الإعلانات الحقيقيين وإضافة إفصاح مطابق للتنفيذ الفعلي. نص السياسة لا يضمن قبول AdSense.
- الاختبارات: `npm test` = **312/312**؛ `npm run check:i18n` = نجاح، **3,034 مفتاحًا × 12 لغة**؛ فحص transpile syntax للملفات المعدلة = 8/8.
- `npm run typecheck` و`npm run build` لم يكتملَا لأن الاعتماديات غير مثبتة؛ `npm ci` تعذر بسبب `EAI_AGAIN` مع npm registry. لم يتم اختبار العرض عبر متصفح حقيقي في بيئة التسليم.
- بعد استعادة الشبكة: نفّذ `npm ci` ثم `npm test` و`npm run check:i18n` و`npm run typecheck` و`npm run build`، ثم اختبر الرأس على الشاشات المختلفة في RTL/LTR وسياق الأداة عند التبديل بين اللغات.
- لا تنسَ الأولوية التقنية المفتوحة من المرحلة 47: ترقية Next.js/React/OpenNext/Cloudflare إلى نسخ مدعومة ومتوافقة، مع اختبار البناء وPreview قبل النشر.


You are continuing an existing, working project called **Functivo** (tagline: "Smart Calculations. Made Simple."), a global calculator website built with Next.js 14 (App Router) + TypeScript + Tailwind CSS. I attach the latest project ZIP. **First unzip and read the real files** (package.json, src/calculators/registry.ts, src/lib/engine.ts, src/calculators/ui/*, src/i18n/*, src/components/*) before writing anything. Never rebuild from scratch; never invent file names — extend what exists.

## Language and user
- Reply in Arabic. The owner is a beginner on Windows (VS Code, cmd). Explain run steps simply, one step at a time, with the exact commands.
- Be honest: say what you tested (engine via `npm test`) and what you could not test (browser UI, typecheck, mobile). Never claim a feature is tested if it was not.

## Locked rules (do NOT change unless I ask explicitly)
0. Icons: use the SVG `Icon`/`IconTile` components only (no emoji).
1. **Design stays identical**: Tailwind colors in tailwind.config.ts (royal #2754E0, navy #0B1B3F, fgreen, forange, fyellow), `.card` class in globals.css, Header/Home/CalculatorShell layout, light/dark mode, RTL/LTR. Reuse existing classes and shared components (`Field`, `Select`, `Tabs`, `Row`, `Invalid`, `useFmt` in `src/calculators/ui/shared.tsx`). No new colors, fonts, or layouts.
2. **No domain anywhere.** Site URL only from env `NEXT_PUBLIC_SITE_URL` (empty locally). No fake canonical/sitemap URLs.
3. **Ads stay OFF** (`src/config/ads.ts`, `AdSlot` renders nothing without enabled + IDs). No fake IDs/ad code.
4. **No fake data**: no invented view counts. Most Viewed uses the default order with an honest note until real, privacy-friendly stats exist.
5. **No paid services/databases.** No account required for calculators.
6. **No empty pages**: a calculator is `published` only when its engine, UI, translations and tests are done.
7. Currency: formatting only via Intl; no conversion unless the rate source and date are shown.

## Architecture (follow exactly)
- `src/calculators/registry.ts`: one entry per calculator `{slug, category, icon, status, order, addedAt}`; categories: math, mathtools, datetime, health, finance, currency (new category => add to `Category`, `categories`, and `cat.<name>` in every locale).
- `src/lib/engine.ts`: pure functions, no imports, return `null` on invalid input. Tests in `tests/engine.test.mts` (`npm test` = node --test with strip-types). Every new formula needs tests with known reference values BEFORE the UI.
- `src/calculators/ui/<Name>.tsx`: client component using `useApp().t`, `useFmt`, `parse`; live results, `<Invalid />` when input is invalid. Register in `src/calculators/ui/index.ts` (slug -> component).
- Page route `src/app/calculators/[slug]/page.tsx` + `CalculatorShell` renders title, description, the calculator, an `inCalculator` AdSlot, the **learn section** and the formula section automatically from translation keys.
- i18n: `src/i18n/locales/<code>.json` flat keys, English fallback. Supported locales: en, ar, de, es, fr, hi, ja, pt, pt-pt, ru, tr, zh. Japanese is fully localized; all 11 non-English locale dictionaries contain the complete 2,679 English source keys. Placeholder parity and Japanese formula/example number preservation are checked by `npm test`. Run `npm run check:i18n`.

## How to add a calculator (do all steps, then report)
1. Add the entry in registry.ts (`status: "published"` only at the end).
2. Add engine function(s) in engine.ts + tests in tests/engine.test.mts; run `npm test`.
3. Create `ui/<Name>.tsx`, register it in `ui/index.ts`.
4. Add keys to EVERY locale file: `calc.<slug>.name`, `.desc`, `.formula`, and the learn keys `.g.intro`, `.g.s1`, `.g.s2`, `.g.s3`, `.g.ex` (a worked example with numbers verified by the engine), `.g.tip`, plus any field-label keys. Keep en and ar in sync; verify no key is missing.
5. Deliver the changed files AND an updated ZIP (without node_modules/.next), and a short report: done / tested / not tested.

## Current status
- Phase 1 done: homepage, search, i18n (en/ar), currency formatting, AdSlots (off), registry.
- Phase 2/4 done: 10 calculators (percentage, age, bmi, loan, compound-interest, mortgage, calorie, vat, tip, units), engine tests (5 suites pass), learn sections under each calculator.
- Phase 3 partly done: SVG icon system (src/components/Icon.tsx; registry `icon` is an icon NAME), sitemap.ts/robots.ts (empty until site URL set), WebApplication JSON-LD, docs/GUIDES.md, 5 extra languages (UI strings).
- Phase 5 done: Footer in layout + info pages (/about,/privacy,/disclaimer via src/config/info.ts), related calculators + breadcrumbs, local-only "recently used" (localStorage fx-recent), favicon (app/icon.svg), manifest, 404 page, no-flash theme/dir script, skip link. Contact method NOT added yet (needed before AdSense). No OG image yet.
- Phase 6 done: new category **mathtools** ("Math Tools" / "أدوات الرياضيات") with 3 calculators: scientific, graphing (SVG, up to 4 functions, drag/zoom/trace), four-function (handheld-style immediate execution + keyboard). Safe expression parser in engine.ts (no eval): compileExpr/evalExpr/plotSegments/niceStep/valueAt/ffPress; 15+ test suites in tests/engine.test.mts. Home category tiles now filter the calculator list. Shared `Key` button in ui/shared.tsx; new icons: calculator, sigma, chart-line, plus, x. Learn/formula texts for these 3 exist in en+ar only (others fall back to English). NOT supported in graphing: implicit equations, points, sliders, inequalities, pinch-zoom. NOT yet browser-tested.
- Not done yet: more top-searched calculators, translations of learn/guide/formula texts for es/fr/de/pt/tr, performance measurement, real usage stats (privacy-friendly).

- Phase 6 done: new category `currency` (cat.currency in all locales) with 2 calculators: currency-converter and crypto-converter. Shared UI in src/calculators/ui/fx.tsx; sources and parsers in src/lib/rates.ts (ExchangeRate-API Open Access for world currencies, Coinbase public endpoint for crypto; no key, no paid service; rates saved only in this browser; source + date always shown). Engine: convertMoney/crossRate/digitsFor in engine.ts with tests. Features: swap, quick amounts, bank-fee field, same amount in other currencies (saved list), localized currency names, saved copy with its date when offline. Not tested live (no network in the build sandbox): the fetch calls and the real response shapes.

- **Phase 60 currency-source amendment (supersedes the older Phase 6 source note above):** the current fiat converter no longer uses ExchangeRate-API. It uses Frankfurter v2 (`/v2/rates?base=USD`) plus `/v2/currencies` as a fiat-only allow-list; crypto remains on Coinbase. `src/lib/rates.ts` retains each quote currency's observation date, rejects missing/invalid/future or older-than-five-day rates, and requires a valid currency catalogue. The current QA report is `docs/PHASE-60-CURRENCY-CALCULATORS-BROWSER-QA-AR.md`. The 12 currency calculators, formulas, localization and isolated Chromium/Playwright QA are covered there. As of 2026-12-07, the test suite has 319 passing tests and all 12 locales have 3,099 keys. The isolated browser harness passed 38/38, but the production Next.js pages were not launched because npm dependencies could not be restored (DNS failure); `typecheck` and `build` remain pending. Live Frankfurter/Coinbase API reachability was not verified from the QA environment. Do not state that live rates or production React pages have been browser-tested until those tests are run on a networked environment with `npm ci` completed.

- Phase 7 done: Print button + Save result button on every calculator (CalcTools.tsx; print CSS in globals.css; saved results = text snapshot of labelled fields and result rows, kept only in localStorage key fx-saved, page /saved, helpers src/lib/saved.ts with tests); full guide page per calculator at /calculators/<slug>/guide (GuidePage.tsx, keys calc.<slug>.g.more/.g.mistake/.g.faq.q/.g.faq.a, en+ar written, other locales fall back to English); richer How It Works page /how-it-works (HowPage.tsx, keys howpage.*), Home "How It Works" cards now link to it; Header has a Saved link; Home category grid is 6 columns on large screens.
- NOT built (needs the owner's decision, conflicts with rule 5 until then): user accounts / sign-up. It needs a server database + auth (e.g. a free-tier service), a privacy policy update and security work. Options offered: (A) keep no accounts, local-only saving; (B) free-tier hosted auth + database to sync saved results across devices; (C) passwordless "export/import saved results as a file".

- Phase 8 done: 5 more calculators in the existing **mathtools** category (no new category): equation-solver (one equation: polynomials of any degree up to 10 with complex roots, other equations numerically between -100 and 100; linear systems 2-4 unknowns), matrix (A+B, A-B, AxB, determinant+trace, inverse, transpose, eigenvalues, up to 5x5), calculus (symbolic derivative order 1-3 with optional value at a point; definite integral and limit are NUMERIC approximations), statistics (mean/median/mode/range/variance/SD sample+population/quartiles by median-of-halves/IQR/geometric mean), fractions (+ - x / with fractions, mixed numbers, decimals; overflow refused). Math core: src/lib/mathcore.ts (own expression TREE parser, needed for derivatives/polynomials; separate from engine.ts compileExpr which stays for Scientific/Graphing), tests in tests/mathcore.test.mts (`npm test` runs both files). Shared inputs added to ui/shared.tsx: TextField, TextArea, Grid. New icons: variable, matrix, function, bar-chart, divide. i18n keys use the prefix `alg.*`; guide keys (g.more/g.mistake/g.faq) written in en+ar for all 5. NOT included (be honest about it): symbolic antiderivatives, step-by-step AI explanations, implicit/partial derivatives, differential equations, Laplace/Fourier, inequalities, factoring/simplifying expressions, probability distributions, eigenvectors.

- Phase 8b done: Graphing calculator upgraded (ui/Graphing.tsx, same design): icon toolbar (zoom in/out, reset, fit to curves, grid on/off, download PNG), per-function show/hide (eye) and derivative curve (f′ button, dashed, uses mathcore `derivative`), 8 tap-to-plot examples, pinch-to-zoom and tap-to-pin on touch screens, key points found numerically in the current view (zeros, y-intercept, local max/min, intersections of two curves; engine.ts `keyPoints` with tests; click a point to go to it), table of values (start x + step), PNG export (colors written as attributes because classes do not travel with a standalone image). New icons: zoom-in, zoom-out, rotate-ccw, maximize, grid, download, eye, eye-off, target, list. New keys gr.* in all 7 locales. Not included: points of inflection, area shading between curves, y-range typed manually (the scale is uniform on both axes). (Implicit equations, inequalities, points and sliders were added in Phase 14.)

## Locale routing (Phase 10) — rules
- Every page lives under `src/app/[locale]/...` and every language has its own URL (`/en/...`, `/es/...`, `/ar/...`). `/` only redirects to the saved/browser language (`RootRedirect`). Language list = `src/i18n/routing.ts` (single source of truth) + `locales/xx.json` + import in `src/i18n/index.ts`.
- The language comes from the URL (`Providers locale=...`), so pages are server-rendered already translated, with `lang`/`dir` set on the server.
- NEVER hard-code a language in a link. Components use `import Link from "./LocLink"` (adds the current language prefix automatically). A plain `<a href="/...">` or `router.push("/...")` would break the language.
- New page = create it under `[locale]`, add `generateMetadata` with `translate(params.locale, ...)` and `alternates: alternatesFor("/path", params.locale)` (canonical + hreflang, only emitted when `NEXT_PUBLIC_SITE_URL` is set), and add its path to `src/app/sitemap.ts`.
- Language switch navigates to the same page in the other language (`switchLocale`). Tests: `tests/routing.test.mts`.
- Status: implemented and unit-tested for the routing helpers only; the pages themselves were NOT run in a browser in the build environment — verify with `npm run dev` and `npm run build`.

## Phase 11 — mobile + share (merged onto Phase 10)
- Mobile-first sizes: inputs min 44px and 16px text (no iPhone auto-zoom), Tabs 40px, keypad keys 48px, header selects 40px, graph toolbar buttons 44px, `touch-action: manipulation`. No colors or layout changed.
- CalcTools: Copy, WhatsApp (wa.me link), native Share (only where `navigator.share` exists), Print, Save, Saved. Text from `shareText` in src/lib/saved.ts; the link is `window.location.href` at click time (keeps /en, /ar ...; no hardcoded domain). Links use `./LocLink`. Keys common.copy/copied/copyFail/share in all 7 locales. NOT tested on a real phone, in WhatsApp, or in a browser at all.
- Known gap: `inputMode="decimal"` keyboards on some iPhones have no minus key (negative temperatures in Units).

## Phase 12 — card effects (explicit owner request, an exception to rule 1)
- globals.css: every `.card` has a shiny royal line on top (::before, sweeping white highlight, 3.5s loop) and wiggles once on mouse hover (mouse devices only; not on #calc-card or cards containing input/select/textarea). Both are turned off for `prefers-reduced-motion` (the line stays static) and hidden in print. Only existing colors plus white. Written from a description of taskly.tools (its CSS could not be read), NOT seen in a browser.

- Cosmetics (Phase 12): every `.card` has the shiny royal line on top (sweeping highlight) and wiggles once on mouse hover (not the calculator itself nor cards containing fields; mouse devices only; off when the visitor prefers reduced motion) — this was already in globals.css of the Phase 10 package. Home calculator cards are now 3 per row from 768px (2 per row on phones), smaller (padding p-4, `IconTile small`, 15px title, 3-line description). The wide layout beside the 280px sidebar was kept. Not seen in a browser.

## Phase 14 — graph upgrade, file download, 6 more calculators
- Graphing (ui/Graphing.tsx, same design): each line (up to 6) can be `y = f(x)`, an implicit equation (`x^2+y^2=4`, `x=3`, `y^2=x^3-x`), an inequality (`y > x^2`, `y <= 2x+1`: shaded region, dashed border for < and >, solid for <= and >=) or a point (`(2, 3)`, `(a, b)`). The letters **a b c d h k m r** become sliders automatically (`y = m x + b`). Chained inequalities (`1 < x < 3`) are NOT supported. Key points / derivative / table of values work for plain functions only. Pinch-to-zoom now zooms and moves around the fingers (`pinchCamera`); buttons and wheel use `zoomCamera`.
- Engine (src/lib/engine.ts): `compileExpr` functions take a third argument `scope` (y and slider values); new tested functions `analyzeGraph`, `graphParams`, `pointAt`, `implicitSegments` (marching squares, rejects false lines at poles such as 1/x), `inequalityRects`, `zoomCamera`, `pinchCamera`, and `keyPoints(..., scope)`.
- CalcTools: two new buttons, Download .txt and Download .csv (real files; CSV has a BOM so Excel shows Arabic). Helpers `toTxt`, `toCsv`, `fileName` in src/lib/saved.ts, tested. Print and Save (local list) already existed.
- 6 new calculators (computed in the browser): date (add/subtract years-months-days, difference, working days with a Saturday–Sunday OR Friday–Saturday weekend, weekday shown in the long date), pregnancy (Naegele due date, weeks, trimester), gcd-lcm (GCD, LCM, prime factors up to 10^12), base-converter (any size, bases 2–36), margin (margin, markup, target price, ROI), salary (hourly/weekly/monthly/yearly). Engine functions `addToDate`, `workingDays`, `pregnancy`, `gcdLcm`, `primeFactors`, `convertBase`, `margin`, `priceFromMargin`, `roi`, `salary` all have tests. New icons: calendar-plus, heart, hash, binary, briefcase, wallet. All UI keys exist in the 7 languages; learn/guide texts in en + ar (other languages fall back to English).
- Tested: `npm test` (66 tests, engine + helpers), `npm run check:i18n`. NOT tested: browser UI, `npm run build`, real `tsc` with React types (only a stub-based type check of Graphing, CalcTools, engine and the new UIs was run), touch devices, PNG export, file downloads. Verify with `npm run dev`.
- Not built: weekend/holiday calendars per country, offline mode, accounts.

## My next request will be below this line

## Phase 15 - action icons
- CalcTools buttons (Copy, WhatsApp, Share, Print, Save, .txt, .csv, Saved) now compact icon-only buttons (32px colored tile, 17px icon, 40px touch, title+aria-label) in one row under each calculator.
- New Icon names: file-text, file-spreadsheet, history, sun, moon. Header dark-mode toggle uses sun/moon SVG (no emoji).
- Not done yet: icons/units inside input Fields, global number parsing ("1,234.56"), minus key for decimal keypad.
- Saved page: per-item trash icon + inline confirm (Delete/Cancel), Clear all also confirms. Keys saved.confirm/cancel/clearConfirm in 7 locales. GCD/LCM Arabic name written in full words.


## Phase 16 — Simplified Chinese (zh) + language handling
- New language `zh` (label 简体中文, ltr) in `src/i18n/routing.ts` + `locales/zh.json` (all 885 keys, same as en/ar, machine-quality translation by Claude: native review recommended) + import in `src/i18n/index.ts`. URL `/zh/...`.
- `htmlLang(code)`: HTML `lang` and hreflang for Chinese are `zh-Hans` (Simplified), so browsers choose Simplified glyphs/fonts. Used in `[locale]/layout.tsx`, `Providers`, the no-flash script in `app/layout.tsx` and `alternatePaths`.
- `detectLocale(navigator.languages)` (pure, in routing.ts): first supported language of the browser list; zh-CN / zh-Hans-CN / zh-TW / zh-HK all -> zh (Traditional Chinese is NOT provided yet: they get Simplified); unknown -> English.
- `suggestCurrency` reads the 2-letter region (zh-Hans-CN no longer breaks), zh without region -> CNY, TW -> TWD, HK -> HKD, SG -> SGD.
- Chinese keyboards: `toAscii` (engine.ts) and `wide` (mathcore.ts) turn full-width digits/signs/brackets and the Chinese full stop into ASCII before parsing, in `parse` (shared.tsx), `compileExpr` and mathcore. Tests: tests/chinese.test.mts (also checks zh.json has every English key and no empty text).
- CSS: `:lang(zh)` uses system Simplified Chinese fonts first (PingFang SC, Microsoft YaHei, Noto Sans SC...), nothing downloaded.
- Not done: Traditional Chinese (zh-Hant), server-side Accept-Language redirect (the site is static: `/` redirects in the browser), review by a native Chinese speaker. Not run in a browser.

## Phase 19 — "Recently added" fixed + pill banners (owner request)
- Bug fixed: all calculators added on the same day share one `addedAt`, and the list was `sort(addedAt desc).slice(0, 5)`, so it showed the FIRST five of the latest day and never the newest ones. New `latestAdded(n)` in `src/calculators/registry.ts` breaks ties by registry position (later entry = newer), shows 6, tested in tests/engine.test.mts. When you add a calculator, append it at the END of the `calculators` array.
- Design (explicit owner request, calm palette = navy #0B1B3F + royal #2754E0 only): each item of the "Recently added" box is a full-width, short pill (`.pill-link` in globals.css): navy with a soft royal glow, thin white edge, curved royal side brackets drawn with CSS (logical properties, so they mirror in Arabic/RTL). Hover: slight lift + brighter glow (no lift for prefers-reduced-motion); keyboard focus ring. The box has class `no-wiggle` so the card itself no longer wiggles under the pills.
- Checked: the CSS rendered in headless Chromium (light/LTR and dark/RTL previews), `npm test` (83 tests). NOT checked: the full site in a browser, `npm run build`, phones.

## Phase 20 — pills on "Most viewed"
- The "Most viewed" box now uses the same `.pill-link` pills as "Recently added" (card has `no-wiggle`). It shows the first 10 published calculators in the default order (it was the full list; as pills the full list would make the sidebar very tall). The honest note (no real usage stats yet) stays. No fake view counts.

## Phase 21 — Spanish learn/guide/formula texts (owner request: translate the 5 languages one by one)
- es.json now has all 1,217 keys: the 479 texts that fell back to English (learn, guide, formula for all 40 calculators, /how-it-works, about, privacy, disclaimer) are translated. fr, de, pt, tr are untouched (479 English-fallback texts each); next language = the owner's choice.
- Method (reuse it for the next language): read the English texts per calculator in batches, translate into `<lang>/p*.json` (slug -> key -> text), merge with a script that (a) checks the key set equals exactly the missing keys, (b) compares every number between the English and the translation, (c) writes the locale with `indent=1, ensure_ascii=False`. Spanish typography: decimal comma, non-breaking space as thousands separator for 5+ digit numbers (4-digit numbers have none) and before `%`; no thousands separator inside matrix notation.
- Bug fixed: the graphing text said "up to eight lines" in en/ar/zh, but the code allows 6 (`MAX = 6` in Graphing.tsx); text now says six. Note: Graphing.tsx still uses the old shared keys `gr.add`; the Grade calculator uses `gr.addrow`/`gr.delrow`.
- Checked: `npm test` (83 pass), `npm run check:i18n` (es: 0 fallback texts), number comparison EN vs ES (0 mismatches), old es keys unchanged, fr/de/pt/tr files byte-identical. NOT checked: native Spanish review (machine-quality; neutral Spanish, decimal comma), the site in a browser.


## Phase 22 — Russian (ru) + circular flag language menu + number parsing (merged onto Phase 21)
- Merged onto the Phase 21 project (41 calculators, Spanish guide texts): new language `ru` (Русский, ltr, flag RU) in `src/i18n/routing.ts`, `locales/ru.json` (all 1218 keys, every calculator name/description/labels/learn/guide/FAQ/about/privacy text; machine-quality translation by Claude: native review recommended; Russian number style: no-break space for thousands, decimal comma), import in `src/i18n/index.ts`. URL `/ru/...`. New key `a11y.language` in all 9 languages; `faq.2.a` lists Russian in all 9.
- `detectLocale`: be / kk / ky browsers get Russian (Russian is official or everyday there); Ukrainian (uk) is NOT mapped. `suggestCurrency`: ru-RU RUB, BY BYN, KZ KZT, UA UAH, KG KGS, UZ UZS, AM AMD, MD MDL. `CURRENCIES` also has RUB UAH KZT BYN HKD TWD SGD KGS (formatting only). One Russian text for all regions (no dialect versions).
- Language menu `components/LanguageMenu.tsx` replaces the language `<select>` in Header: current circular flag + name, 2-column panel with flag + own name for every language, keyboard support. Flags: `components/Flag.tsx`, hand-drawn SVG circles (no emoji); `flag` country per language is in `LOCALES` (en GB, ar EG, es ES, fr FR, de DE, pt BR, tr TR, zh CN, ru RU); emblems are simplified. Also used in `RootRedirect`.
- `parseNum` (engine.ts, used by `parse` in shared.tsx): `2,5`, `1 234,56` (space or no-break space), `1,234.56`, `1.234,56`, `1'234.5`, Arabic-Indic and full-width digits, real minus sign; last separator is the decimal mark when both appear; letters/hex/Infinity -> NaN.
- Tests: tests/russian.test.mts (in `npm test`; 90 tests total). Not run in a browser; `npm run build` not run; only a stub-based type check.
- Still English fallback for learn/guide texts: fr, de, pt, tr (479 keys each).

## Phase 23 — Math Games section (owner request), merged onto Phase 22
- New category **games** ("Math Games" / "ألعاب الرياضيات") with 2 games, registered like calculators (`math-sprint`, `make-24`, orders 41-42) so they get the normal page, learn section, full guide page, related list, sitemap and the Print / Save / Copy / Share tools (Save keeps the score rows). The shell and guide page say "Learn more about this game" / "Scoring and rules" for this category (`game.learn`, `game.rules`).
- Hub page `/games` (`components/GamesPage.tsx`, `app/[locale]/games/page.tsx`, in the sitemap) + a "Games" link with a gamepad icon in the Header. Home category tile "Math Games" filters the list (Home grid is now `lg:grid-cols-4` because there are 7 tiles).
- Engine `src/lib/games.ts` (pure, seeded RNG `makeRng`; tests in `tests/games.test.mts`, in `npm test`, 97 tests total): `sprintProblem/parseAnswer/sprintPoints/sprintStars/accuracy` and `solve24/check24/make24Puzzle`. Make 24 uses exact fractions (8/(3-8/3)=24 works). The solver was cross-checked against an independent Python brute force: 404 of 495 sets from 1-9 are solvable, 1362 of 1820 from 1-13, 199 of those need division (= the Hard level pool). `check24` rejects unary minus, joined digits ("4 7"), wrong numbers, division by zero.
- UI: `ui/MathSprint.tsx` (60 s, 3 levels, 5 operation modes, streak bonus 10-20 points, stars at 100/200/300, best score per level), `ui/Make24.tsx` (4 number cards used once, operators and brackets only where valid, live value, check / hint / skip / delete / clear, solved + streak + best streak), `ui/gameShared.tsx` (`useBest` = best score in localStorage `fx-game-sprint-<level>` / `fx-game-make24`, never sent anywhere; `HowToPlay` = steps + icon legend). Random numbers are created after mount, so server and browser HTML match.
- New icons: gamepad, zap, trophy, lightbulb, skip-forward, star, backspace. `shared.tsx`: `box` exported, `Key` has `disabled`.
- Translations: all 60 UI keys in all 9 locales. Learn/guide/formula texts (22 keys) in en, ar, es, zh, ru (numbers compared with English: 0 mismatches); fr, de, pt, tr fall back to English like the other calculators (now 501 keys each). Machine-quality, native review recommended.
- Tested: `npm test` (97 pass), `npm run check:i18n`, server-side render of both games and the hub in 6 languages (no missing keys), stub-based type check (no errors in the new files). NOT tested: any click/typing/timer in a browser, touch devices, `npm run build`, real `tsc` with React types. Verify with `npm run dev`.
- Ideas not built: more games (fraction match, number sequences), daily puzzle, sound, leaderboard (needs a server = conflicts with rule 5).

## Phase 24 — 5 more global calculators (owner request: "top 5 worldwide, not duplicates, with all calculator tools")
- Real state before this phase (differs from the older prompt text): 42 published items (40 calculators + 2 games), 9 languages (en, ar, es, fr, de, pt, ru, tr, zh); es, ru, zh, ar, en have full learn/guide/formula texts; fr, de, pt, tr fall back to English for those.
- Chosen because they are high-volume global searches and not covered by any existing page (checked: percentage already has a simple discount; margin already has ROI; compound-interest only goes forward from savings): **ideal-weight** (health), **heart-rate** zones (health), **roman-numerals** (math), **break-even** (finance), **savings-goal** (finance; reverse of compound-interest: needed monthly deposit or time). Registry orders 43-47, addedAt 2026-11-30.
- Engine (src/lib/engine.ts, pure, null on invalid): `idealWeight` (Devine, Robinson, Miller, Hamwi + BMI 18.5-24.9 range; height 120-250 cm), `maxHeartRate` / `heartRateZones` (Fox 220-age, Tanaka 208-0.7*age, Karvonen when a resting rate 30-120 is given), `toRoman` / `fromRoman` / `romanParts` (1-3999, canonical form only), `breakEven` (units, revenue, target profit, profit and margin of safety), `savingsDeposit` / `savingsTime` (monthly compounding, deposits at month end, max 100 years). Bug found by the tests and fixed: break-even units returned -0 when fixed costs were 0.
- Tests (tests/newcalcs.test.mts, `npm test` = 102 pass): reference values computed independently in Python; Roman numerals checked for every number 1-3999 (round trip + total length 30000 + weighted sum 65873000 from Python); savings time checked against a month-by-month simulation and against savingsDeposit.
- UI: ui/IdealWeight.tsx, HeartRate.tsx, RomanNumerals.tsx, BreakEven.tsx, SavingsGoal.tsx (registered in ui/index.ts), all inside Field/Select/Tabs/Row so CalcTools (copy, WhatsApp, share, print, save, txt, csv) works on them like on every calculator. New icons: user, heart-pulse, roman, break-even, piggy-bank. Key prefixes: `iw.`, `hr.`, `rom.` (NOT `rn.`, which belongs to random-number), `be.`, `sg.`.
- Translations: UI + name/desc in all 9 locales; formula + learn/guide texts in en, ar, es, ru, zh (machine-quality, native review recommended).
- Tested: `npm test`, `npm run check:i18n`, every t("...") key used by the new UIs exists in all 9 files, stub-based type check of the new files. NOT tested: browser UI, `npm run build`, real `tsc` with React types, touch devices.

## Phase 25 — 3 more calculators + glowing icon tiles (owner request)
- Real state (checked in the files; the old text said otherwise in places): before this phase 47 published items = 45 calculators + 2 games (NOT 48: a grep for `status: "published"` also matches the interface line in registry.ts), 7 categories, 9 languages. After this phase: **50 published (48 calculators + 2 games)**, `npm test` = 105 pass.
- New calculators (not duplicates: checked that percentage has the simple discount, gcd-lcm has prime factors, margin has ROI): **waist-hip-ratio** (health, icon `ruler`, orders 48), **credit-card-payoff** (finance, icon `credit-card`, order 49), **scientific-notation** (math, icon `sci-notation`, order 50), addedAt 2026-11-30. New icons in Icon.tsx: `credit-card`, `sci-notation` (`ruler` already existed).
- Engine (src/lib/engine.ts, pure, null on invalid): `waistHip(waist, hip, sex, unit, height?)` (WHO 2008 limits 0.90 men / 0.85 women, `>=`; waist-to-height bands low <0.4, healthy 0.4-0.49, increased 0.5-0.59, high >=0.6 per NICE; ranges checked in cm: waist 30-250, hip 40-250, height 100-250); `cardPayoff(balance, apr, payment)` (month-by-month simulation, interest = balance x APR/12, payment at month end, null if payment <= first-month interest or more than 1200 months), `cardPayment(balance, apr, months)` (annuity formula, 1-600 months); `toScientific(x, sig?)` / `fromScientific(a, n)` (digit strings, so the decimal expansion is exact for the digits shown; sig figs 1-15; exponent limit +-300; JS toExponential rounds exact ties away from zero).
- Tests (tests/newcalcs.test.mts): reference values computed independently in Python (card simulation, annuity formula, Decimal formatting). `npm test` = 105 pass. Note: the WHO/NICE thresholds were written from memory (no network in the build sandbox): please verify them against the source before relying on the wording.
- UI: ui/WaistHip.tsx, CreditCardPayoff.tsx, SciNotation.tsx (registered in ui/index.ts). Key prefixes: `wh.`, `cc.`, `sn.` (NOT `sci.`, which already has 3 keys). SciNotation writes the exponent with Unicode superscripts (10²³), so copied/saved text stays correct, and wraps numbers in dir="ltr".
- Translations: UI + name/desc in all 9 locales; formula + learn/guide texts in en, ar, es, ru, zh; fr/de/pt/tr fall back to English for those (589 texts each now). Machine-quality, native review recommended. Merge method: a script that loads each JSON, asserts no key already exists and that the file round-trips with `indent=1, ensure_ascii=False`.
- Glowing icon tiles (explicit owner request, an exception to rule 1; palette = royal only): `IconTile` (Icon.tsx) now has class `icon-glow`; globals.css draws a soft royal halo (::after, box-shadow) that breathes by animating opacity only (cheap for 50 tiles); each tile starts at its own time (`--gd` from a hash of the icon name, same on server and browser); hover on a link or card = full halo; `prefers-reduced-motion` = static faint halo; hidden in print; stronger in dark mode. The reference site (workshop.ahmed-ashraf.com) could be fetched only as text, so the effect was NOT copied from it: it is a simple version written from the owner's description. Previewed in headless Chromium (light and dark), not in the real site.
- Tested: `npm test`, `npm run check:i18n`, every t("...") key used by the new UIs exists in all 9 files, stub-based type check (no errors in the new files). NOT tested: browser UI of the new calculators, `npm run build`, real `tsc` with React types, touch devices.

## Phase 26 — 3 more calculators (owner request: "add 3 calculators")
- State: after this phase **53 published (51 calculators + 2 games)**, `npm test` = 108 pass. Not duplicates (checked: calorie = daily calories, statistics/ratio/percentage do not do CAGR or counting).
- New: **macro-calculator** (health, icon `pie-chart`, order 51), **cagr** (finance, icon `bars-up`, order 52), **permutations-combinations** (math, icon `shuffle`, order 53), addedAt 2026-11-30. Key prefixes: `mc.`, `cg.`, `nc.`.
- Engine (src/lib/engine.ts, pure, null on invalid): `macroSplit` (4/4/9 kcal per g, percentages must add up to 100 +-0.01, 500-10000 kcal, 1-8 meals), `macroCalories`; `cagrRate`, `cagrEnd`, `cagrYears` (years up to 200 / 1000, rate > -100%); `combinatorics(n, r, repeat)` (exact BigInt returned as digit strings, n and r 0-500, no repetition needs r <= n, repetition needs n >= 1) and `bigApprox` (first digits of a long number). BigInt is written with `BigInt(...)` calls, never `1n` literals, because tsconfig target is es2017.
- Tests (tests/newcalcs.test.mts, 108 pass): reference values from Python (math.comb, math.perm, math.factorial, plain arithmetic); the three CAGR modes are cross-checked against each other; nPr = nCr x r! checked for n <= 12; 500! length (1135 digits) and first digits checked.
- UI: ui/MacroCalc.tsx (preset plans fill the 3 percentages; any edit switches to Custom), Cagr.tsx, Combinatorics.tsx (exact number with separators up to 30 digits, longer shown as first digits x 10^n with the digit count). New icons: pie-chart, bars-up, shuffle.
- Translations: UI + name/desc in all 9 locales; formula + learn/guide texts in en, ar, es, ru, zh (example numbers compared with English: 0 mismatches); fr/de/pt/tr fall back to English for those (622 texts each). Machine-quality, native review recommended.
- FIXED in Phase 27 (owner approved): convertBase in engine.ts used BigInt literals (`0n`), which TypeScript rejects with target es2017 (TS2737); now `const ZERO = BigInt(0)`. Never write `1n`-style literals in this project.
- Tested: `npm test`, `npm run check:i18n`, every t("...") key of the new UIs exists in all 9 files, stub-based type check of the new UIs and of engine.ts (the only errors are the 2 old lines above). NOT tested: browser UI, `npm run build`, real `tsc` with React types, touch devices.

## Phase 27 — build fix
- Only change: convertBase (engine.ts) no longer uses BigInt literals. Engine type check with the project target (es2017) now has 0 errors. `npm test` = 108 pass (base converter tests unchanged). `npm run build` still NOT run here (no node_modules / network): please run it once on your machine.

## Phase 28 — prompt generator fixed (owner request: regenerate the master prompt, fix anything wrong)
- `make-prompt.js` (project root) rewritten: finds the project folder even when started from the wrong folder (checks package.json, else uses the script's own folder, else prints a clear error); auto-detects the newest `functivo-phaseNN.zip` and computes the next name; reads calculators as slug + category + status (the old script looked for `id:` and had a duplicate `const ids`, so it crashed); lists all test files (the old one only read engine.test.mts); shows the export list + last 9KB of engine.ts instead of the whole file; embeds only the latest phase notes; states the delivery rule (full ZIP, no node_modules/.next/tsconfig.tsbuildinfo) and the no-BigInt-literal rule. New `MAKE-PROMPT-WINDOWS.bat`: double-click, asks the ZIP name and the number of calculators, runs the script, pauses so errors stay visible.
- Note for new tests: `npm test` runs only the files named in the `test` script of package.json; a NEW test file must be added there.
- Tested here: the script runs on Linux in the project folder, from another folder (uses its own folder) and prints the error outside a project; output checked (53 published, 9 languages, 108 tests listed). NOT tested: the .bat file on real Windows.


## Phase 29 — French (fr) learn/guide/formula/about/privacy texts (owner request: "complete what is missing")
- `locales/fr.json` now has all 1593 keys: the 622 texts that fell back to English (learn, full guide, formula, how-it-works, about, privacy, disclaimer) are translated for all 53 calculators and games. `npm run check:i18n`: `fr.json ... English-fallback texts: 0`. Machine-quality translation by Claude (native review recommended). French style: decimal comma, narrow no-break space (U+202F) for thousands, no-break space before `% : ; ? !`. Worked-example numbers are unchanged (checked against English).
- New `tests/french.test.mts` (in `npm test`; 111 tests total): every English key, no empty text, same `{placeholders}`, nothing long left in English, guide paragraphs contain French words and no common English words, and the numbers of every example/formula text match the English ones (two known exceptions documented in the test).
- Project audit: no unresolved imports, no BigInt literals, every published calculator has its UI and all `calc.<slug>.*` keys, every `t("...")` key exists. Type check with a stub of React/Next and the project target es2017 showed no real errors (only stub artifacts). `npm run build` NOT run here (no node_modules / network): run it once on your machine.
- Still English fallback for the learn/guide texts: de, pt, tr (622 keys each).


## Phase 30 — homepage layout tweaks (owner request: logo size, hero height + quick tags, categories moved up)
- `src/components/Header.tsx`: logo (`{site.name}`) font size `text-xl` (20px) → `text-[23px]`. No other change to the header.
- `src/components/Home.tsx` hero section: vertical padding `py-16` → `py-8`, tightened the inner spacing (`mt-6`→`mt-4`, trailing `mt-3`→`mt-2`) so the hero is visibly shorter and calculators are reachable with less scrolling. Added a row of 4 quick-tag links under the search box, linking directly to `/calculators/age`, `/percentage`, `/bmi`, `/loan`, reusing the existing `calc.<slug>.name` translation keys (no new i18n keys, so it already works in all 9 languages).
- `src/components/Home.tsx` section order on the homepage: **Categories** section is now first in the main column (right after the hero), followed by "Yours" (recently used, shown only when present), then "Popular" (search results), then Why/How/FAQ. Previously Categories was last. Nothing about the sections' own markup, ids, or category-click behavior changed — only their order in the JSX.
- Not tested: no `npm install`/`node_modules` available here, so this was not run in a browser, and `npm run build`/`npm test` were not run (no non-visual logic changed, so no new tests were added). Please verify visually (hero height, quick tags work and are translated correctly in RTL, categories appear first) and run `npm run build` once on your machine.

## Phase 31 — stronger icon glow (owner request: icons should look lit, like a reference site)
- The `icon-glow` effect already existed (Phase 2x) but was faint, especially in light mode. Only `src/app/globals.css` changed: thin royal ring (inset 1px), glowing icon (`drop-shadow` on the svg), stronger halo (opacity breathes 0.35 to 1 in 2s). Dark mode brighter. Under reduced motion the halo stays still at 0.85. Print: no glow. Same palette (royal only), same animation cost (opacity only). The reference page could not be viewed (the fetch returned text only), so the exact look was not copied: tune the numbers in the `.icon-glow` block if you want it softer or stronger.
- NOT tested: browser (visual check needed), `npm run build`.

## Phase 32 — 3 additional calculators (GPA, water intake, inflation)
- Actual state before this phase, checked against the uploaded ZIP: **53 published items (51 calculators + 2 games)**. After this phase: **56 published items (54 calculators + 2 games)**, 7 categories and the same 9 locales. The three slugs were checked against the actual registry; none existed.
- New calculators appended at the end of `src/calculators/registry.ts`, dated 2026-12-01: **gpa-calculator** (math, icon `award`, order 54), **water-intake** (health, icon `glass-water`, order 55), **inflation** (finance, icon `chart-up`, order 56). Added SVG paths for all three icons in `src/components/Icon.tsx`.
- Engine additions at the end of `src/lib/engine.ts`, all pure and returning `null` for invalid input: `gpaCalculator(grades, credits, scale)` (credit-weighted average; scale 4/5/10; 1-20 courses; 0..scale grade points; each course credit >0 and <=60; total credits <=600), `waterIntake(weightKg, mlPerKg)` (20-300 kg; selected factor 30/35/40 mL/kg; returns mL, liters and 250 mL cup count; explicitly a general adult planning estimate, not a medical target), `inflationEstimate(amount, annualRatePct, years)` (annual compounding; fractional years; amount >=0; rate >-100% and <=1000%; period 0-200 years; outputs future cost, today's purchasing-power equivalent and cumulative change).
- Tests appended to `tests/newcalcs.test.mts`. Reference values independently calculated with Python Decimal. Covers valid examples, zero / deflation / fractional-period logic, invalid values, bounds, overflow and negative-zero handling. `npm test`: **114 passed, 0 failed**.
- UI: `src/calculators/ui/Gpa.tsx`, `WaterIntake.tsx`, `Inflation.tsx`; registered in `src/calculators/ui/index.ts`. Uses the existing shared Field/Select/Tabs/Row/Invalid components so calculator page tools can read the inputs and results. No layout, theme, routing, advertising or currency service changes.
- Translation prefixes (checked unused before adding): `gpa.`, `wtr.`, `infl.`. Calculator name/description and all UI strings were added to all 9 locale JSON files (ar, de, en, es, fr, pt, ru, tr, zh). Formula and complete learn/guide/FAQ text were added to all locales whose current repository already carries full guide translations (en, ar, es, fr, ru, zh); de/pt/tr retain the repository's English fallback convention for formula/guide content. The existing full French translation coverage was preserved. JSON merge refused duplicate keys and rewrote using `indent=1, ensure_ascii=False`.
- Tested: `npm test` = 114 pass; `npm run check:i18n` = every locale has all required UI keys; the locale audit confirms new UI `t(...)` keys exist in each locale. Full `npm run typecheck`, `npm run build`, live browser/mobile and touch testing were **not run** because this ZIP has no `node_modules`; global `tsc` cannot resolve the project's Next.js/React dependencies. Do not claim a browser/build validation until run locally with `npm install`.


## Phase 33 — automatic calculator input memory (owner request)
- Updated only `src/calculators/ui/shared.tsx`: shared `Field`, `Select`, `TextField`, `TextArea`, and matrix `Grid` controls now restore their last entered values and save changes automatically in browser `localStorage`.
- Storage is isolated by calculator URL and stable React field identity (`fx-input:<calculator path>:<field id>`); no account, server, or external service is used. Values remain on that browser/device and can be cleared through the browser's site data controls. The field identity is independent of translated labels, so changing the site language does not change the storage key.
- Existing result bookmarks (`fx-saved`), theme, currency, and recently used calculator storage are unchanged. No existing calculator formulas, layouts, translations, or registry entries were changed.
- Tested: `npm test` = 114 pass; `npm run check:i18n` passes. `npm run typecheck` could not be completed because the supplied ZIP has no `node_modules` (React/Next/TypeScript type packages are unavailable). NOT tested: browser behavior, `npm run build`, real desktop/mobile devices.

## Phase 34 — two additional global finance calculators (owner request)
- Added **retirement** and **net-worth** as published finance calculators (orders 57-58, dated 2026-12-01). Audited the existing registry first: mortgage, loan, savings goal, compound interest, salary, inflation and credit-card payoff already exist, so these additions cover two different needs rather than duplicating those tools.
- `src/calculators/ui/Retirement.tsx`: estimates balance at retirement from current age, retirement age, current savings, monthly contribution, annual return and inflation; also reports the inflation-adjusted value in today's money, total starting savings/contributions, estimated growth, and equal monthly retirement withdrawals over a selected retirement duration. Contributions assumed at month-end; monthly compounding during accumulation. Inputs are validated; returns/inflation must be above -100%, retirement age must exceed current age, and retirement period is limited to 80 years. Clear estimate-only / not financial advice note.
- `src/calculators/ui/NetWorth.tsx`: totals six asset categories (cash, investments, property, vehicles, retirement accounts, other assets) and five liability categories (mortgage, personal/auto loans, credit cards, student loans, other debts); net worth = assets minus liabilities. Empty fields count as zero; negative/invalid values rejected; same currency is explained in the UI.
- Registered both components in `src/calculators/ui/index.ts` and `src/calculators/registry.ts`. Used existing supported icon names (`trending-up`, `wallet`). Both pages inherit existing shared calculator controls, automatic localStorage field memory, and calculator page actions (save/copy/share/print/export).
- Added all calculator names, descriptions and UI labels to all 9 locales (en, ar, es, fr, de, pt, tr, zh, ru). Full learn/guide/formula/FAQ copy is translated for en/ar/es/fr/ru/zh/de/pt/tr; remaining older optional learn/guide keys elsewhere in de/pt/tr still follow the repository's English-fallback convention.
- Tests: `npm test` = **114 pass, 0 fail**; `npm run check:i18n` passes. No node_modules in supplied project, so full `npm run typecheck` and `npm run build` cannot be run here. NOT tested: live browser rendering, responsive/mobile behavior, or actual browser persistence on device; verify after `npm install` with `npm run dev` / `npm run build`.

## Phase 35 — 3D-style football penalty game replacement (owner request)
- Replaced the original direction-picking penalty mini-game with a continuous animated football arena at the existing `soccer-penalty` route. The old `src/lib/penalty.ts` engine and `tests/penalty.test.mts` were removed; the replacement rules live in `src/lib/soccer-game.ts`, with a custom perspective renderer in `src/lib/soccer3d-renderer.ts`.
- Gameplay now features a full-body shooter, moving defenders, a diving goalkeeper, ball travel/rotation, goal-net and crossbar reactions, a perspective grass pitch, grandstands/crowd and stadium lighting. Rendering is a custom Canvas perspective scene (not a third-party WebGL engine).
- Modes: vs computer with alternating shooter/keeper turns, 10-shot challenge, and a three-stage tournament. Includes easy/normal/hard difficulty, mouse and keyboard controls, touch aiming and directional pad, generated kick/save/goal/crossbar/whistle sounds plus ambient crowd audio and a sound toggle.
- XP, points, levels, best challenge result, cups, unlocked kits and stadium themes are stored in browser `localStorage` only. No backend, account or third-party service is used for game progression.
- Added and localized the replacement UI strings across all nine supported locales (Arabic, English, Spanish, French, German, Portuguese, Turkish, Simplified Chinese and Russian), including Arabic RTL. Updated the soccer guide copy and removed the old direction-selection UI keys.
- Tests: `npm test` = **117 pass, 0 fail**; `npm run check:i18n` passes. Strict TypeScript checks for the new renderer/rules and component syntax/type checks passed using local compiler and temporary React declarations. Full Next.js build was not run because dependencies could not be installed in this environment (npm registry network unavailable). Live browser rendering and physical-device touch behavior remain unverified.

## Phase 36 — international Spanish review (owner request)
- Spanish was already present in the locale picker and routing (`es`, `/es/...`, MESSAGES import). This phase did not add a duplicate locale; it refined the existing Spanish across the full site for a broader Spanish-speaking audience.
- `src/i18n/locales/es.json` retains **all 1,810 keys** with no missing or empty values and no English fallback paragraphs. Updated region-specific wording (for example, computer-controlled play -> IA, vehicle wording, costs, and device terminology), clarified the international APR label, and polished all related game, calculator, guide, help, and metadata copy. Kept Spanish decimal comma and checked thousands grouping.
- Added `tests/spanish.test.mts` and included it in `npm test`: validates key/placeholder parity, no long English fallback paragraphs, Spanish guide wording, regional terminology, and numeric parity across formulas and worked examples. Added routing coverage for `es-ES`, `es-MX`, `es-AR` and `es-419`, all using the shared `es` locale.
- Tested: `npm test` = **125 pass, 0 fail**; `npm run check:i18n` reports `es.json` UI keys complete and 0 English-fallback texts. Full `npm run typecheck` remains unavailable because this ZIP has no `node_modules`; Next.js/React type declarations and other project dependencies are missing. Full build and live browser rendering remain unverified until dependencies are installed locally.


## Cross-device QR sharing
- The homepage alone mounts `src/components/DeviceQrShare.tsx`; it is a floating localized action that opens an accessible popup.
- `src/lib/qr-code.ts` is dynamically imported only after the visitor opens the popup. It generates QR SVG in-browser with no third-party request; the URL is read from `window.location.href` each time and refreshed on pathname/locale, `popstate`, and `hashchange` changes.
- Keep the QR copy in all locale JSON dictionaries aligned. Current supported locales: 12 total; English is the source locale.
- RTL/LTR placement uses logical `inset-inline-end`. Run `npm test` and `npm run check:i18n` after changes.


# نقطة الاستكمال التاريخية — 5 ديسمبر 2026 (بعد المرحلة 47)

هذه الإضافة أحدث من الملاحظات التاريخية أعلاه، وهي مرجع التسليم عند فتح محادثة جديدة. لا تفترض صحة أرقام المراحل القديمة عند تعارضها مع الكود الحالي.

## الوضع الفعلي
- آخر مرحلة منفذة وموثقة: **47 — تقوية حماية عمليات API الخاصة بألعاب وحسابات Brain Arena**. تقريرها: `docs/PHASE-47-ARCADE-API-CSRF-HARDENING-AR.md`.
- أصل الكود المرجعي هو هذا الأرشيف الكامل؛ لا تبدأ مشروعًا جديدًا ولا تعِد تنفيذ مرحلة 47.
- `src/app/api/arcade/auth/route.ts`: POST يتحقق من Origin وJSON؛ DELETE يتحقق من Origin فقط لدعم fetch تسجيل الخروج بلا body.
- `src/app/api/arcade/data/route.ts`: POST يتحقق من Origin وJSON. منطق اللعبة وقاعدة البيانات وRLS لم تتغير.
- `src/lib/request-security.ts` هو مكان دوال فحص Origin المشتركة. اختبارات الانحدار في `tests/arcade-online.test.mts`.
- اجتاز `npm test`: **309/309**. واجتاز `npm run check:i18n`: **3,034 مفتاحًا بكل واحدة من اللغات الـ12**. فحص الاستيرادات لـ258 ملفًا لم يجد مراجع محلية غير محلولة، وفحص صياغة الملفات الأربعة المعدلة نجح.
- فشل استعادة الاعتماديات لأن npm registry لم يكن متاحًا (`EAI_AGAIN`)، ولذلك لم يتوفر بناء Next أو فحص Typescript الكامل. لا تدّع نجاح البناء.
- الإصدار الحالي من Next.js هو **14.2.15**؛ وهو ضمن سلسلة 14.x غير المدعومة. لم تتم معالجته في المرحلة 47. راجع سياسة الدعم ونشرة الأمان الرسميتين، ثم خطط للترقية إلى Next مدعوم مع OpenNext/Cloudflare.
- أرشيف المرحلة 47 مستثنى منه `node_modules` و`.next` و`.git` والملفات المؤقتة.

## مؤشرات المصدر الحي عند الإقفال
- سجل `src/calculators/registry.ts`: **116 مدخلًا منشورًا** (113 أداة حسابية و3 عناصر ألعاب)، ولا يوجد مدخل مسودة.
- `src/seo/calculation-examples.ts`: **137 مثالًا** تغطي كل المداخل المنشورة؛ 1,644 مسارًا محليًا عبر 12 لغة.
- قاموس المصدر في `src/i18n/locales/en.json`: **3,034 مفتاحًا**، وبقية اللغات الاثنتا عشرة متطابقة حسب `npm run check:i18n`.
- المرحلة 44 أزالت ticker ودليل الأسواق العام، لكنها أبقت حاسبة قيمة الذهب و`/api/gold/quote`. أصلح README ليعكس ذلك.

## المرحلة التالية المطلوبة
الأولوية التالية هي تحديث Next.js وReact واعتماديات OpenNext/Cloudflare إلى توليفة مدعومة وقابلة لإعادة الإنتاج. استعد الاتصال أولًا، راجع التوافق، ولا تغير المسارات. راجع خصوصًا: استدعاءات `headers()` والـ`params` المتزامنة، middleware، metadata، sitemap، أدوات الصور، `[locale]`، API، Supabase، وwrangler. ثبّت النسخ في `package.json` و`package-lock.json` بدل تنزيل `latest` أثناء النشر.

## أوامر التحقق الإلزامية بعد استعادة الشبكة
`npm ci` ثم `npm test` ثم `npm run check:i18n` ثم `npm run typecheck` ثم `npm run build`، وبعدها اختبار Preview على Cloudflare للمسارات والتسجيل وتسجيل الخروج والتحديات والألعاب وأدوات الصور واللغتين ar/en على الأقل، مع مراجعة بقية اللغات الاثنتي عشرة.
