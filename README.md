# ريحان رويال | RAYHAN ROYAL

متجر عطور ومساويك (نسخة المعاينة).

- الموقع المنشور: https://usefrizk.github.io/rayhan-royal/
- الفرع `main` فيه نسخة الموقع الجاهزة للنشر (نتيجة `npm run build`).
- الفرع `source` فيه الكود الكامل (React + Vite + Tailwind) وملف بيانات المنتجات وسكريبت الطلبات ودليل Google Sheet.

## الطلبات

الطلب والتأكيد على الموقع، والواتساب للاستفسار بس. الطلبات بتتسجل في Google Sheet عن طريق Apps Script
(الكود في فرع `source` جوه `apps-script/Code.gs`)، وكل طلب بيبعت إيميل للمتجر.

## تحديث الموقع

```
npm install
npm run build
```

وبعدين ارفع محتويات فولدر `dist` على فرع `main`.
