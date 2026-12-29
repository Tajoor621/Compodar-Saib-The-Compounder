import { loadMedicineIndex } from "@/lib/mydoctor/medicine-index";
import { useEffect, useMemo, useState } from "react";
import { findProducts, type Product } from "@/lib/mydoctor/pk-search";
import { MedicineGuide, UsePreview } from "./medicine-guide";
import { questionName } from "@/lib/mydoctor/medicine-guide";
import { medicineWarning } from "@/lib/mydoctor/drug-info";
import { detectIdentifiers } from "@/lib/mydoctor/safety";
import type { Lang } from "@/lib/mydoctor/types";

export function PakistanDirectory({ query, lang }: { query: string; lang: Lang }) {
  const ur = lang === "ur";
  const [rows, setRows] = useState<Product[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadMedicineIndex()
      .then((data) => {
        if (active) setRows(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  const name = questionName(query);
  const hits = useMemo(
    () => (rows && !detectIdentifiers(query) ? findProducts(rows, name) : []),
    [rows, query, name],
  );
  const warning = medicineWarning(query);
  if (warning)
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-950">
        {warning[lang]}
      </p>
    );
  if (detectIdentifiers(query))
    return <p role="alert">{ur ? "ذاتی معلومات ہٹا دیں۔" : "Please remove personal details."}</p>;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-lg font-semibold text-primary">
        {ur ? "پاکستان کی ادویات" : "Pakistan medicine index"}
      </h2>
      <p className="text-sm">
        {ur
          ? "پیک پر لکھا نام، جزو یا مکمل رجسٹریشن نمبر درج کریں۔"
          : "Enter the printed name, ingredient or full registration number above."}
      </p>
      <p role="status" className="my-2 text-sm font-semibold">
        {failed
          ? ur
            ? "فہرست دستیاب نہیں، انٹرنیٹ کے ساتھ دوبارہ کھولیں۔"
            : "Index unavailable. Reopen with a connection."
          : !rows
            ? ur
              ? "فہرست کھل رہی ہے"
              : "Loading index…"
            : name.length < 3
              ? ur
                ? rows.length + " اندراجات · کم از کم تین حروف"
                : rows.length.toLocaleString("en") + " records · Type at least three characters"
              : hits.length
                ? ur
                  ? hits.length + " ممکنہ نتائج"
                  : hits.length === 1
                    ? "1 possible result"
                    : hits.length + " possible results"
                : ur
                  ? "نتیجہ نہیں ملا۔ ہجے اور نمبر چیک کریں، فارماسسٹ کو پیک دکھائیں۔"
                  : "No listing found. Check spelling and leading zeros. Show the pack to a pharmacist."}
      </p>
      {hits.length > 0 && <Results key={query} hits={hits} ur={ur} />}
      <p className="mt-3 text-sm text-muted">
        {ur
          ? "یہ پرانی فہرستیں ہیں۔ موجودہ رجسٹریشن، اصلیت یا خوراک کی تصدیق نہیں۔"
          : "Historical listings cannot verify current registration, authenticity or a dose."}
      </p>
      <div className="flex flex-wrap gap-x-4 text-sm font-semibold text-primary underline">
        <a
          className="py-3"
          href="https://eapp.dra.gov.pk/WebProductIndex.php"
          target="_blank"
          rel="noreferrer"
        >
          {ur ? "ڈریپ رجسٹری" : "DRAP register"}
        </a>
        <a
          className="py-3"
          href="https://www.dra.gov.pk/category/safety_info/product_recalls/recall_alerts/"
          target="_blank"
          rel="noreferrer"
        >
          {ur ? "واپس منگوائے گئے بیچ" : "DRAP recalls"}
        </a>
        <a
          className="py-3"
          href={import.meta.env.BASE_URL + "pk-sources.txt"}
          target="_blank"
          rel="noreferrer"
        >
          {ur ? "ذرائع" : "Data sources"}
        </a>
      </div>
    </section>
  );
}

function Results({ hits, ur }: { hits: Product[]; ur: boolean }) {
  const [count, setCount] = useState(4);
  return (
    <>
      <p className="mb-2 text-sm">
        {ur
          ? "پیک سے تمام اجزا، طاقت، شکل، کمپنی اور نمبر ملائیں۔ اختلاف ہو تو فارماسسٹ سے پوچھیں۔"
          : "Compare every ingredient, strength, form, company and number with the pack. Ask a pharmacist about any difference."}
      </p>
      {hits.slice(0, count).map((item, i) => (
        <details key={i} open={hits.length === 1} className="border-t border-line">
          <summary className="cursor-pointer py-3">
            <strong dir="ltr">{item.label}</strong>
            <span className="block text-sm text-muted" dir="ltr">
              {item.maker}
            </span>
            <span className="text-sm text-primary">
              {item.reg ? (
                <bdi>Reg. {item.reg} · 2026</bdi>
              ) : ur ? (
                "صرف نام · ۲۰۲۵"
              ) : (
                "Name only · 2025"
              )}
            </span>
            {hits.length > 1 && <UsePreview item={item} ur={ur} />}
          </summary>
          <PackCheck item={item} ur={ur} />
        </details>
      ))}
      {count < hits.length && (
        <button className="min-h-11 font-semibold text-primary" onClick={() => setCount(count + 8)}>
          {ur ? "مزید نتائج" : "Show more results"}
        </button>
      )}
    </>
  );
}

function PackCheck({ item, ur }: { item: Product; ur: boolean }) {
  return (
    <div className="mb-4 grid gap-3 rounded-xl bg-bg p-4 text-sm">
      <MedicineGuide item={item} ur={ur} />
      <details>
        <summary className="cursor-pointer py-3 font-semibold text-primary">
          {ur ? "فارماسسٹ سے پانچ سوال" : "Five questions for your pharmacist"}
        </summary>
        <ol className="list-decimal space-y-2 ps-5">
          {(ur
            ? [
                "یہ دوا کیوں دی گئی اور فائدہ کب متوقع ہے؟",
                "نسخے کے مطابق اسے کیسے، کب اور کتنی مدت لینا ہے؟ خوراک رہ جائے تو کیا کروں؟",
                "کیا یہ میری دوسری دواؤں، جڑی بوٹیوں اور سپلیمنٹ کے ساتھ محفوظ ہے؟",
                "کون سی علامات پر فوری مدد لینی ہے اور دوبارہ معائنہ کب ہوگا؟",
                "کیا دوا بند کرنے کے لیے بتدریج کمی کی ضرورت ہے؟",
              ]
            : [
                "What is this for and when should it help?",
                "How and when should I take it, for how long, and what if I miss a dose?",
                "Could it interact with my other medicines, herbs or supplements?",
                "Which symptoms need urgent help and when should I return for review?",
                "Will I need a plan to stop this medicine gradually?",
              ]
          ).map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
        <a
          href="https://www.who.int/publications/i/item/WHO-HIS-SDS-2019.4"
          target="_blank"
          rel="noreferrer"
          className="block py-3 underline"
        >
          {ur
            ? "عالمی ادارہ صحت · ادویات کا محفوظ استعمال"
            : "WHO · 5 moments for medication safety"}
        </a>
      </details>
    </div>
  );
}
