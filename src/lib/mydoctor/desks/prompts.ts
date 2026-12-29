import type { DeskId } from "./types.ts";

const prompts: Record<DeskId, [string, string]> = {
  gp: [
    "When did it start? What changed today? Include any temperature reading.",
    "تکلیف کب شروع ہوئی؟ آج کیا بدلا؟ بخار ناپا ہے تو بتائیں۔",
  ],
  dermatology: [
    "Where did the rash start? Is it spreading? Mention new medicines or products.",
    "دانے کہاں شروع ہوئے؟ کیا پھیل رہے ہیں؟ نئی دوا یا کریم کا ذکر کریں۔",
  ],
  gastroenterology: [
    "Where is the pain? How often are you passing stool or urine? Can you keep fluids down?",
    "درد کہاں ہے؟ پاخانہ یا پیشاب کتنی بار آیا؟ کیا پانی پینے پر قے ہوتی ہے؟",
  ],
  neurology: [
    "When were you last feeling normal? Describe any change in balance, vision or strength.",
    "آخری بار کب طبیعت ٹھیک تھی؟ توازن، نظر یا طاقت میں تبدیلی بتائیں۔",
  ],
  cardiology: [
    "How long does each episode last? What were you doing when it began?",
    "ہر بار تکلیف کتنی دیر رہتی ہے؟ شروع ہوتے وقت آپ کیا کر رہے تھے؟",
  ],
  pulmonology_ent: [
    "How long have you had symptoms? Mention cough, fever or trouble swallowing.",
    "تکلیف کب سے ہے؟ کھانسی، بخار یا نگلنے میں مشکل بتائیں۔",
  ],
  endocrinology: [
    "Mention thirst, changes in urination and any glucose reading with units and time.",
    "پیاس، پیشاب میں تبدیلی اور شوگر کی پیمائش وقت اور یونٹ کے ساتھ بتائیں۔",
  ],
};
export function deskPrompt(id: DeskId, ur: boolean) {
  return prompts[id][ur ? 1 : 0];
}
