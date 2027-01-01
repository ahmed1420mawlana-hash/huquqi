import type { Locale } from "./i18n";

/** Admin page that finds and removes data entered while trying the site. */
export const CLEANUP_TEXT: Record<Locale, {
  tab: string; title: string; lead: string; users: string; cases: string; reviews: string; media: string; messages: string;
  none: string; confirm: string; go: string; done: string; kept: string;
}> = {
  bn: {
    tab: "পরীক্ষার ডেটা", title: "পরীক্ষার ডেটা মুছুন",
    lead: "সাইট পরীক্ষা করার সময় যা লেখা হয়েছিল (test, demo, পরীক্ষা শব্দ বা .test ঠিকানা) তা এখানে দেখানো হয়েছে। যা রাখতে চান তার টিক তুলে দিন। অ্যাডমিনদের কখনো মোছা হয় না।",
    users: "অ্যাকাউন্ট", cases: "মামলা", reviews: "মূল্যায়ন", media: "ছবি ও ভিডিও", messages: "বার্তা",
    none: "কোনো পরীক্ষার ডেটা পাওয়া যায়নি।", confirm: "আমি বুঝেছি, মুছে ফেললে আর ফেরত আনা যাবে না।",
    go: "টিক দেওয়া সব মুছুন", done: "মুছে ফেলা হয়েছে", kept: "কিছু অ্যাকাউন্ট রাখা হয়েছে, কারণ তাদের মামলা আপনি রেখেছেন।",
  },
  ar: {
    tab: "البيانات التجريبية", title: "حذف البيانات التجريبية",
    lead: "هذه ما كُتب أثناء تجربة الموقع (فيه كلمة test أو demo أو تجربة، أو بريد ينتهي بـ ‎.test). أزل العلامة عمّا تريد إبقاءه. لا يُحذف أي مدير أبداً.",
    users: "الحسابات", cases: "القضايا", reviews: "التقييمات", media: "الصور والفيديوهات", messages: "الرسائل",
    none: "لا توجد بيانات تجريبية.", confirm: "فهمت أن المحذوف لا يمكن استرجاعه.",
    go: "احذف كل ما عليه علامة", done: "تم الحذف", kept: "أُبقيت بعض الحسابات لأن لها قضايا أبقيتها.",
  },
  en: {
    tab: "Test data", title: "Remove test data",
    lead: "What was entered while trying the site (containing test, demo, or a .test address). Untick anything you want to keep. Admins are never removed.",
    users: "Accounts", cases: "Cases", reviews: "Reviews", media: "Photos & videos", messages: "Messages",
    none: "No test data found.", confirm: "I understand deleted items cannot be brought back.",
    go: "Delete everything ticked", done: "Deleted", kept: "Some accounts were kept because you kept their cases.",
  },
};
