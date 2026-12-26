# ريحان رويال | RAYHAN ROYAL

متجر عطور وبخور شرقية (نسخة المعاينة).

- الموقع المنشور: https://usefrizk.github.io/rayhan-royal/
- الفرع `main` فيه نسخة الموقع الجاهزة للنشر (نتيجة `npm run build`).
- الفرع `source` فيه الكود الكامل (React + Vite + Tailwind) وملف بيانات المنتجات ودليل Google Sheet.

## تعديل المنتجات

المنتجات بتتظبط من Google Sheet منشور بصيغة CSV، والرابط بيتحط في `src/data/site.ts` (خانة `catalogUrl`).
لو الرابط فاضي، الموقع بيعرض المنتجات المدمجة في `src/data/products.ts`.
الخطوات بالتفصيل في `دليل-جوجل-شيت.md` في فرع `source`.

## تحديث الموقع

```
npm install
npm run build
```

وبعدين ارفع محتويات فولدر `dist` على فرع `main`.
رابط الميتاداتا بيتبني من `VITE_SITE_URL` في ملف `.env`، ووقت البناء ممكن تغيّره:
`VITE_SITE_URL=https://example.com/ npm run build`
