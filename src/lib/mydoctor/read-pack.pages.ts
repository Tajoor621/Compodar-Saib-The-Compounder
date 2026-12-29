import { queryFromSight, type PackSight } from "./read-pack-query.ts";
import { loadMedicineIndex } from "./medicine-index";
import { packWords } from "./pack-label";

export type { PackSight };
export { queryFromSight };

const unreadable =
  "No reliable medicine name found. Photograph the active ingredients in good light or type them below. دوا کا نام واضح نہیں۔ اچھی روشنی میں اجزا کی تصویر لیں یا نیچے نام لکھیں۔";

export async function readPackPhoto(input?: {
  data?: { image?: string; consent?: boolean };
}): Promise<PackSight | { ok: false; error: string }> {
  const image = input?.data?.image;
  if (!input?.data?.consent || !image?.startsWith("data:image/"))
    return { ok: false, error: unreadable };
  const [{ createWorker, OEM, PSM }, products] = await Promise.all([
    import("tesseract.js"),
    loadMedicineIndex(),
  ]);
  const root = new URL(import.meta.env.BASE_URL + "assets/", window.location.origin).href;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const loading = createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: root + "worker.min.js",
    corePath: root + "tesseract-core-lstm.wasm.js",
    workerBlobURL: false,
    langPath: root,
    cacheMethod: "none",
    errorHandler: () => {},
  });
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Reader timed out")), 60000);
  });
  try {
    const worker = await Promise.race([loading, timeout]);
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    const { data } = await Promise.race([worker.recognize(image), timeout]);
    const candidates = packWords(data.text, products);
    if (!candidates.length) return { ok: false, error: unreadable };
    return {
      ok: true,
      name: "",
      form: "unknown",
      strength: "",
      volume: "",
      seen: candidates.join(" · "),
      candidates,
    };
  } catch {
    return {
      ok: false,
      error:
        "Reader unavailable. Connect once to download the scanner or type the ingredient below. اسکینر ڈاؤن لوڈ کرنے کے لیے انٹرنیٹ سے جڑیں یا جزو لکھیں۔",
    };
  } finally {
    clearTimeout(timer);
    void loading.then((worker) => worker.terminate()).catch(() => {});
  }
}
