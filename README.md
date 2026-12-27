# ريحان رويال | RAYHAN ROYAL

كود متجر عطور ومساويك (React + Vite + Tailwind، عربي RTL).

- نسخة المعاينة المنشورة: https://usefrizk.github.io/rayhan-royal/ (من الفرع `main`، وهو نتيجة البناء)
- هذا الفرع (`source`) فيه الكود الكامل.

## التشغيل

```
npm install
npm run dev      # للتطوير
npm run build    # يطلع فولدر dist الجاهز للنشر
```

## التعديل

- `src/data/site.ts`: رقم واتساب (للاستفسار)، طرق الدفع، رابط استقبال الطلبات، نص الشريط، رابط Google Sheet، المحافظات.
- `src/data/products.ts`: منتجات مدمجة تظهر لو الشيت فاضي أو مش متاح.
- `products.csv`: نموذج الشيت.
- `apps-script/Code.gs`: سكريبت استقبال الطلبات (شيت + إيميل + صور التحويل).
- `دليل-جوجل-شيت.md`: خطوات إعداد الشيت والطلبات بالعربي.

رابط الميتاداتا بيتظبط من `VITE_SITE_URL` في `.env`، ووقت البناء:
`VITE_SITE_URL=https://example.com/ npm run build`
