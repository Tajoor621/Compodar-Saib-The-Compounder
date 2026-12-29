import { useEffect, useState } from "react";
import { PhoneCall } from "lucide-react";
import { emergencyContacts } from "@/lib/mydoctor/facilities";
import { useClinic } from "@/lib/mydoctor/store";

export function EmergencyHelp({ expanded = false }) {
  const ur = useClinic((s) => s.lang) === "ur";
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const check = () => setOffline(!navigator.onLine);
    check();
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, []);
  return (
    <div className="mb-4">
      {offline && (
        <p role="status" className="mb-2 text-sm">
          {ur
            ? "انٹرنیٹ بند ہے۔ ماہر ڈیسک مقامی طور پر کام کرتے ہیں۔"
            : "Offline · Specialist interviews work on this device."}
        </p>
      )}
      <details
        open={expanded}
        className="rounded-xl border border-red-200 bg-red-50 px-4 text-red-950"
      >
        <summary className="cursor-pointer py-3 font-semibold">
          <PhoneCall className="mx-2 inline size-4" aria-hidden />
          {ur ? "ایمرجنسی مدد اور ایمبولینس" : "Emergency help & ambulance"}
        </summary>
        <p>
          {ur
            ? "سینے میں شدید درد، سانس کی شدید مشکل، اچانک ایک طرف کمزوری، بے ہوشی یا بہت خون بہنے پر ابھی مدد بلائیں۔ سوالوں کا انتظار نہ کریں۔"
            : "Severe chest pain, difficulty breathing, sudden one-sided weakness, unconsciousness or heavy bleeding? Call now. Skip the interview."}
        </p>
        <div className="my-3 grid grid-cols-2 gap-2">
          {(["PK", "AE", "UK", "SG"] as const).map((region, i) => {
            const { phone } = emergencyContacts("PK", false, region)[0];
            return (
              <a
                className="rounded-lg bg-red-800 p-3 text-center font-semibold text-white"
                key={region}
                href={"tel:" + phone}
              >
                {
                  (ur
                    ? ["پاکستان", "امارات", "برطانیہ", "سنگاپور"]
                    : ["Pakistan", "UAE", "UK", "Singapore"])[i]
                }{" "}
                <bdi>{phone}</bdi>
              </a>
            );
          })}
        </div>
        <p className="pb-4">
          {ur
            ? "گاؤں، قریبی نشانی اور راستہ بتائیں۔ رابطہ نہ ہو تو کسی کو مدد کے لیے بھیجیں اور قریبی ایمرجنسی تک محفوظ سواری کا بندوبست کریں۔ مریض کو اکیلا نہ چھوڑیں۔"
            : "Give your village, nearest landmark and access road. If calls fail, send someone for help and arrange safe transport to the nearest emergency department. Stay with the person."}
        </p>
      </details>
    </div>
  );
}
