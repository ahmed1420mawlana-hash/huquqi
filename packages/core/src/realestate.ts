import type { Locale } from "./i18n";

/**
 * Where people most want to live in Saudi Arabia, with the price of a square metre in each city.
 *
 * `median` is the median price per m² of recorded sales (all property types) from
 * raghdan.sa's market index, built on Ministry of Justice and Real Estate General Authority
 * records up to Q3 2026. `low` and `high` are rounded ranges for cheaper outer districts and the
 * most sought-after districts. They are a guide only and must be checked before any purchase.
 */
export type ReCity = {
  key: "riyadh" | "jeddah" | "makkah" | "madinah" | "dammam" | "taif" | "abha" | "tabuk" | "buraydah";
  region: string; // ISO 3166-2 code of the region it sits in
  x: number; y: number; // position on the SaudiMap (600 × 494)
  photo: string; // Unsplash photo id (free under the Unsplash License)
  median: number; low: number; high: number; // SAR per m²
};

export const RE_CITIES: readonly ReCity[] = [
  { key: "riyadh", region: "SA-01", x: 345, y: 233, photo: "1663900108404-a05e8bf82cda", median: 3281, low: 1000, high: 12000 },
  { key: "jeddah", region: "SA-02", x: 134, y: 332, photo: "1658844239513-6c358c94b9c2", median: 2606, low: 900, high: 10000 },
  { key: "makkah", region: "SA-02", x: 157, y: 318, photo: "1707386929234-4a3f2438bc77", median: 2519, low: 800, high: 20000 },
  { key: "madinah", region: "SA-03", x: 146, y: 240, photo: "1729931421786-7bbd6c7d78f6", median: 1683, low: 600, high: 12000 },
  { key: "dammam", region: "SA-04", x: 440, y: 180, photo: "1654416419250-7f1f998b4616", median: 2560, low: 900, high: 6000 },
  { key: "taif", region: "SA-02", x: 172, y: 345, photo: "1708991872571-c5f7db8ea2da", median: 978, low: 300, high: 2500 },
  { key: "abha", region: "SA-14", x: 227, y: 432, photo: "1655911153461-d511211b6772", median: 1569, low: 500, high: 3500 },
  { key: "tabuk", region: "SA-07", x: 61, y: 120, photo: "1665955385091-7d94b6838268", median: 933, low: 300, high: 2500 },
  { key: "buraydah", region: "SA-05", x: 268, y: 183, photo: "1793345564769-7c971aa44759", median: 716, low: 250, high: 2000 },
];

/** How much people want to live in each region: 3 = most wanted. */
export const RE_DEMAND: Record<string, 1 | 2 | 3> = {
  "SA-01": 3, "SA-02": 3, "SA-04": 3,
  "SA-03": 2, "SA-14": 2, "SA-05": 2,
  "SA-06": 1, "SA-07": 1, "SA-08": 1, "SA-09": 1, "SA-10": 1, "SA-11": 1, "SA-12": 1,
};

type ReText = {
  title: string; lead: string; mapTitle: string; mapLead: string;
  legend: [string, string, string]; median: string; range: string; sar: string; tap: string;
  note: string; source: string; rulesTitle: string; startTitle: string; startLead: string; back: string;
  cities: Record<ReCity["key"], { name: string; about: string }>;
};

export const RE_TEXT: Record<Locale, ReText> = {
  bn: {
    title: "সৌদি আরবে জমি ও বাড়ির মালিকানা",
    lead: "কোথায় মানুষ থাকতে চায়, প্রতি বর্গমিটারের দাম কত, আর বিদেশিরা কীভাবে মালিক হতে পারে, সব এক জায়গায়।",
    mapTitle: "মানুষ কোথায় থাকতে চায়",
    mapLead: "রং যত গাঢ়, সেই অঞ্চলে থাকার চাহিদা তত বেশি। শহরে চাপ দিন, দাম আর ছবি দেখুন।",
    legend: ["খুব বেশি চাহিদা", "মাঝারি চাহিদা", "কম চাহিদা"],
    median: "গড় দাম", range: "কম থেকে বেশি", sar: "রিয়াল / বর্গমিটার", tap: "শহর বাছুন",
    note: "দামগুলো আনুমানিক, এলাকা ও সম্পত্তির ধরন অনুযায়ী বদলায়। কেনার আগে উকিল আসল দাম ও দলিল যাচাই করবেন।",
    source: "গড় দামের উৎস: রাগদান বাজার সূচক (বিচার মন্ত্রণালয় ও রিয়েল এস্টেট কর্তৃপক্ষের তথ্য, ২০২৬ সালের তৃতীয় প্রান্তিক পর্যন্ত)। ছবি: Unsplash।",
    rulesTitle: "বিদেশিদের মালিকানার নিয়ম",
    startTitle: "আপনার আবেদন শুরু করুন",
    startLead: "তিনটি ঘর পূরণ করুন। একজন উকিল আপনার অবস্থা দেখে উত্তর দেবেন।",
    back: "সব সেবা",
    cities: {
      riyadh: { name: "রিয়াদ", about: "রাজধানী। সবচেয়ে বেশি কাজ ও সবচেয়ে বেশি চাহিদা। উত্তরের এলাকাগুলো সবচেয়ে দামি।" },
      jeddah: { name: "জেদ্দা", about: "লোহিত সাগরের তীরে বড় বন্দর শহর, মক্কার কাছে। সমুদ্রের ধারের এলাকা দামি।" },
      makkah: { name: "মক্কা", about: "হারামের কাছে দাম অনেক বেশি। শুধু মুসলিমরা, নির্দিষ্ট নিয়মে।" },
      madinah: { name: "মদিনা", about: "মসজিদে নববীর কাছে দাম সবচেয়ে বেশি। শুধু মুসলিমরা, নির্দিষ্ট নিয়মে।" },
      dammam: { name: "দাম্মাম ও খোবার", about: "পূর্বাঞ্চল, তেল ও কোম্পানির কাজ। বাহরাইনের কাছে।" },
      taif: { name: "তায়েফ", about: "পাহাড়ি ঠান্ডা শহর, মক্কার কাছে। দাম কম।" },
      abha: { name: "আবহা", about: "দক্ষিণের সবুজ পাহাড়, গ্রীষ্মে ঠান্ডা আবহাওয়া।" },
      tabuk: { name: "তাবুক", about: "উত্তর-পশ্চিম। নিওম প্রকল্পের কারণে চাহিদা বাড়ছে। দাম কম।" },
      buraydah: { name: "বুরাইদা (কাসিম)", about: "খেজুর ও কৃষির অঞ্চল, মাঝখানে। দাম সবচেয়ে কম।" },
    },
  },
  ar: {
    title: "تملك العقارات والمنازل في السعودية",
    lead: "أين يرغب الناس في السكن، وكم سعر المتر، وكيف يتملك غير السعودي، في صفحة واحدة.",
    mapTitle: "أين يرغب الناس في السكن",
    mapLead: "كلما كان اللون أغمق كانت الرغبة في السكن بالمنطقة أكبر. اضغط على المدينة لترى السعر والصورة.",
    legend: ["رغبة عالية", "رغبة متوسطة", "رغبة أقل"],
    median: "متوسط السعر", range: "من الأدنى إلى الأعلى", sar: "ريال للمتر", tap: "اختر مدينة",
    note: "الأسعار تقريبية، وتختلف بحسب الحي ونوع العقار. يتحقق المحامي من السعر الحقيقي والصك قبل الشراء.",
    source: "مصدر متوسط الأسعار: مؤشر رغدان للسوق العقاري (من بيانات وزارة العدل والهيئة العامة للعقار حتى الربع الثالث 2026). الصور: Unsplash.",
    rulesTitle: "ضوابط تملك غير السعوديين",
    startTitle: "ابدأ طلبك",
    startLead: "املأ الخانات الثلاث، ويرد عليك محامٍ بعد دراسة حالتك.",
    back: "كل الخدمات",
    cities: {
      riyadh: { name: "الرياض", about: "العاصمة، وفيها أكثر الوظائف وأعلى طلب. أحياء الشمال هي الأغلى." },
      jeddah: { name: "جدة", about: "ميناء كبير على البحر الأحمر قريب من مكة. الأحياء القريبة من البحر أغلى." },
      makkah: { name: "مكة المكرمة", about: "الأسعار قرب الحرم مرتفعة جداً. للمسلمين فقط وبضوابط خاصة." },
      madinah: { name: "المدينة المنورة", about: "الأغلى قرب المسجد النبوي. للمسلمين فقط وبضوابط خاصة." },
      dammam: { name: "الدمام والخبر", about: "المنطقة الشرقية، عمل النفط والشركات، وقريبة من البحرين." },
      taif: { name: "الطائف", about: "مدينة جبلية باردة قريبة من مكة، وأسعارها منخفضة." },
      abha: { name: "أبها", about: "جبال الجنوب الخضراء وجو معتدل في الصيف." },
      tabuk: { name: "تبوك", about: "الشمال الغربي، والطلب يزيد بسبب مشروع نيوم، وأسعارها منخفضة." },
      buraydah: { name: "بريدة (القصيم)", about: "منطقة التمور والزراعة في الوسط، والأسعار فيها الأقل." },
    },
  },
  en: {
    title: "Owning land and a home in Saudi Arabia",
    lead: "Where people want to live, what a square metre costs, and how a non-Saudi can own, on one page.",
    mapTitle: "Where people want to live",
    mapLead: "The darker the colour, the more people want to live in that region. Tap a city to see its prices and a photo.",
    legend: ["Most wanted", "Wanted", "Less wanted"],
    median: "Median price", range: "Lowest to highest", sar: "SAR per m²", tap: "Pick a city",
    note: "Prices are approximate and change by district and property type. A lawyer checks the real price and the title deed before you buy.",
    source: "Median prices: Raghdan real-estate market index (Ministry of Justice and Real Estate General Authority records, up to Q3 2026). Photos: Unsplash.",
    rulesTitle: "Rules for non-Saudi owners",
    startTitle: "Start your request",
    startLead: "Fill in the three boxes. A lawyer looks at your situation and replies.",
    back: "All services",
    cities: {
      riyadh: { name: "Riyadh", about: "The capital, with the most jobs and the highest demand. The northern districts cost the most." },
      jeddah: { name: "Jeddah", about: "A big Red Sea port close to Makkah. Districts near the sea cost more." },
      makkah: { name: "Makkah", about: "Very high prices near the Haram. Muslims only, under special rules." },
      madinah: { name: "Madinah", about: "Highest near the Prophet's Mosque. Muslims only, under special rules." },
      dammam: { name: "Dammam & Khobar", about: "The Eastern Province: oil and company work, close to Bahrain." },
      taif: { name: "Taif", about: "A cool mountain city near Makkah, with low prices." },
      abha: { name: "Abha", about: "Green southern mountains and a mild summer." },
      tabuk: { name: "Tabuk", about: "The north-west. Demand is rising with the NEOM project. Low prices." },
      buraydah: { name: "Buraydah (Qassim)", about: "Dates and farming in the centre of the country. The lowest prices." },
    },
  },
};
