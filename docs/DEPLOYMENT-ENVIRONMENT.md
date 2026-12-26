# متغيرات البيئة قبل النشر

انسخ `.env.example` إلى `.env.local` للتطوير المحلي. لا ترفع `.env.local` أو أي قيمة سرية إلى ZIP أو Git.

## متطلبات التشغيل والنطاق

- المعاينة المحلية والاختبارات تقبل Node.js `22.16.0` أو أحدث ضمن نطاق أقل من `27`؛ إصدار `26.15.0` ما زال الإصدار المفضّل والمثبت في `.nvmrc` و`.node-version`.
- ملف نشر Cloudflare Workers ما زال يشترط Node.js `26.x` بصورة مستقلة. لا يعني نجاح المعاينة المحلية أن بناء Worker أو نشره قد تم التحقق منه.

## متغيرات النطاق

- `NEXT_PUBLIC_SITE_URL`: الأصل العام الفعلي، مثل `https://your-owned-domain.tld (مثال توضيحي فقط؛ استبدله بنطاق HTTPS تملكه فعليًا)` لكن استبدل المثال بالدومين الحقيقي. لا تضف مسارًا أو query أو fragment. هذا المتغير مطلوب في الإنتاج لتوليد روابط canonical وhreflang وSitemap.

## الحسابات (اختياري)

- `SUPABASE_URL`: عنوان مشروع Supabase.
- `SUPABASE_PUBLISHABLE_KEY`: مفتاح publishable فقط. لا تستخدم `service_role`.

يجب ضبط المتغيرين معًا أو تركهما فارغين مع تعطيل ميزات الحسابات.

## مصادر الأسواق الاختيارية

- `EIA_API_KEY`: مفتاح EIA server-side.
- `CMC_API_KEY`: مفتاح CoinMarketCap server-side.
- `CMC_PUBLIC_DISPLAY_ALLOWED=true`: لا تستخدمه إلا بعد تأكيد أن الخطة والاتفاق يسمحان بعرض بيانات CoinMarketCap علنًا على موقع المستخدمين.

## فحص بيئة الإنتاج

شغّل:

```bash
npm run check:release-env
```

يفشل الأمر عند غياب النطاق أو عدم صلاحيته أو عند إعداد متغيرات التكامل بشكل غير متسق. لا يطبع قيم المفاتيح.

## Cloudflare Workers

ملف `DEPLOY-CLOUDFLARE-WORKERS.bat` لا يثبت حزم `@latest` أثناء النشر. يجب إضافة إصدارات متوافقة ومثبتة من محول النشر وWrangler إلى `package.json` و`package-lock.json` بعد التحقق من توافقها مع إصدار Next.js المستهدف. حتى ذلك الحين، سيتوقف ملف النشر برسالة واضحة بدل تعديل الاعتماديات تلقائيًا. راجع `FUNCTIVO_NEXT16_MIGRATION.md`.
