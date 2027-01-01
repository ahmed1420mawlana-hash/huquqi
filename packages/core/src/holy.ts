import type { Locale } from "./i18n";

/**
 * Owning property in Makkah and Madinah: who may own, where, what it costs, who to contact.
 *
 * Zones: the Real Estate General Authority's list published in June 2026
 * (saudiproperties.rega.gov.sa/zones). Prices: Raghdan market index (Ministry of Justice and REGA
 * sales records, 2026) and Cavendish Maxwell (Makkah apartments, Q3 2025).
 * The red circle on each city map only shows where most zones cluster; it is not a boundary.
 */
export const HOLY_CITIES = [
  {
    key: "makkah" as const,
    center: [21.4225, 39.8262] as [number, number], radius: 2200, zoom: 13,
    median: 2510, flat: 3650, high: 20928, low: 220,
    zones: {
      en: ["Jabal Omar", "Abraj Al Bait (Makkah Tower)", "Ajyad Towers", "Rou'a Al Haram Al Makki", "Masar Makkah", "Thakher Makkah", "Al Manar", "Tilal Village", "Sumou Suburb", "Makkah Zones 1–3"],
      ar: ["جبل عمر", "أبراج البيت (برج الساعة)", "أبراج أجياد", "رؤى الحرم المكي", "مسار مكة", "ذاخر مكة", "المنار", "قرية التلال", "ضاحية سمو", "نطاقات مكة 1–3"],
      bn: ["জাবাল ওমর", "আবরাজ আল-বাইত (ক্লক টাওয়ার)", "আজইয়াদ টাওয়ার", "রুআ আল-হারাম", "মাসার মক্কা", "যাখির মক্কা", "আল-মানার", "তিলাল ভিলেজ", "সুমু উপশহর", "মক্কা এলাকা ১–৩"],
    } as Record<Locale, string[]>,
  },
  {
    key: "madinah" as const,
    center: [24.4672, 39.6112] as [number, number], radius: 1800, zoom: 13,
    median: 1666, flat: null, high: 7092, low: 150,
    zones: {
      en: ["Rua Al Madinah", "Downtown Madinah", "Dar Al Hijrah", "Knowledge Economic City", "Al-Ghurrah", "Al-Mahwa", "Diyar Al-Muqarr", "Mishraf", "Madinah Zones 1–2"],
      ar: ["رؤى المدينة", "وسط المدينة", "دار الهجرة", "مدينة المعرفة الاقتصادية", "الغرّاء", "المحوى", "ديار المقر", "مشرف", "نطاقات المدينة 1–2"],
      bn: ["রুআ আল-মদিনা", "মদিনা ডাউনটাউন", "দারুল হিজরাহ", "নলেজ ইকোনমিক সিটি", "আল-গাররা", "আল-মাহওয়া", "দিয়ার আল-মুকার", "মিশরাফ", "মদিনা এলাকা ১–২"],
    } as Record<Locale, string[]>,
  },
];

/** Public-domain and openly licensed historic photos from Wikimedia Commons. */
export const HOLY_PHOTOS: { city: "makkah" | "madinah"; src: string; year: string; credit: string; page: string }[] = [
  { city: "makkah", year: "1885", credit: "C. Snouck Hurgronje · Public domain", src: "https://upload.wikimedia.org/wikipedia/commons/a/a1/SnouckKaaba.jpg", page: "https://commons.wikimedia.org/wiki/File:SnouckKaaba.jpg" },
  { city: "makkah", year: "1910", credit: "American Colony, Jerusalem · Public domain", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Saudi_Arabia_Mecca_from_the_Matson_Collection%2C_1910_%28LOC%29.jpg/960px-Saudi_Arabia_Mecca_from_the_Matson_Collection%2C_1910_%28LOC%29.jpg", page: "https://commons.wikimedia.org/wiki/File:Saudi_Arabia_Mecca_from_the_Matson_Collection,_1910_(LOC).jpg" },
  { city: "makkah", year: "1885", credit: "C. Snouck Hurgronje · Public domain", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Pan%C3%A9njoan_Mekah_ku_Haji_Gofur_%28cropped%29.jpg/960px-Pan%C3%A9njoan_Mekah_ku_Haji_Gofur_%28cropped%29.jpg", page: "https://commons.wikimedia.org/wiki/File:Pan%C3%A9njoan_Mekah_ku_Haji_Gofur_(cropped).jpg" },
  { city: "makkah", year: "1910", credit: "American Colony, Jerusalem · Public domain", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Camels_and_tents_of_pilgrims%2C_Mecca_1910.jpg/960px-Camels_and_tents_of_pilgrims%2C_Mecca_1910.jpg", page: "https://commons.wikimedia.org/wiki/File:Camels_and_tents_of_pilgrims,_Mecca_1910.jpg" },
  { city: "makkah", year: "", credit: "Wal N. · CC BY 2.0", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Jabbal_An-Nour_-_Makkah_%282241558560%29.jpg/960px-Jabbal_An-Nour_-_Makkah_%282241558560%29.jpg", page: "https://commons.wikimedia.org/wiki/File:Jabbal_An-Nour_-_Makkah_(2241558560).jpg" },
  { city: "madinah", year: "1908", credit: "J. H. Halladjian · Public domain (IWM)", src: "https://upload.wikimedia.org/wikipedia/commons/c/c0/T_E_Lawrence_and_the_Arab_Revolt_1916_-_1918_Q59693.jpg", page: "https://commons.wikimedia.org/wiki/File:T_E_Lawrence_and_the_Arab_Revolt_1916_-_1918_Q59693.jpg" },
  { city: "madinah", year: "1908", credit: "J. H. Halladjian · Public domain (IWM)", src: "https://upload.wikimedia.org/wikipedia/commons/3/38/T_E_Lawrence_and_the_Arab_Revolt_1916_-_1918_Q58757.jpg", page: "https://commons.wikimedia.org/wiki/File:T_E_Lawrence_and_the_Arab_Revolt_1916_-_1918_Q58757.jpg" },
  { city: "madinah", year: "1908", credit: "J. H. Halladjian · Public domain (IWM)", src: "https://upload.wikimedia.org/wikipedia/commons/6/6b/T_E_Lawrence_and_the_Arab_Revolt_1916_-_1918_Q59694.jpg", page: "https://commons.wikimedia.org/wiki/File:T_E_Lawrence_and_the_Arab_Revolt_1916_-_1918_Q59694.jpg" },
  { city: "madinah", year: "1908", credit: "J. H. Halladjian · Public domain (IWM)", src: "https://upload.wikimedia.org/wikipedia/commons/c/ce/T_E_Lawrence_and_the_Arab_Revolt_1916_-_1918_Q59692.jpg", page: "https://commons.wikimedia.org/wiki/File:T_E_Lawrence_and_the_Arab_Revolt_1916_-_1918_Q59692.jpg" },
  { city: "madinah", year: "< 1900", credit: "Public domain", src: "https://upload.wikimedia.org/wikipedia/commons/7/70/Qubaorig.jpg", page: "https://commons.wikimedia.org/wiki/File:Qubaorig.jpg" },
  { city: "madinah", year: "", credit: "Adiput · Public domain", src: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/Mount_Uhud.JPG/960px-Mount_Uhud.JPG", page: "https://commons.wikimedia.org/wiki/File:Mount_Uhud.JPG" },
];

type HolyText = {
  title: string; lead: string; back: string;
  whoTitle: string; who: { h: string; p: string; ok: boolean }[];
  zonesTitle: string; zonesLead: string; mapNote: string; officialMap: string;
  pricesTitle: string; median: string; flat: string; highest: string; lowest: string; sar: string; noFlat: string; priceNote: string;
  contactTitle: string; contactLead: string; contacts: { name: string; about: string }[];
  virtuesTitle: string; oldTitle: string; oldLead: string;
  city: Record<"makkah" | "madinah", string>;
  highestWhere: Record<"makkah" | "madinah", string>;
  photo: string[]; // captions, same order as HOLY_PHOTOS
};

export const HOLY_TEXT: Record<Locale, HolyText> = {
  bn: {
    title: "মক্কা ও মদিনায় সম্পত্তির মালিকানা",
    lead: "এই দুই পবিত্র শহরে শুধু মুসলিমরা, আর শুধু নির্দিষ্ট এলাকায় সম্পত্তি কিনতে পারেন। কে পারেন, কোথায়, দাম কত, সব এখানে।",
    back: "জমি ও বাড়ির পাতা",
    whoTitle: "কে কিনতে পারেন?",
    who: [
      { h: "সাধারণ ইকামাধারী (মুসলিম)", p: "শুধু লাল এলাকার ভেতরে। অন্য শহরে যে \"এলাকার বাইরে একটি বাড়ি\" কেনার সুযোগ আছে, মক্কা-মদিনায় তা নেই।", ok: true },
      { h: "প্রিমিয়াম ইকামাধারী (মুসলিম)", p: "লাল এলাকার ভেতরে কিনতে পারেন। প্রিমিয়াম ইকামার নিয়মে নির্দিষ্ট সময়ের জন্য ব্যবহারের অধিকারও (ইনতিফা) পান।", ok: true },
      { h: "সৌদির বাইরে থাকেন (মুসলিম)", p: "শুধু লাল এলাকায়। লাগবে ডিজিটাল পরিচয়, সৌদি ব্যাংক হিসাব ও সৌদি মোবাইল নম্বর।", ok: true },
      { h: "অমুসলিম", p: "মক্কা ও মদিনায় কোনোভাবেই মালিক হতে পারবেন না।", ok: false },
    ],
    zonesTitle: "অনুমোদিত এলাকা (লাল)",
    zonesLead: "রিয়েল এস্টেট কর্তৃপক্ষ জুন ২০২৬-এ এই এলাকাগুলোর নাম প্রকাশ করেছে। বেশিরভাগ হারামের আশপাশে।",
    mapNote: "লাল বৃত্ত দেখায় বেশিরভাগ এলাকা কোথায়। এটা সঠিক সীমানা নয়।",
    officialMap: "সঠিক সীমানা: সরকারি মানচিত্র",
    pricesTitle: "ফ্ল্যাট ও জমির দাম",
    median: "গড় দাম (সব বিক্রি)", flat: "ফ্ল্যাটের গড় দাম", highest: "সবচেয়ে দামি এলাকা", lowest: "সবচেয়ে সস্তা এলাকা", sar: "রিয়াল / বর্গমিটার",
    noFlat: "আলাদা হিসাব নেই",
    priceNote: "হারামের একদম কাছে ফ্ল্যাটের দাম বর্গমিটারে ১০,০০০ রিয়ালের বেশি, আর প্রকল্পে দাম ঠিক করে নির্মাতা প্রতিষ্ঠান। কেনার আগে উকিল যাচাই করবেন।",
    contactTitle: "কোথায় যোগাযোগ করবেন",
    contactLead: "শুধু নাম দেওয়া হলো। সরকারি প্ল্যাটফর্ম বা প্রতিষ্ঠানের নিজের ওয়েবসাইট থেকে যোগাযোগ করুন, আর শুধু লাইসেন্সধারী (\"ফাল\" লাইসেন্স) দালালের সাথে কাজ করুন।",
    contacts: [
      { name: "রিয়েল এস্টেট সাধারণ কর্তৃপক্ষ (REGA)", about: "বিদেশিদের মালিকানার আবেদন ও অনুমোদিত এলাকার মানচিত্র।" },
      { name: "রিয়েল এস্টেট রেজিস্ট্রি (السجل العقاري)", about: "দলিল নিবন্ধন। নিবন্ধন ছাড়া মালিকানা বৈধ নয়।" },
      { name: "বিচার মন্ত্রণালয় (নাজিজ)", about: "দলিল যাচাই ও হস্তান্তর।" },
      { name: "জাবাল ওমর ডেভেলপমেন্ট কোম্পানি", about: "মক্কা: জাবাল ওমর প্রকল্প, হারামের পাশে।" },
      { name: "উম্মুল কুরা ডেভেলপমেন্ট কোম্পানি", about: "মক্কা: মাসার প্রকল্প।" },
      { name: "রুআ আল-হারাম আল-মাক্কি কোম্পানি", about: "মক্কা: হারামের পূর্ব দিকের প্রকল্প।" },
      { name: "যাখির ডেভেলপমেন্ট কোম্পানি", about: "মক্কা: যাখির মক্কা প্রকল্প।" },
      { name: "রুআ আল-মদিনা হোল্ডিং কোম্পানি", about: "মদিনা: মসজিদে নববীর পূর্ব দিকের প্রকল্প।" },
      { name: "নলেজ ইকোনমিক সিটি কোম্পানি", about: "মদিনা: নলেজ ইকোনমিক সিটি।" },
    ],
    virtuesTitle: "কুরআন ও হাদিসে মক্কা ও মদিনা",
    oldTitle: "পুরোনো দিনের মক্কা ও মদিনা",
    oldLead: "একশো বছরেরও বেশি আগের ছবি।",
    city: { makkah: "মক্কা", madinah: "মদিনা" },
    highestWhere: { makkah: "আজইয়াদ (হারামের পাশে)", madinah: "আল-জামাওয়াত (আকিক)" },
    photo: ["কাবা শরিফ, ১৮৮৫", "উপর থেকে কাবা ও মসজিদুল হারাম, ১৯১০", "মক্কা শহর, ১৮৮৫", "হাজিদের তাঁবু ও উট, ১৯১০", "জাবালে নূর, হেরা গুহার পাহাড়", "মদিনা শহর, ১৯০৮", "মসজিদে নববী, ১৯০৮", "মসজিদে নববী, ১৯০৮", "হেজাজ রেলওয়ের মদিনা স্টেশন, ১৯০৮", "পুরোনো কুবা মসজিদ", "উহুদ পাহাড়"],
  },
  ar: {
    title: "التملك في مكة المكرمة والمدينة المنورة",
    lead: "يتملك غير السعودي في المدينتين إذا كان مسلماً، وداخل النطاقات المحددة فقط. هنا من يحق له، وأين، وكم الأسعار.",
    back: "صفحة تملك العقارات",
    whoTitle: "من يحق له التملك؟",
    who: [
      { h: "المقيم إقامة عادية (مسلم)", p: "داخل النطاقات الحمراء فقط. ولا يشمله هنا حق تملك منزل واحد خارج النطاق المتاح له في بقية المدن.", ok: true },
      { h: "حامل الإقامة المميزة (مسلم)", p: "يتملك داخل النطاقات الحمراء، وله وفق نظام الإقامة المميزة حق الانتفاع لمدة محددة.", ok: true },
      { h: "غير المقيم (مسلم)", p: "داخل النطاقات فقط، بعد تفعيل الهوية الرقمية وفتح حساب بنكي سعودي ورقم جوال سعودي.", ok: true },
      { h: "غير المسلم", p: "لا يحق له التملك في مكة المكرمة ولا المدينة المنورة.", ok: false },
    ],
    zonesTitle: "النطاقات المسموحة (بالأحمر)",
    zonesLead: "أعلنتها الهيئة العامة للعقار في يونيو 2026، وأغلبها حول الحرمين.",
    mapNote: "الدائرة الحمراء توضح أين تتركز أغلب النطاقات، وليست حدوداً دقيقة.",
    officialMap: "الحدود الدقيقة: الخريطة الرسمية",
    pricesTitle: "أسعار الشقق والعقار",
    median: "متوسط السعر (كل الصفقات)", flat: "متوسط سعر الشقق", highest: "أغلى حي", lowest: "أرخص حي", sar: "ريال للمتر",
    noFlat: "لا يوجد رقم منفصل",
    priceNote: "الشقق الملاصقة للحرم يزيد سعر المتر فيها عن 10,000 ريال، وفي المشاريع يحدد المطور السعر. يتحقق المحامي قبل الشراء.",
    contactTitle: "جهات يمكنك التواصل معها",
    contactLead: "الأسماء فقط. تواصل من خلال المنصات الرسمية أو مواقع الجهات نفسها، ولا تتعامل إلا مع وسيط مرخص (رخصة فال).",
    contacts: [
      { name: "الهيئة العامة للعقار", about: "طلبات تملك غير السعوديين وخريطة النطاقات المعتمدة." },
      { name: "السجل العقاري", about: "تسجيل الصكوك، ولا يصح التملك إلا بعد التسجيل." },
      { name: "وزارة العدل (ناجز)", about: "التحقق من الصكوك ونقل الملكية." },
      { name: "شركة جبل عمر للتطوير", about: "مكة: مشروع جبل عمر المجاور للحرم." },
      { name: "شركة أم القرى للتنمية والإعمار", about: "مكة: مشروع مسار." },
      { name: "شركة رؤى الحرم المكي", about: "مكة: المشروع شرق المسجد الحرام." },
      { name: "شركة ذاخر للتطوير", about: "مكة: مشروع ذاخر مكة." },
      { name: "شركة رؤى المدينة القابضة", about: "المدينة: المشروع شرق المسجد النبوي." },
      { name: "شركة مدينة المعرفة الاقتصادية", about: "المدينة: مدينة المعرفة الاقتصادية." },
    ],
    virtuesTitle: "من فضائل مكة والمدينة",
    oldTitle: "مكة والمدينة قديماً",
    oldLead: "صور يزيد عمر أغلبها على مئة عام.",
    city: { makkah: "مكة المكرمة", madinah: "المدينة المنورة" },
    highestWhere: { makkah: "أجياد (بجوار الحرم)", madinah: "الجماوات (العقيق)" },
    photo: ["الكعبة المشرفة، 1885", "الكعبة والمسجد الحرام من أعلى، 1910", "مكة المكرمة، 1885", "خيام الحجاج وإبلهم، 1910", "جبل النور وفيه غار حراء", "المدينة المنورة، 1908", "المسجد النبوي، 1908", "المسجد النبوي، 1908", "محطة سكة حديد الحجاز في المدينة، 1908", "مسجد قباء قديماً", "جبل أحد"],
  },
  en: {
    title: "Owning property in Makkah & Madinah",
    lead: "In these two cities a non-Saudi may own only if Muslim, and only inside set zones. Who may own, where, and what it costs.",
    back: "Property page",
    whoTitle: "Who may own?",
    who: [
      { h: "Ordinary resident (Muslim)", p: "Inside the red zones only. The right to one home outside the zones, open in other cities, does not apply here.", ok: true },
      { h: "Premium Residency holder (Muslim)", p: "May own inside the red zones, and under the Premium Residency rules has a right of use for a set period.", ok: true },
      { h: "Non-resident (Muslim)", p: "Inside the zones only, after activating a digital ID and opening a Saudi bank account and phone number.", ok: true },
      { h: "Non-Muslim", p: "May not own in Makkah or Madinah.", ok: false },
    ],
    zonesTitle: "Permitted zones (red)",
    zonesLead: "Announced by the Real Estate General Authority in June 2026. Most lie around the two Holy Mosques.",
    mapNote: "The red circle shows where most zones cluster. It is not an exact boundary.",
    officialMap: "Exact boundaries: the official map",
    pricesTitle: "Apartment and property prices",
    median: "Median price (all sales)", flat: "Average apartment price", highest: "Most expensive district", lowest: "Cheapest district", sar: "SAR per m²",
    noFlat: "No separate figure",
    priceNote: "Flats right next to the Haram cost over SAR 10,000 per m², and in the projects the developer sets the price. A lawyer checks before you buy.",
    contactTitle: "Who you can contact",
    contactLead: "Names only. Reach them through the official platforms or their own websites, and deal only with a licensed broker (FAL licence).",
    contacts: [
      { name: "Real Estate General Authority (REGA)", about: "Applications by non-Saudis and the map of approved zones." },
      { name: "Real Estate Registry", about: "Title registration. Ownership is valid only once registered." },
      { name: "Ministry of Justice (Najiz)", about: "Checking title deeds and transfers." },
      { name: "Jabal Omar Development Company", about: "Makkah: the Jabal Omar project next to the Haram." },
      { name: "Umm Al Qura for Development & Construction", about: "Makkah: the Masar project." },
      { name: "Rou'a Al Haram Al Makki Company", about: "Makkah: the project east of the Grand Mosque." },
      { name: "Thakher Development Company", about: "Makkah: the Thakher Makkah project." },
      { name: "Rua Al Madinah Holding", about: "Madinah: the project east of the Prophet's Mosque." },
      { name: "Knowledge Economic City Company", about: "Madinah: Knowledge Economic City." },
    ],
    virtuesTitle: "Makkah and Madinah in the Qur'an and Sunnah",
    oldTitle: "Makkah and Madinah in the past",
    oldLead: "Most of these photos are over a hundred years old.",
    city: { makkah: "Makkah", madinah: "Madinah" },
    highestWhere: { makkah: "Ajyad (beside the Haram)", madinah: "Al-Jamawat (Al-Aqiq)" },
    photo: ["The Kaaba, 1885", "The Kaaba and the Grand Mosque from above, 1910", "Makkah, 1885", "Pilgrims' tents and camels, 1910", "Jabal al-Nour, the mountain of the Cave of Hira", "Madinah, 1908", "The Prophet's Mosque, 1908", "The Prophet's Mosque, 1908", "The Hejaz Railway station in Madinah, 1908", "The old Quba Mosque", "Mount Uhud"],
  },
};
