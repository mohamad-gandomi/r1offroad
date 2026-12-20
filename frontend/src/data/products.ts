export interface ProductVariant {
  id: string
  pccVariantId?: string
  name: string
  priceAddon: number
  description: string
  image?: string
}

export interface Product {
  id: string
  slug: string
  title: string
  subtitle: string
  category: "tent" | "furniture" | "lighting" | "recovery" | "kitchen" | "backpack" | "storage"
  categoryLabel: string
  brand: string
  basePrice: number // تومان
  discountPercent?: number
  inStock: boolean
  rating: number
  reviewsCount: number
  warranty: string
  image: string
  weightKg: number
  material: string
  dimensions: string
  specs: Record<string, string>
  features: string[]
  variants?: ProductVariant[]
  description: string
}

export const CATEGORIES = [
  { id: "all", name: "همه تجهیزات", icon: "Compass" },
  { id: "tent", name: "چادر و سایه‌بان", icon: "Tent" },
  { id: "recovery", name: "تجهیزات ریکاوری", icon: "Cable" },
  { id: "lighting", name: "روشنایی و پروژکتور", icon: "Sun" },
  { id: "kitchen", name: "یخچال و ظروف کمپ", icon: "Flame" },
  { id: "furniture", name: "میز و صندلی کمپ", icon: "Armchair" },
  { id: "backpack", name: "کیسه‌خواب و کوه‌نوردی", icon: "Backpack" },
  { id: "storage", name: "گالن و مخازن آب/سوخت", icon: "Fuel" },
]

export const PRODUCTS: Product[] = [
  {
    id: "r1-rooftop-tent-hard",
    slug: "hard-shell-rooftop-tent",
    title: "چادر سقفی هاردشل آلومینیومی آفرود R1 Pro",
    subtitle: "باز و بسته شدن جک هیدرولیکی زیر ۶۰ ثانیه، پارچه ریپ‌استاپ ضدآب ۳۰۰۰mm",
    category: "tent",
    categoryLabel: "چادر و سایه‌بان",
    brand: "R1 Offroad",
    basePrice: 58500000,
    discountPercent: 8,
    inStock: true,
    rating: 4.9,
    reviewsCount: 24,
    warranty: "۲۴ ماه گارانتی شاسی و هیدرولیک",
    image: "/images/products/rooftop-tent.webp",
    weightKg: 68,
    material: "پوسته آلومینیوم آنودایز مشکی مات + پارچه آکسفورد Rip-stop 280G",
    dimensions: "۲۱۰ × ۱۴۰ × ۳۰ سانتی‌متر (بسته)",
    specs: {
      "ظرفیت": "۲ الی ۳ بزرگسال",
      "سیستم بازشو": "جک‌های گازی استیل آلمانی",
      "تشک": "فوم طبی ۷ سانتی‌متری فشرده ضد رطوبت",
      "نردبان": "تلسکوپی آلومینیومی ۲.۳ متری",
      "مقاومت باد": "تا سرعت ۶۵ کیلومتر بر ساعت",
    },
    features: [
      "راه‌اندازی فوری زیر ۱ دقیقه بدون نیاز به میخ و طناب",
      "پوسته سخت آیرودینامیک با کمترین مقاومت باد در سرعت بالا",
      "مجهز به پشه‌بندهای تنفسی متراکم در تمامی جهات",
      "عایق کامل سرما، گرما و بارندگی شدید",
    ],
    variants: [
      { id: "black", name: "رنگ مشکی مات آفرودی", priceAddon: 0, description: "پوشش الکترواستاتیک ضدخش" },
      { id: "khaki", name: "رنگ خاکی بیابانی Desert", priceAddon: 1200000, description: "پوسته دکوراتیو خاکی متالیک" },
    ],
    description: "چادر سقفی هاردشل R1 Pro انتخابی بی‌نظیر برای علاقمندان به سفرهای آفرود و اوورلند است. با پوسته فوق‌العاده مقاوم آلومینیومی، خوابی امن، راحت و به دور از رطوبت، سنگلاخ و جانوران گزنده را در دل طبیعت تجربه خواهید کرد.",
  },
  {
    id: "r1-snatch-strap-10t",
    slug: "kinetic-recovery-snatch-strap-10t",
    title: "تسمه ریکاوری جنبشی (اسنچ استرپ) ۹ متری ۱۰ تن R1",
    subtitle: "خاصیت کشسانی ۳۰ درصدی برای خروج بدون ضربه خودرو از گل‌ولای و شن عمیق",
    category: "recovery",
    categoryLabel: "تجهیزات ریکاوری",
    brand: "R1 Offroad",
    basePrice: 3850000,
    discountPercent: 12,
    inStock: true,
    rating: 4.8,
    reviewsCount: 47,
    warranty: "۱۲ ماه ضمانت کشسانی و دوخت الیاف",
    image: "/images/products/snatch-strap.webp",
    weightKg: 3.2,
    material: "نایلون پلی‌آمید ۷.۶ با الیاف دوبل بافت کشسانی بالا",
    dimensions: "طول ۹ متر — پهنا ۷۵ میلی‌متر",
    specs: {
      "ظرفیت تحمل کشش": "۱۰,۰۰۰ کیلوگرم (۱۰ تن)",
      "میزان کشسانی الاستیک": "۳۰ الی ۳۲ درصد در حداکثر بار",
      "حلقه‌های اتصال": "مجهز به لایه محافظ چرمی ضدسایش پلی‌استر",
    },
    features: [
      "کاهش شدید شوک و تکان‌های ناگهانی به شاسی خودرو",
      "الیاف مقاوم در برابر اشعه UV، رطوبت و یخ‌زدگی",
      "همراه با کیف حمل برزنتی زیپ‌دار و تقویت‌شده",
    ],
    description: "تسمه جنبشی یا اسنچ استرپ مهم‌ترین ابزار نجات خودروهای دودیفرانسیل در ماسه‌زارها و باتلاق‌های گلی است. این تسمه با ذخیره انرژی حرکتی و تخلیه فنری آن، خودروی گیر افتاده را با کمترین فشار رها می‌سازد.",
  },
  {
    id: "r1-fridge-compressor-35l",
    slug: "portable-car-fridge-freezer-35l",
    title: "یخچال و فریزر کمپرسوردار خودرویی ۳۵ لیتری Alpicool T35",
    subtitle: "دامنه دمایی ۲۰- الی ۲۰+ درجه، عملکرد دوگانه با برق ۱۲/۲۴ ولت خودرو و ۲۲۰ ولت شهری",
    category: "kitchen",
    categoryLabel: "یخچال و ظروف کمپ",
    brand: "Alpicool",
    basePrice: 24900000,
    discountPercent: 5,
    inStock: true,
    rating: 4.9,
    reviewsCount: 31,
    warranty: "۱۸ ماه گارانتی کمپرسور و برد الکترونیکی",
    image: "/images/products/car-fridge.webp",
    weightKg: 13.5,
    material: "بدنه ABS تقویت‌شده ضدضربه و عایق پلی‌یورتان فشرده",
    dimensions: "۶۰ × ۳۶ × ۳۸ سانتی‌متر",
    specs: {
      "ظرفیت مفید": "۳۵ لیتر (معادل ۴۵ قوطی نوشیدنی)",
      "توان مصرفی": "۴۵ وات (سیستم اکو بهینه کم‌مصرف)",
      "سیستم محافظت": "قطع خودکار ۳ مرحله‌ای برای جلوگیری از خوابیدن باتری خودرو",
      "کنترل هوشمند": "نمایشگر دیجیتال لمسی + اتصال بلوتوث با اپلیکیشن موبایل",
    },
    features: [
      "انجماد سریع تا منفی ۲۰ درجه زیر صفر در کمتر از ۴۵ دقیقه",
      "تحمل زاویه شیب تا ۴۰ درجه حین حرکت در مسیرهای سنگلاخ",
      "کارکرد کاملاً سایلنت و بدون لرزش (زیر ۴۲ دسی‌بل)",
    ],
    description: "داشتن گوشت، لبنیات، میوه تازه و نوشیدنی کاملاً تگری در سفرهای چندروزه کویر و کوهستان، با این یخچال پرتابل تضمین شده است. سیستم محافظت باتری آن مانع از تخلیه باتری ماشین می‌شود.",
  },
  {
    id: "r1-compressor-dual-cylinder",
    slug: "heavy-duty-dual-cylinder-air-compressor",
    title: "پمپ باد دو سیلندر فلزی پرتابل آفرود ۱۵۰ PSI",
    subtitle: "دبی خروجی باد ۸۵ لیتر بر دقیقه، همراه با شیلنگ فنری ۸ متری و گیج دقیق",
    category: "recovery",
    categoryLabel: "تجهیزات ریکاوری",
    brand: "IronMan",
    basePrice: 6200000,
    discountPercent: 10,
    inStock: true,
    rating: 4.7,
    reviewsCount: 39,
    warranty: "۱۲ ماه تعویض قطعات",
    image: "/images/products/air-compressor.webp",
    weightKg: 6.8,
    material: "سیلندرهای تمام فلزی آلومینیوم دایکست با خنک‌کننده رادیاتوری",
    dimensions: "۳۳ × ۲۴ × ۱۵ سانتی‌متر",
    specs: {
      "حداکثر فشار": "۱۵۰ PSI (۱۰ بار)",
      "حجم باددهی": "۸۵ لیتر بر دقیقه (باد کردن تایر ۳۳ اینچ از ۱۵ تا ۳۵ PSI زیر ۲.۵ دقیقه)",
      "ولتاژ کاری": "۱۲ ولت اتصال مستقیم به سرباتری با گیره‌های تمساحی ضخیم",
    },
    features: [
      "مجهز به سیستم فیوز داخلی و قطع‌کن حرارتی خودکار",
      "پایه‌های لاستیکی لرزه‌گیر برای تثبیت روی خاک و آسفالت",
      "شیلنگ باد فنری مقاوم در برابر حرارت به طول ۸ متر با گیج دیجیتال",
    ],
    description: "کم کردن باد تایر در رمل‌های کویر امری حیاتی است و این پمپ باد قدرتمند دو سیلندر به شما اجازه می‌دهد در سریع‌ترین زمان ممکن باد تایرها را مجدداً به میزان استاندارد جاده برسانید.",
  },
  {
    id: "r1-lightbar-curved-120w",
    slug: "curved-offroad-led-lightbar-120w",
    title: "لایت‌بار منحنی آفرود ۱۲۰ وات ضدآب چیپست Cree آمریکا",
    subtitle: "ترکیب پرتو Spot دوربرد و Flood پخش‌کننده، استاندارد مقاومت آب و خاک IP68",
    category: "lighting",
    categoryLabel: "روشنایی و پروژکتور",
    brand: "R1 Offroad",
    basePrice: 5400000,
    discountPercent: 15,
    inStock: true,
    rating: 4.8,
    reviewsCount: 19,
    warranty: "۱۲ ماه ضمانت بی‌قیدوشرط نفوذ آب و سوختگی LED",
    image: "/images/products/lightbar.webp",
    weightKg: 3.5,
    material: "پوسته تمام آلومینیوم هوانوردی 6063 با لنز پلی‌کربنات نشکن",
    dimensions: "طول ۵۵ سانتی‌متر (۲۲ اینچ)",
    specs: {
      "توان مصرفی": "۱۲۰ وات واقعی با چیپ‌های پرقدرت Cree",
      "شدت روشنایی": "۱۲,۸۰۰ لومن",
      "دمای رنگ نور": "۶۰۰۰ کلوین (سفید یخی با وضوح دید بالا در شب)",
      "ولتاژ کاری": "۱۰ الی ۳۰ ولت سازگار با تمامی خودروهای سواری و سنگین",
    },
    features: [
      "پرتاب نور بالای ۶۰۰ متر برای رانندگی ایمن شبانه در بیابان و جنگل",
      "تخلیه حرارتی فوق‌العاده سریع با شیارهای پشتی خنک‌کننده",
      "همراه با دسته‌سیم رله‌دار، فیوز استاندارد و کلید کابین ضدآب",
    ],
    description: "دید کامل در شب مهم‌ترین عامل ایمنی آفرود است. طراحی منحنی این لایت‌بار زاویه پوشش دید راننده را تا ۱۲۰ درجه گسترش می‌دهد و گوشه‌های مسیر را کاملاً روشن می‌سازد.",
  },
  {
    id: "r1-camp-chair-moon",
    slug: "luxury-folding-camp-chair-moon",
    title: "صندلی کمپینگ تاشو ارگونومیک پرتابل مدل Moon Relax",
    subtitle: "تحمل وزن تا ۱۵۰ کیلوگرم، دارای جا لیوانی و پشتی بالشتک‌دار ضدتعریق",
    category: "furniture",
    categoryLabel: "میز و صندلی کمپ",
    brand: "NatureHike",
    basePrice: 2850000,
    discountPercent: 0,
    inStock: true,
    rating: 4.9,
    reviewsCount: 58,
    warranty: "گارانتی سلامت فیزیکی و فریم فلزی",
    image: "/images/products/camp-chair.webp",
    weightKg: 4.1,
    material: "فریم لوله فولادی ضدزنگ ۲۲mm و پارچه آکسفورد دوبل ۶۰۰D",
    dimensions: "۸۵ × ۵۵ × ۴۵ سانتی‌متر",
    specs: {
      "تحمل وزن": "۱۵۰ کیلوگرم واقعی",
      "زمان باز و بست": "کمتر از ۱۰ ثانیه بدون ابزار",
      "ابعاد جمع‌شده": "۹۰ × ۲۰ سانتی‌متر داخل کاور بنددار دوشی",
    },
    features: [
      "نشیمن عمیق و راحت برای ساعت‌ها استراحت بدون احساس خستگی کمر",
      "پایه‌های ضدلغزش با کفی پهن برای جلوگیری از فرورفتن در شن و گل",
      "جیب توری کناری برای نگهداری موبایل، کتاب یا فلاسک",
    ],
    description: "راحتی در کمپ با یک صندلی استاندارد تعریف می‌شود. صندلی مدل مون با فریم تقویت‌شده و روکش تنفسی، انتخابی بی‌رقیب برای دور آتش نشستن در شب‌نشینی‌های آفرود است.",
  },
  {
    id: "r1-sleeping-bag-down-15",
    slug: "snowhawk-down-sleeping-bag-minus-15",
    title: "کیسه خواب پر غاز منفی ۱۵ درجه اسنوهاک مدل Glacier 900",
    subtitle: "پر خالص غاز سفید با تراکم ۹۰/۱۰ و فیل‌پاور ۸۰۰، پارچه تنفسی ضد باد و رطوبت",
    category: "backpack",
    categoryLabel: "کیسه‌خواب و کوه‌نوردی",
    brand: "SnowHawk",
    basePrice: 8900000,
    discountPercent: 7,
    inStock: true,
    rating: 5.0,
    reviewsCount: 28,
    warranty: "اصالت کالا و تضمین کیفیت تراکم پر",
    image: "/images/products/sleeping-bag.webp",
    weightKg: 1.45,
    material: "پارچه نایلون ۲۰D ضد آب و پر غاز با تراکم ۸۰۰FP",
    dimensions: "۲۱۵ × ۸۵ × ۵۵ سانتی‌متر (مومیایی)",
    specs: {
      "دمای کامفورت (Comfort)": "منفی ۵ درجه سانتی‌گراد",
      "دمای لیمیت (Limit)": "منفی ۱۲ درجه سانتی‌گراد",
      "دمای اکستریم (Extreme)": "منفی ۲۰ درجه سانتی‌گراد",
      "زیپ": "دو طرفه YKK ژاپن با عایق ضدگیر کردن",
    },
    features: [
      "فوق‌العاده کم‌حجم هنگام جمع‌شدن داخل کیسه تراکم فشاری",
      "یقه گرمایی ضخیم دور گردن برای ممانعت از هدررفت حرارت بدن",
      "جیب داخلی زیپ‌دار برای نگهداری ساعت و گوشی موبایل",
    ],
    description: "در ارتفاعات و شب‌های سرد کویری، کیسه خواب پر اسنوهاک خوابی گرم و آرامش‌بخش را برای شما فراهم می‌کند تا روز بعد با انرژی کامل به ماجراجویی ادامه دهید.",
  },
  {
    id: "r1-jerry-can-fuel-20l",
    slug: "military-steel-jerry-can-20l",
    title: "گالن فلزی ۲۰ لیتری نظامی حمل سوخت و بنزین آفرود",
    subtitle: "ورق فولادی ضخیم با رنگ کوره‌ای ضدجرقه و درب فشاری ضامندار کاملاً بدون بو",
    category: "storage",
    categoryLabel: "گالن و مخازن آب/سوخت",
    brand: "R1 Offroad",
    basePrice: 2450000,
    discountPercent: 0,
    inStock: true,
    rating: 4.8,
    reviewsCount: 33,
    warranty: "ضمانت مادام‌العمر عدم نشتی سوخت",
    image: "/images/products/jerry-can.webp",
    weightKg: 3.9,
    material: "ورق فولادی سرد ۰.۸ میلی‌متری با رنگ پودری ضدخورندگی داخلی و خارجی",
    dimensions: "۴۷ × ۳۵ × ۱۶ سانتی‌متر",
    specs: {
      "ظرفیت": "۲۰ لیتر استاندارد ناتو",
      "درب": "قفل ضامن‌دار با واشر پلیمری مقاوم به بنزین و گازوئیل",
      "کانال هوا": "مجرای تخلیه سریع سوخت بدون پاشش و قل‌قل کردن",
    },
    features: [
      "کاملاً بدون بو حتی هنگام نگهداری در صندوق یا داخل کابین خودرو",
      "تحمل ضربات شدید، واژگونی و تغییرات فشار جوی در ارتفاعات",
      "سازگار با پایه‌های حمل گالن استاندارد روی باربند و سپر عقب آفرودی",
    ],
    description: "همراه داشتن سوخت اضافه شرط اول سفرهای آفرودی به مناطق بکر و کویری است. این گالن فلزی با استانداردهای نظامی سوخت، امنیت سفر شما را در دورافتاده‌ترین مقاصد تضمین می‌کند.",
  },
]
