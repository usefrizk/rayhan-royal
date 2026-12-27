/**
 * المنتجات الاحتياطية (Bundled samples).
 *
 * المنتجات بتتقري من Google Sheet لو الرابط متظبط في src/data/site.ts.
 * الملف ده هو الخطة البديلة: لو الشيت مش موجود أو حصل خطأ في التحميل،
 * الموقع بيعرض المنتجات اللي هنا بدل ما يبقى فاضي.
 *
 * ⚠️ الأسماء والأسعار والملاحظات هنا نماذج مؤقتة.
 */
export type Review = {
  name: string
  rating: number
  text: string
  date: string
}

export type Product = {
  id: string
  name: string
  nameLatin?: string
  category: string
  categoryLabel: string
  price: number
  size: string
  short: string
  description: string
  notes?: { top: string[]; heart: string[]; base: string[] }
  image: string
  alt: string
  /** undefined = متوفر بدون حد. 0 = غير متوفر. */
  stock?: number
  featured?: boolean
  order?: number
  /** فاضية دايمًا في النماذج، التقييمات الحقيقية بس هي اللي تتحط هنا. */
  reviews: Review[]
}

export type Category = {
  id: string
  label: string
  blurb: string
  image: string
}

export const CATEGORY_BLURBS: Record<string, string> = {
  perfume: 'أو دو بارفان بملاحظات شرقية وحديثة',
  miswak: 'مساويك مغلّفة وعلب هدايا جاهزة',
}

export const sampleProducts: Product[] = [
  {
    id: 'royal',
    name: 'ريحان رويال',
    nameLatin: 'Rayhan Royal',
    category: 'perfume',
    categoryLabel: 'عطور',
    price: 1250,
    size: '100 مل · أو دو بارفان',
    short: 'العطر الأساسي للعلامة: عود وزعفران فوق قاعدة من المسك والعنبر.',
    description:
      'ده العطر اللي بدأت منه ريحان رويال. يفتح بزعفران وبرغموت، وبعد شوية يظهر العود والورد الطائفي، وبيقفل على مسك وعنبر وصندل. عطر دافي وواضح، مناسب للمسا والمناسبات، وبيثبت على الهدوم أكتر من الجلد.',
    notes: {
      top: ['برغموت', 'زعفران'],
      heart: ['عود', 'ورد طائفي'],
      base: ['مسك', 'عنبر', 'صندل'],
    },
    image: 'p-floral.jpg',
    alt: 'قارورة عطر ريحان رويال الزجاجية بغطاء ذهبي وسط زهور بيضاء وفانوس نحاسي',
    featured: true,
    order: 1,
    reviews: [],
  },
  {
    id: 'sharqi',
    name: 'الشرقي',
    nameLatin: 'Al Sharqi',
    category: 'perfume',
    categoryLabel: 'عطور',
    price: 1100,
    size: '100 مل · أو دو بارفان',
    short: 'دفء العود والتوابل: عطر شتوي ثقيل، بيفضل على الهدوم.',
    description:
      'عطر شرقي تقيل بمعنى الكلمة. قرفة وهيل في البداية، وعود كمبودي وصندل في القلب، وعنبر وجلد في القاعدة. رشة واحدة كفاية، وأحسن وقت ليه هو المسا والبرد.',
    notes: {
      top: ['قرفة', 'هيل'],
      heart: ['عود كمبودي', 'صندل'],
      base: ['عنبر', 'جلد'],
    },
    image: 'p-oriental.jpg',
    alt: 'قارورة عطر الشرقي بلون عسلي بغطاء أسود، وخلفها فانوس نحاسي كبير',
    featured: true,
    order: 2,
    reviews: [],
  },
  {
    id: 'zahret-lemon',
    name: 'زهرة الليمون',
    nameLatin: 'Lime Blossom',
    category: 'perfume',
    categoryLabel: 'عطور',
    price: 850,
    size: '100 مل · أو دو بارفان',
    short: 'حمضي حلو: ليمون أخضر وزهر ليمون فوق فانيلا وكراميل خفيف.',
    description:
      'عطر صيفي منعش بلمسة حلوة. ليمون أخضر وبرغموت في الأول، زهر ليمون ونيرولي في النص، وقاعدة فانيلا وكراميل خفيفة. مناسب للنهار والخروجات.',
    notes: {
      top: ['ليمون أخضر', 'برغموت'],
      heart: ['زهر الليمون', 'نيرولي'],
      base: ['فانيلا', 'كراميل'],
    },
    image: 'p-citrus.jpg',
    alt: 'قارورة عطر بغطاء أسود وأسدال ذهبية على حجر، جانبها ليمون أخضر مقطوع',
    featured: true,
    order: 3,
    reviews: [],
  },
  {
    id: 'miswak-set',
    name: 'طقم المسواك الملكي',
    nameLatin: 'Royal Miswak Set',
    category: 'miswak',
    categoryLabel: 'مساويك',
    price: 650,
    size: 'طقم كامل',
    short: 'علبة خشب محفورة فيها مساويك مغلّفة وقارورة عطر صغيرة، جاهزة كهدية.',
    description:
      'علبة خشب محفورة، جواها مجموعة مساويك مغلّفة واحدة واحدة، وقارورة عطر صغيرة من ريحان رويال. الطقم بيطلع زي ما هو، جاهز للهدية.',
    image: 'p-miswak-set.jpg',
    alt: 'علبة خشب محفورة مفتوحة فيها مساويك مغلّفة بأطراف ذهبية وقارورة عطر صغيرة جانبها',
    featured: true,
    order: 4,
    reviews: [],
  },
  {
    id: 'miswak-sticks',
    name: 'المسواك المغلّف',
    nameLatin: 'Wrapped Miswak',
    category: 'miswak',
    categoryLabel: 'مساويك',
    price: 420,
    size: '5 مساويك',
    short: 'مساويك جذور مغلّفة واحدة واحدة بأطراف ذهبية، تفضل نضيفة لحد الاستخدام.',
    description:
      'خمس مساويك جذور، مقصوصة بطول مناسب لليد، ومغلّفة واحدة واحدة عشان تفضل نضيفة في الشنطة أو في درج المكتب. الغلاف الذهبي بيتشال وقت الاستخدام.',
    image: 'p-miswak-sticks.jpg',
    alt: 'مساويك جذور مغلّفة بأطراف ذهبية مرصوصة جانب علبة خشب مفتوحة',
    order: 5,
    reviews: [],
  },
]

export const isAvailable = (product: Product) =>
  product.stock === undefined || product.stock > 0
