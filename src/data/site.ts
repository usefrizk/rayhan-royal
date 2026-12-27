/**
 * إعدادات المتجر، المكان الوحيد اللي محتاج تعدّل فيه بيانات العلامة والتواصل.
 */
export const site = {
  brandAr: 'ريحان رويال',
  brandLatin: 'RAYHAN ROYAL',
  brandLine: 'عطور ومساويك',

  /**
   * رقم واتساب المتجر بصيغة دولية، أرقام فقط وبدون + وبدون مسافات.
   * مثال: 201012345678
   * ⚠️ الرقم اللي تحت ده رقم مؤقت (placeholder)، لازم يتغيّر لرقم المتجر
   * قبل النشر، وإلا زر إرسال الطلب هيفضل مقفول.
   */
  whatsappNumber: '201000000000',

  currency: 'ج.م',

  /** الشريط المتحرك تحت الهيدر. سيبه فاضي وهيتشال. */
  announcement: 'الطلب والتأكيد على الموقع · توصيل لكل المحافظات · اطلب من غير تسجيل',

  /**
   * طرق الدفع اللي بتظهر للعميل في صفحة الطلب.
   * غيّر الأرقام من هنا. أي طريقة تسيب قيمتها فاضية بتتشال من الصفحة تلقائيًا.
   */
  payments: [
    // ⚠️ القيم فاضية لحد ما العميل يبعت حساب انستاباي ورقم فودافون كاش الحقيقيين.
    // أي طريقة قيمتها فاضية بتتشال من صفحة الطلب، فمافيش أرقام تجريبية بتظهر للعميل.
    { id: 'instapay', label: 'InstaPay', value: '', hint: 'تحويل فوري' },
    { id: 'vodafone', label: 'فودافون كاش', value: '', hint: 'محفظة موبايل' },
    { id: 'wallet', label: 'محفظة إلكترونية', value: '', hint: '' },
  ],

  /**
   * استقبال الطلبات: رابط Google Apps Script المنشور كـ Web App.
   * السكريبت بيسجّل الطلب في شيت «الطلبات» ويبعت إيميل للمتجر.
   * الخطوات بالتفصيل في دليل-جوجل-شيت.md (قسم الطلبات).
   * لو الرابط فاضي، الموقع مش بيبعت الطلبات، وبيقول للعميل كده بصراحة.
   */
  orders: {
    endpoint:
      (import.meta.env.VITE_ORDERS_ENDPOINT as string | undefined) ??
      'https://script.google.com/macros/s/AKfycbydG3W_NYbTD01DoMQgFPfgdwzQ4768iX_2VEo8HPLVmbSoH9Kzs2fobj-KZmV_nEM3/exec',
    /** إيميل المتجر: خطة بديلة لو إرسال الطلب وقف. */
    email: 'yrizk770@gmail.com',
  },

  /**
   * رابط Google Sheet المنشور بصيغة CSV، ده اللي بيغذّي المتجر بالمنتجات.
   * لو سيبتها فاضية، الموقع بيعرض المنتجات المدمجة في src/data/products.ts.
   * طريقة إعداد الشيت خطوة بخطوة في ملف: دليل-جوجل-شيت.md
   */
  catalogUrl:
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vT6Hf6zSaNDc7s_6K5wxv8V3ww8EOCnjfNdWGvBYeZz3blpuFQGDsM94gQvEKZdyIXgvL9hJB0N4LRz/pub?gid=0&single=true&output=csv',

  /**
   * رابط تاب «الآراء» منشور بصيغة CSV، بنفس طريقة المنتجات.
   * الأعمدة: الاسم، المدينة، التقييم، الرأي. لو فاضي أو التحميل فشل،
   * الموقع بيقول «لسه مفيش آراء» وما بيعرضش أي رأي مخترع.
   */
  reviewsUrl:
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vT6Hf6zSaNDc7s_6K5wxv8V3ww8EOCnjfNdWGvBYeZz3blpuFQGDsM94gQvEKZdyIXgvL9hJB0N4LRz/pub?gid=1073155255&single=true&output=csv',

  // اختياري: سيبه فاضي وهيتشال من الموقع تلقائيًا.
  instagram: '',
  facebook: '',
  email: '',

  /**
   * رابط الموقع بعد النشر (بيتستخدم في الميتاداتا وفي روابط المشاركة).
   * القيمة الافتراضية في ملف .env، ووقت البناء ممكن تتغيّر:
   * VITE_SITE_URL=https://example.com/ npm run build
   */
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://rayhanroyal.com/',

  // بيانات المحافظات المستخدمة في فورم الطلب.
  governorates: [
    'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية',
    'المنوفية', 'الغربية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد',
    'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف',
    'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر',
    'الوادي الجديد', 'مطروح',
  ],
} as const

/** الرقم المؤقت اللي لازم يتغيّر قبل النشر. */
export const PLACEHOLDER_WHATSAPP = '201000000000'
