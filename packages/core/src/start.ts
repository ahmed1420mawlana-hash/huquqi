import type { Locale } from "./i18n";

/** The "start your case" form: explain by writing or by voice, attach files, give contact details. */
type StartText = {
  title: string; lead: string;
  explain: string; explainHint: string; write: string; voice: string;
  record: string; stop: string; again: string; recording: string; recorded: string; noMic: string; voiceNote: string;
  files: string; filesHint: string;
  contact: string; name: string; nationality: string; nationalityDefault: string; phone: string; email: string; emailHint: string;
  needExplain: string; missing: string; badEmail: string;
  send: string; sending: string; codeSent: (email: string) => string; code: string; verify: string; badCode: string; rate: string; devCode: string;
};

export const START_TEXT: Record<Locale, StartText> = {
  bn: {
    title: "মামলা শুরু করুন",
    lead: "তিনটি ধাপ: আপনার কথা লিখুন বা বলুন, কাগজপত্র দিন, আর যোগাযোগের তথ্য দিন।",
    explain: "বিস্তারিত বলুন", explainHint: "কী হয়েছে, কবে, কার সাথে, আর আপনি কী চান। লিখতে না চাইলে কথা বলে রেকর্ড করুন।",
    write: "লিখে", voice: "কথা বলে (ভয়েস)",
    record: "রেকর্ড শুরু করুন", stop: "থামান", again: "আবার রেকর্ড করুন", recording: "রেকর্ড হচ্ছে…", recorded: "আপনার ভয়েস রেকর্ড হয়েছে। শুনে দেখুন।",
    noMic: "মাইক্রোফোন চালু করা যায়নি। অনুমতি দিন, অথবা লিখে জানান।", voiceNote: "ভয়েস বার্তা সংযুক্ত করা হয়েছে।",
    files: "কাগজপত্র দিন", filesHint: "যেকোনো ধরনের ফাইল: ছবি, PDF, Word, ভিডিও, অডিও, একসাথে কয়েকটি।",
    contact: "আপনার তথ্য", name: "নাম", nationality: "জাতীয়তা", nationalityDefault: "বাংলাদেশি", phone: "মোবাইল নম্বর (হোয়াটসঅ্যাপ)", email: "ইমেইল",
    emailHint: "এই ইমেইলে একটি কোড যাবে, আর উত্তরও এখানে আসবে।",
    needExplain: "লিখে বা ভয়েস রেকর্ড করে আপনার কথা জানান।", missing: "সব ঘর পূরণ করুন।", badEmail: "ইমেইল ঠিক নয়।",
    send: "পাঠান", sending: "পাঠানো হচ্ছে…", codeSent: (e) => `${e} ঠিকানায় একটি কোড পাঠানো হয়েছে।`, code: "কোড", verify: "নিশ্চিত করে পাঠান",
    badCode: "কোড ভুল বা মেয়াদ শেষ।", rate: "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।", devCode: "পরীক্ষার কোড",
  },
  ar: {
    title: "ابدأ قضيتك",
    lead: "ثلاث خطوات: اشرح بالكتابة أو بصوتك، وارفع ملفاتك، واكتب بيانات التواصل.",
    explain: "اشرح بالتفصيل", explainHint: "ماذا حدث، ومتى، ومع من، وماذا تريد. وإن لم ترد الكتابة فسجّل بصوتك.",
    write: "كتابة", voice: "تسجيل صوتي",
    record: "ابدأ التسجيل", stop: "إيقاف", again: "سجّل من جديد", recording: "جارٍ التسجيل…", recorded: "تم تسجيل صوتك، استمع إليه.",
    noMic: "تعذّر تشغيل الميكروفون. اسمح بالوصول إليه أو اكتب شرحك.", voiceNote: "مرفق تسجيل صوتي.",
    files: "ارفع الملفات", filesHint: "أي صيغة: صور، PDF، Word، فيديو، صوت، ويمكن رفع عدة ملفات معاً.",
    contact: "بياناتك", name: "الاسم", nationality: "الجنسية", nationalityDefault: "بنغلاديشي", phone: "رقم الجوال (واتساب)", email: "البريد الإلكتروني",
    emailHint: "يصلك عليه رمز التحقق، وتصلك عليه الردود.",
    needExplain: "اشرح بالكتابة أو سجّل بصوتك.", missing: "املأ كل الخانات.", badEmail: "البريد الإلكتروني غير صحيح.",
    send: "إرسال", sending: "جارٍ الإرسال…", codeSent: (e) => `أرسلنا رمزاً إلى ${e}.`, code: "الرمز", verify: "تأكيد وإرسال",
    badCode: "الرمز غير صحيح أو انتهت صلاحيته.", rate: "محاولات كثيرة، حاول بعد قليل.", devCode: "رمز التجربة",
  },
  en: {
    title: "Start your case",
    lead: "Three steps: explain in writing or by voice, upload your files, and give your contact details.",
    explain: "Explain in detail", explainHint: "What happened, when, with whom, and what you want. If you'd rather not write, record your voice.",
    write: "Write", voice: "Voice",
    record: "Start recording", stop: "Stop", again: "Record again", recording: "Recording…", recorded: "Your voice is recorded. Listen to it.",
    noMic: "The microphone could not start. Allow it, or write instead.", voiceNote: "Voice message attached.",
    files: "Upload files", filesHint: "Any format: photos, PDF, Word, video, audio. Several at once is fine.",
    contact: "Your details", name: "Name", nationality: "Nationality", nationalityDefault: "Bangladeshi", phone: "Mobile number (WhatsApp)", email: "Email",
    emailHint: "We send a code here, and our replies too.",
    needExplain: "Explain in writing or record your voice.", missing: "Fill in every box.", badEmail: "That email is not valid.",
    send: "Send", sending: "Sending…", codeSent: (e) => `We sent a code to ${e}.`, code: "Code", verify: "Confirm and send",
    badCode: "Wrong or expired code.", rate: "Too many tries. Please wait a little.", devCode: "Test code",
  },
};
