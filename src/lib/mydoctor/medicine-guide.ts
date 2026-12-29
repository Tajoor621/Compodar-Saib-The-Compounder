import type { Product } from "./pk-search.ts";

// Both registration and composition must agree. Never infer an injection from a brand prefix.
export function specialGuide(item: Product) {
  const words = item.text.split(" ");
  if (!words.includes("thiocolchicoside")) return null;
  if (
    item.reg === "137150" &&
    words[0] === "muscorex" &&
    words.includes("injection") &&
    words.includes("im") &&
    words.includes("4mg") &&
    words.includes("2ml")
  )
    return "muscorex";
  if (
    item.reg === "138514" &&
    words[0] === "perocell" &&
    words.includes("duo") &&
    words.includes("tablet") &&
    words.includes("paracetamol") &&
    words.includes("500mg") &&
    words.includes("2mg")
  )
    return "perocell";
  return null;
}

export type Pair = readonly [string, string];
export type Lesson = { names: string[]; use: Pair; adult: Pair; child: Pair; risk: Pair };
const infection: Pair = [
  "These antibiotics treat certain bacterial infections. They do not help a cold or flu.",
  "یہ اینٹی بایوٹک کچھ بیکٹیریا کے انفیکشن کا علاج کرتی ہیں۔ نزلہ یا فلو میں فائدہ نہیں دیتیں۔",
];
export const lessons: Lesson[] = [
  {
    names: ["ceftriaxone", "cefotaxime", "ceftazidime"],
    use: [
      "A clinician may use this antibiotic for serious bacterial infections, such as pneumonia or infection of the fluid around the brain.",
      "ڈاکٹر یہ اینٹی بایوٹک نمونیا یا دماغ کے گرد جھلیوں کے انفیکشن جیسی سنگین بیماریوں کے لیے دے سکتا ہے۔",
    ],
    adult: [
      "A trained professional gives this medicine by injection. Tell them about penicillin or antibiotic allergies before treatment.",
      "یہ انجیکشن تربیت یافتہ طبی کارکن لگاتا ہے۔ پینسلین یا دوسری اینٹی بایوٹک سے الرجی پہلے بتائیں۔",
    ],
    child: [
      "A paediatric clinician must check age, weight and kidney function. Ceftriaxone needs special checks in newborns with jaundice or calcium drips.",
      "بچوں کے ڈاکٹر کو عمر، وزن اور گردوں کی کارکردگی جانچنا ہوگی۔ نومولود میں یرقان یا کیلشیم کی ڈرپ کے ساتھ سیفٹریاکسون خاص طور پر خطرناک ہو سکتی ہے۔",
    ],
    risk: [
      "Diarrhoea or pain at the injection site can occur. Get urgent help for watery or bloody diarrhoea.",
      "دست یا انجیکشن کی جگہ درد ہو سکتا ہے۔ پانی جیسے یا خون والے دست میں فوراً مدد لیں۔",
    ],
  },
  {
    names: [
      "cephalexin",
      "cefalexin",
      "cefuroxime",
      "cefpodoxime",
      "cefaclor",
      "cefadroxil",
      "cefradine",
      "cephradine",
    ],
    use: infection,
    adult: [
      "Depending on the exact drug, a doctor may prescribe it for skin, urinary or respiratory infections. Report antibiotic allergies and kidney problems.",
      "دوا کے مطابق ڈاکٹر جلد، پیشاب یا سانس کے انفیکشن میں تجویز کر سکتا ہے۔ الرجی اور گردوں کی بیماری بتائیں۔",
    ],
    child: [
      "Ask the prescriber to check the child's weight and the bottle strength. Two liquids with the same name can have different strengths.",
      "بچے کا وزن اور بوتل کی طاقت ڈاکٹر سے چیک کرائیں۔ ایک نام والی دو بوتلوں کی طاقت مختلف ہو سکتی ہے۔",
    ],
    risk: [
      "Nausea and loose stools can occur. Seek help for severe diarrhoea, swelling or a spreading rash.",
      "متلی اور دست ہو سکتے ہیں۔ شدید دست، سوجن یا پھیلتے دانوں پر مدد لیں۔",
    ],
  },
  {
    names: ["linezolid"],
    use: [
      "An antibiotic for certain serious bacterial infections, including some lung and skin infections that resist other antibiotics.",
      "کچھ شدید بیکٹیریائی انفیکشن، جیسے پھیپھڑوں یا جلد کے ایسے انفیکشن جن پر دوسری اینٹی بایوٹک اثر نہ کرے۔",
    ],
    adult: [
      "Ask the prescriber about blood tests and interactions, especially with antidepressants, tramadol and cold remedies.",
      "خون کے ٹیسٹ اور ڈپریشن، ٹراماڈول یا نزلے کی دواؤں کے ساتھ اثرات ڈاکٹر سے چیک کرائیں۔",
    ],
    child: [
      "Children need a doctor's treatment plan based on age, weight and infection.",
      "بچوں کے لیے ڈاکٹر عمر، وزن اور انفیکشن کے مطابق علاج طے کرتا ہے۔",
    ],
    risk: [
      "Nausea and headache can occur. Urgently report unusual bruising, vision changes or fever with shaking and confusion.",
      "متلی اور سر درد ہو سکتا ہے۔ نیل پڑنے، نظر بدلنے یا بخار کے ساتھ کپکپی اور الجھن پر فوری مدد لیں۔",
    ],
  },
  {
    names: ["levetiracetam"],
    use: [
      "Helps prevent seizures in epilepsy. It is not a home rescue treatment for an ongoing seizure.",
      "مرگی کے دورے روکنے میں مدد دیتی ہے۔ جاری دورہ روکنے کے لیے خود سے استعمال نہ کریں۔",
    ],
    adult: [
      "Take regularly as prescribed. Stopping suddenly may cause more seizures. Kidney problems can change the plan.",
      "نسخے کے مطابق باقاعدگی سے لیں۔ اچانک روکنے سے دورے بڑھ سکتے ہیں۔ گردوں کے مسائل بتائیں۔",
    ],
    child: [
      "A specialist matches the form and amount to age, weight and seizure type. Watch for changes in behaviour.",
      "ماہر بچے کی عمر، وزن اور دورے کی قسم دیکھ کر دوا طے کرتا ہے۔ رویے میں تبدیلی دیکھیں۔",
    ],
    risk: [
      "Sleepiness or irritability can occur. Seek urgent help for severe mood changes or thoughts of self-harm.",
      "نیند یا چڑچڑاپن ہو سکتا ہے۔ مزاج میں شدید تبدیلی یا خود کو نقصان پہنچانے کے خیال پر فوری مدد لیں۔",
    ],
  },
  {
    names: ["risperidone", "quetiapine", "olanzapine", "aripiprazole"],
    use: [
      "May help with hallucinations, confused thinking or extreme mood changes in conditions such as schizophrenia or bipolar disorder.",
      "شیزوفرینیا یا بائی پولر بیماری میں غیر حقیقی آوازیں سنائی دینے، سوچ کی الجھن یا مزاج کے شدید اتار چڑھاؤ میں مدد دے سکتی ہے۔",
    ],
    adult: [
      "A prescriber should review weight, blood sugar and movement changes. Do not start for sleep or stop suddenly on your own.",
      "ڈاکٹر سے وزن، شوگر اور جسم کی حرکات کا جائزہ لیں۔ نیند کے لیے خود سے شروع یا اچانک بند نہ کریں۔",
    ],
    child: [
      "Only a specialist can decide whether this exact medicine is appropriate for a child's age and condition.",
      "صرف ماہر طے کرے کہ بچے کی عمر اور بیماری کے لیے یہ مخصوص دوا مناسب ہے یا نہیں۔",
    ],
    risk: [
      "Drowsiness or weight changes may occur. Fever with stiff muscles and confusion needs emergency care.",
      "غنودگی یا وزن میں تبدیلی ہو سکتی ہے۔ بخار کے ساتھ پٹھوں کی اکڑن اور الجھن ایمرجنسی ہے۔",
    ],
  },
  {
    names: ["telmisartan", "valsartan", "irbesartan", "olmesartan", "candesartan"],
    use: [
      "Lowers high blood pressure by relaxing blood vessels. You may feel no different even when it works.",
      "خون کی نالیاں ڈھیلی کرکے ہائی بلڈ پریشر کم کرتی ہے۔ فائدہ ہونے پر بھی ضروری نہیں کہ فرق محسوس ہو۔",
    ],
    adult: [
      "Have blood pressure, kidney function and potassium checked. Avoid during pregnancy. Contact your doctor immediately if pregnant.",
      "بلڈ پریشر، گردے اور پوٹاشیم چیک کرائیں۔ حمل میں استعمال نہ کریں۔ حمل ہو تو فوری ڈاکٹر سے رابطہ کریں۔",
    ],
    child: [
      "Only some products are used in children. A children's doctor should confirm the medicine and monitor blood pressure.",
      "صرف کچھ اقسام بچوں میں استعمال ہوتی ہیں۔ بچوں کا ڈاکٹر دوا کی تصدیق اور بلڈ پریشر کی نگرانی کرے۔",
    ],
    risk: [
      "Dizziness can occur. Check potassium supplements, salt substitutes and anti-inflammatory pain medicines with a pharmacist.",
      "چکر آ سکتے ہیں۔ پوٹاشیم، نمک کے متبادل اور سوزش کی درد کش ادویات فارماسسٹ سے چیک کرائیں۔",
    ],
  },
  {
    names: ["artemether", "lumefantrine"],
    use: [
      "These ingredients are used in malaria treatment. Artemether with lumefantrine treats certain uncomplicated malaria infections. Fever alone cannot confirm malaria.",
      "یہ اجزا ملیریا کے علاج میں استعمال ہوتے ہیں۔ آرٹیمیتھر اور لیومیفینٹرین کا مجموعہ مخصوص غیر پیچیدہ ملیریا میں دیا جاتا ہے۔ صرف بخار سے ملیریا ثابت نہیں ہوتا۔",
    ],
    adult: [
      "Seek testing promptly. A clinician must choose a complete treatment. Do not treat suspected malaria with leftover tablets.",
      "جلد ٹیسٹ کرائیں۔ مکمل علاج ڈاکٹر سے طے کریں۔ بچی ہوئی گولیاں خود سے نہ لیں۔",
    ],
    child: [
      "A child with possible malaria needs prompt assessment and a weight-based plan. Inability to drink, seizures or unusual sleepiness are emergencies.",
      "ملیریا کے شبہ میں بچے کا فوری معائنہ اور وزن کے مطابق علاج ضروری ہے۔ پانی نہ پی سکنا، دورہ یا غیر معمولی غنودگی ایمرجنسی ہے۔",
    ],
    risk: [
      "Tell the clinician about heart rhythm problems and other medicines. Repeated vomiting can prevent treatment working and needs urgent care.",
      "دل کی بے ترتیب دھڑکن اور دوسری ادویات کا ذکر کریں۔ بار بار قے سے علاج بے اثر ہو سکتا ہے، فوری مدد لیں۔",
    ],
  },
];

export function matchingLessons(item: Product) {
  if (!item.reg) return [];
  const tokens = new Set(item.text.split(" ").map((t) => t.replace(/\.$/, "")));
  return lessons.flatMap((lesson) => {
    const names = lesson.names.filter((n) => tokens.has(n));
    return names.length ? [{ ...lesson, names }] : [];
  });
}

export function questionName(query: string) {
  return query
    .trim()
    .toLowerCase()
    .replace(/[?؟!]+$/, "")
    .trim()
    .replace(/\s+in (?:children|kids|adults)$/, "")
    .replace(
      /^(?:please (?:tell me )?|tell me about |what (?:is|are) (?:the )?(?:side effects of )?(?:uses? (?:of )?)?|what does |can (?:i|adults|children|kids) (?:use|take) |can i give (?:my (?:child|baby) )?|how (?:do i|to) (?:take|use) |is |uses? (?:of )?|side effects of |explain |مجھے |یہ دوا )+/u,
      "",
    )
    .replace(
      /\s+(?:used for|for|uses?|benefits|side effects|safe|help with|good for|for (?:kids|adults|children|babies|my child|a child|my baby)|to (?:my |a )?(?:child|baby)|kis (?:kaam|kam) (?:aati |ati |ki )?(?:hai|he)|kis liye (?:hai|he)|کس کام (?:کی |آتی )?ہے|کس لیے ہے|کا استعمال|کے فوائد|کے مضر اثرات|بچوں کے لیے)\s*$/u,
      "",
    )
    .replace(/\s+(?:used for|safe|uses?|for|used)$/, "")
    .trim();
}
