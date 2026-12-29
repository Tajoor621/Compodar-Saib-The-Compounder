import type { ReactNode } from "react";
import { specialGuide, matchingLessons } from "@/lib/mydoctor/medicine-guide";
import { LIBRARY } from "@/lib/mydoctor/pharmacy";
import { hasIngredientReference, type Product } from "@/lib/mydoctor/pk-search";

function PatientLink({ name, ur }: { name: string; ur: boolean }) {
  return (
    <a
      className="block py-2 text-sm font-semibold text-primary underline"
      href={"https://medlineplus.gov/search/?query=" + encodeURIComponent(name)}
      target="_blank"
      rel="noreferrer"
    >
      {ur ? "میڈ لائن پلس پر جزو کی معلومات دیکھیں" : "Check MedlinePlus for patient information"} ↗
    </a>
  );
}

function Topic({
  title,
  children,
  alert = false,
}: {
  title: string;
  children: ReactNode;
  alert?: boolean;
}) {
  return (
    <section className={alert ? "rounded-xl bg-red-50 p-3 text-red-950" : "grid gap-1"}>
      <h4 className={alert ? "font-bold" : "font-bold text-primary"}>{title}</h4>
      {children}
    </section>
  );
}
function Thiocolchicoside({ ur, injection }: { ur: boolean; injection: boolean }) {
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  return (
    <>
      <Topic title={t("What does it help with?", "یہ کس کام آتی ہے؟")}>
        <p>
          {t(
            "Thiocolchicoside relaxes a muscle that has tightened painfully. A doctor may add it briefly for a sudden spasm linked to a spine problem, for example in the neck or lower back.",
            "تھیوکولچیکوسائیڈ درد سے اکڑے ہوئے پٹھے کو ڈھیلا کرتی ہے۔ ریڑھ کی ہڈی کے مسئلے سے گردن یا کمر کے پٹھوں میں اچانک کھچاؤ ہو تو ڈاکٹر اسے مختصر وقت کے لیے دوسرے علاج کے ساتھ دے سکتا ہے۔",
          )}
        </p>
        <p>
          {injection
            ? t(
                "IM means into a muscle. The listing describes 4 mg of medicine in 2 mL of liquid. That describes the strength, not how much you should receive.",
                "آئی ایم کا مطلب پٹھے میں انجیکشن ہے۔ فہرست کے مطابق ۲ ملی لیٹر میں ۴ ملی گرام دوا ہے۔ یہ طاقت ہے، آپ کی تجویز کردہ خوراک نہیں۔",
              )
            : t(
                "This tablet also contains paracetamol for pain. The two numbers describe separate ingredients. Do not use this combination for an ordinary fever or add Panadol, cold remedies or other paracetamol products.",
                "گولی میں درد کم کرنے کے لیے پیراسیٹامول بھی ہے۔ دونوں اعداد الگ الگ اجزا بتاتے ہیں۔ عام بخار میں یہ ملا جلا فارمولا استعمال نہ کریں۔ ساتھ پیناڈول، نزلے کی دوا یا مزید پیراسیٹامول نہ لیں۔",
              )}
        </p>
      </Topic>
      <Topic title={t("Children and teenagers", "بچے اور نوجوان")} alert>
        {t(
          "Do not give this to anyone under 16. At 16 or 17, use only if a doctor prescribed this exact product and the local leaflet permits it. Never split an adult dose for a child.",
          "۱۶ سال سے کم عمر کو یہ دوا نہ دیں۔ ۱۶ یا ۱۷ سال کی عمر میں صرف ڈاکٹر کی تجویز اور مقامی ہدایت نامے کی اجازت سے استعمال کریں۔ بچے کو بڑوں کی خوراک تقسیم کر کے نہ دیں۔",
        )}
      </Topic>
      <Topic title={t("Adults · how it is used", "بالغ افراد · طریقۂ استعمال")}>
        {injection
          ? t(
              "Only a trained health professional should give this injection. Do not inject yourself. European guidance limits this route to at most five days.",
              "صرف تربیت یافتہ طبی کارکن سے انجیکشن لگوائیں۔ خود نہ لگائیں۔ یورپی ہدایت کے مطابق انجیکشن کی حد زیادہ سے زیادہ پانچ دن ہے۔",
            )
          : t(
              "Take only as prescribed. European guidance limits oral thiocolchicoside to at most seven consecutive days. Check with the prescriber before the first tablet because it already combines two medicines.",
              "صرف نسخے کے مطابق لیں۔ یورپی ہدایت کے مطابق منہ سے لی جانے والی تھیوکولچیکوسائیڈ کی حد مسلسل سات دن ہے۔ گولی میں دو دوائیں ہیں، پہلی خوراک سے پہلے نسخہ دوبارہ چیک کرائیں۔",
            )}
        <p>
          {t(
            "These are safety limits, not a suggested course. Do not repeat for long-term pain. If a dose is missed, do not double it.",
            "یہ حفاظتی حد ہے، علاج کی تجویز نہیں۔ پرانے درد کے لیے کورس نہ دہرائیں۔ خوراک رہ جائے تو دوگنی نہ کریں۔",
          )}
        </p>
      </Topic>
      <Topic title={t("Before using it", "استعمال سے پہلے")}>
        {t(
          "Avoid in pregnancy and breastfeeding. It can damage chromosomes. French guidance requires effective contraception during treatment and for one month afterwards for women who could become pregnant, and three months afterwards for men who could father a child. Ask the prescriber before use if this affects you.",
          "حمل اور دودھ پلانے میں استعمال نہ کریں۔ یہ خلیوں کے کروموسوم کو نقصان پہنچا سکتی ہے۔ فرانسیسی ہدایت کے مطابق جن خواتین میں حمل ممکن ہو وہ علاج کے دوران اور بعد میں ایک ماہ، اور مرد جو باپ بن سکتے ہیں وہ علاج کے دوران اور بعد میں تین ماہ مؤثر مانع حمل طریقہ استعمال کریں۔ پہلے ڈاکٹر سے بات کریں۔",
        )}
      </Topic>
      <Topic title={t("Side effects and other medicines", "مضر اثرات اور دوسری دوائیں")}>
        {t(
          "Sleepiness, diarrhoea and stomach pain can occur. Avoid alcohol and do not drive if sleepy. Tell the doctor about seizures or liver disease. Serious liver injury has been reported with paracetamol or anti-inflammatory painkillers such as ibuprofen. Check all pain medicines with a pharmacist.",
          "غنودگی، دست یا پیٹ میں درد ہو سکتا ہے۔ شراب سے پرہیز کریں اور غنودگی میں گاڑی نہ چلائیں۔ مرگی یا جگر کا مسئلہ ڈاکٹر کو بتائیں۔ پیراسیٹامول یا آئیبوپروفین جیسی درد کش ادویات کے ساتھ جگر کو شدید نقصان رپورٹ ہوا ہے۔ تمام درد کش دوائیں فارماسسٹ کو دکھائیں۔",
        )}
      </Topic>
      <Topic title={t("Get help immediately", "فوراً مدد لیں")} alert>
        {t(
          "Stop and seek urgent care for yellow eyes, dark urine or persistent vomiting. Call emergency services for a seizure, facial swelling, trouble breathing or possible overdose, even if you feel well. Take the pack along.",
          "آنکھیں پیلی ہوں، پیشاب گہرا ہو یا مسلسل قے آئے تو دوا روک کر فوراً طبی مدد لیں۔ دورہ، چہرے پر سوجن، سانس میں مشکل یا زیادہ خوراک کا شبہ ہو تو طبیعت ٹھیک لگنے پر بھی ایمرجنسی کو بلائیں۔ پیک ساتھ لے جائیں۔",
        )}
      </Topic>
      <p className="text-sm">
        {t(
          "European ingredient guidance. Confirm the latest Pakistan leaflet for this specific brand.",
          "یہ یورپی ہدایات دوا کے جزو کے بارے میں ہیں۔ اس برانڈ کا تازہ پاکستانی ہدایت نامہ چیک کرائیں۔",
        )}{" "}
        <a
          className="underline"
          href="https://www.ema.europa.eu/en/medicines/human/referrals/thiocolchicoside-containing-medicines"
          target="_blank"
          rel="noreferrer"
        >
          EMA
        </a>{" "}
        ·{" "}
        <a
          className="underline"
          href={
            "https://base-donnees-publique.medicaments.gouv.fr/medicament/" +
            (injection ? "66305209" : "67136662") +
            "/extrait"
          }
          target="_blank"
          rel="noreferrer"
        >
          ANSM {injection ? "2025" : "2024"}
        </a>
      </p>
    </>
  );
}

// The patient view never copies dosing schedules from clinician cards.
const simpleUses: Record<string, [string, string]> = {
  aspirin: [
    "May help prevent blood clots in selected people or treat pain. The purpose depends on the strength and prescription.",
    "منتخب مریضوں میں خون کے لوتھڑے روکنے یا درد کے لیے دی جا سکتی ہے۔ مقصد طاقت اور نسخے پر منحصر ہے۔",
  ],
  fexofenadine: [
    "Can ease sneezing, runny nose and itchy hives caused by allergy.",
    "الرجی کی چھینک، ناک بہنے اور خارش والے ابھار کم کر سکتی ہے۔",
  ],
  folic: [
    "Helps prevent or treat folate deficiency and supports early development in pregnancy.",
    "فولیٹ کی کمی روکنے یا علاج اور حمل میں بچے کی ابتدائی نشوونما کے لیے۔",
  ],
  fluconazole: [
    "Treats certain fungal infections. A clinician should identify the infection first.",
    "کچھ فنگس والے انفیکشن کے لیے۔ پہلے ڈاکٹر سے انفیکشن کی تصدیق کرائیں۔",
  ],
  celecoxib: [
    "Can reduce joint pain and swelling from arthritis.",
    "جوڑوں کی سوزش میں درد اور سوجن کم کر سکتی ہے۔",
  ],
};
export function UsePreview({ item, ur }: { item: Product; ur: boolean }) {
  const special = specialGuide(item);
  const first = matchingLessons(item)[0];
  const card = LIBRARY.find((row) => hasIngredientReference(item, row.inn));
  const uses = special
    ? ur
      ? "ریڑھ کی ہڈی کے مسئلے سے پٹھوں کے اچانک دردناک کھچاؤ میں عارضی مدد۔ ۱۶ سال سے کم عمر کے لیے نہیں۔"
      : "Short-term relief of painful muscle spasm linked to a spine problem. Do not use under 16."
    : first
      ? first.names.join(" + ") + " · " + first.use[ur ? 1 : 0]
      : card
        ? card.inn + " · " + (simpleUses[card.id]?.[ur ? 1 : 0] ?? (ur ? card.usedUr : card.usedEn))
        : null;
  return (
    <span className="mt-2 block rounded-lg bg-bg p-3 text-sm">
      <span className="block font-semibold text-primary">
        {uses
          ? ur
            ? "جزو کا عام استعمال"
            : "What the ingredient may help with"
          : ur
            ? "پیک پر اصل جزو دیکھیں"
            : "Check the active ingredient"}
      </span>
      {uses ??
        (ur
          ? "پیک کی پشت پر Composition کی تصویر لیں۔ کمپنی کا نام کافی نہیں۔"
          : "Scan the composition panel or enter the active ingredient. A company name alone cannot identify its use.")}
      <span className="mt-1 block font-semibold text-primary underline">
        {ur ? "تفصیل اور احتیاط" : "Details and safety advice"}
      </span>
    </span>
  );
}

export function MedicineGuide({ item, ur }: { item: Product; ur: boolean }) {
  const t = (en: string, urdu: string) => (ur ? urdu : en);
  const kind = specialGuide(item);
  const extra = matchingLessons(item);
  const cards = LIBRARY.filter((row) => hasIngredientReference(item, row.inn));
  const injection = /\b(injection|injectable|infusion|intramuscular|intravenous|inj)\b/.test(
    item.text,
  );
  const age = t("Children", "بچے");
  const adult = t("Adults", "بالغ افراد");
  const use = t("What can it help with?", "یہ کس کام آتی ہے؟");
  return (
    <div className="grid gap-4 text-base leading-relaxed">
      {kind ? (
        <Thiocolchicoside ur={ur} injection={kind === "muscorex"} />
      ) : (
        <>
          {cards.length + extra.length === 0 ? (
            <Topic title={t("Let’s check the ingredient first", "پہلے دوا کا اصل جزو دیکھیں")}>
              {t(
                "I can’t safely tell what this product treats from this listing. Look for “Composition”, “Active ingredient” or “Each … contains” on the pack. Search that name with its strength or show the pack to a pharmacist. A similar name can mean a different medicine.",
                "اس اندراج سے دوا کا استعمال یقین سے معلوم نہیں ہوتا۔ پیک پر Composition، Active ingredient یا Each … contains کے بعد نام اور طاقت دیکھ کر دوبارہ تلاش کریں یا پیک فارماسسٹ کو دکھائیں۔ ملتے جلتے نام کی دوا مختلف ہو سکتی ہے۔",
              )}
            </Topic>
          ) : (
            <p className="text-sm font-semibold text-primary">
              {t(
                "These notes cover the named ingredients only. Check the full label before use.",
                "یہ معلومات صرف درج ذیل اجزا کے لیے ہیں۔ استعمال سے پہلے پورا لیبل دیکھیں۔",
              )}
            </p>
          )}
          {extra.map((lesson) => (
            <div className="grid gap-3" key={lesson.names[0]}>
              <h3 className="font-bold capitalize" dir="ltr">
                {lesson.names.join(" + ")}
              </h3>
              <Topic title={use}>{t(...lesson.use)}</Topic>
              <Topic title={adult}>{t(...lesson.adult)}</Topic>
              <Topic title={age}>{t(...lesson.child)}</Topic>
              <Topic title={t("What to watch for", "کن باتوں کا خیال رکھیں")}>
                {t(...lesson.risk)}
              </Topic>
              <PatientLink name={lesson.names.join(" ")} ur={ur} />
            </div>
          ))}
          {cards.map((row) => {
            const label = simpleUses[row.id];
            return (
              <div key={row.id} className="grid gap-3">
                <h3 dir="ltr" className="font-bold capitalize">
                  {row.inn}
                </h3>
                <Topic title={use}>{label ? t(...label) : t(row.usedEn, row.usedUr)}</Topic>
                {row.id === "paracetamol" && (
                  <p className="font-semibold">
                    {t(
                      "Never combine two products containing paracetamol. Check cold and flu products too.",
                      "پیراسیٹامول والی دو دوائیں اکٹھی نہ لیں۔ نزلہ زکام کی دوا کے اجزا بھی دیکھیں۔",
                    )}
                  </p>
                )}
                {!/[0-9۰-۹٠-٩]/.test(row.childEn + row.childUr) && (
                  <Topic title={age}>{t(row.childEn, row.childUr)}</Topic>
                )}
                <Topic title={t("Before use", "استعمال سے پہلے")}>
                  {t(row.avoidEn, row.avoidUr)}
                </Topic>
                <Topic title={t("Side effects", "مضر اثرات")}>
                  {t(row.effectsEn, row.effectsUr)}
                </Topic>
                <details className="rounded-lg bg-surface px-3">
                  <summary className="cursor-pointer py-3 font-semibold">
                    {t(
                      "Other medicines, pregnancy and storage",
                      "دوسری دوائیں، حمل اور محفوظ رکھنے کا طریقہ",
                    )}
                  </summary>
                  <div className="grid gap-3 pb-3">
                    <Topic title={t("Interactions", "دوسری دواؤں سے اثرات")}>
                      {t(row.mixEn, row.mixUr)}
                    </Topic>
                    <Topic title={t("Pregnancy and breastfeeding", "حمل اور دودھ پلانا")}>
                      {t(row.pregEn, row.pregUr)}
                    </Topic>
                    <Topic title={t("Storage", "حفاظت")}>{t(row.storeEn, row.storeUr)}</Topic>
                  </div>
                </details>
                <PatientLink name={row.inn.split(" (")[0]} ur={ur} />
              </div>
            );
          })}
          {extra.length === 0 && (
            <>
              <Topic title={adult}>
                {injection
                  ? t(
                      "Have a trained professional check the route and give the injection. Do not inject yourself based on this listing.",
                      "تربیت یافتہ طبی کارکن سے طریقہ چیک کرائیں اور انجیکشن لگوائیں۔ یہ فہرست دیکھ کر خود انجیکشن نہ لگائیں۔",
                    )
                  : t(
                      "The number on the pack is its strength. Check how much to use, when and for how long on the prescription or label. Never double a missed dose unless your care team tells you to.",
                      "پیک پر لکھی طاقت آپ کی خوراک نہیں۔ مقدار، وقت اور مدت نسخے یا لیبل سے چیک کریں۔ طبی ہدایت کے بغیر رہ جانے والی خوراک دوگنی نہ کریں۔",
                    )}
              </Topic>
              <Topic title={age}>
                {cards.some((r) => r.id === "aspirin")
                  ? t(
                      "Do not give aspirin under age 16 unless specifically prescribed by a doctor.",
                      "۱۶ سال سے کم عمر کو ڈاکٹر کی خاص ہدایت کے بغیر اسپرین نہ دیں۔",
                    )
                  : cards.some((r) => r.id === "ibuprofen")
                    ? t(
                        "Avoid ibuprofen if the child is dehydrated or has chickenpox unless a doctor directs otherwise. Ask about asthma before use.",
                        "پانی کی کمی یا چکن پاکس میں ڈاکٹر کے مشورے کے بغیر بچے کو آئیبوپروفین نہ دیں۔ دمہ ہو تو پہلے پوچھیں۔",
                      )
                    : t(
                        "Check suitability with a pharmacist using the child's age, weight and exact formulation. Never estimate a child's dose from an adult's.",
                        "بچے کی عمر، وزن اور دوا کی صحیح شکل بتا کر فارماسسٹ سے تصدیق کرائیں۔ بڑوں کی خوراک سے بچے کی مقدار کا اندازہ نہ لگائیں۔",
                      )}
                {/\b(syrup|suspension|oral liquid)\b/.test(item.text) && (
                  <p>
                    {t(
                      "For oral liquids, check the amount per mL and use an oral syringe, never a kitchen spoon.",
                      "پینے والی دوا کی فی ملی لیٹر طاقت چیک کریں اور منہ والی سرنج استعمال کریں، گھریلو چمچ نہیں۔",
                    )}
                  </p>
                )}
              </Topic>
            </>
          )}
          <Topic alert title={t("When to get emergency help", "فوری مدد کب لیں")}>
            {t(
              "Call emergency services for trouble breathing, swelling of the tongue or throat, collapse or suspected overdose. Take the pack. Do not wait for symptoms after an overdose.",
              "سانس میں دشواری، زبان یا گلے کی سوجن، بے ہوشی یا زیادہ خوراک کے شبہے پر فوراً ایمرجنسی کو بلائیں۔ پیک ساتھ لیں۔ زیادہ خوراک کے بعد علامات کا انتظار نہ کریں۔",
            )}
          </Topic>
        </>
      )}
      <p className="text-sm">
        {t(
          "Keep the original pack away from children. Check the expiry date and storage instructions. Ask a pharmacist to check the latest leaflet, any allergies and all other medicines you take.",
          "اصل پیک بچوں سے دور رکھیں۔ میعاد اور رکھنے کا طریقہ دیکھیں۔ فارماسسٹ سے تازہ ہدایت نامہ، الرجی اور دوسری دوائیں چیک کرائیں۔",
        )}
      </p>
    </div>
  );
}
