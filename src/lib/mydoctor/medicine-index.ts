import { findProducts, makeIndex, type Product } from "@/lib/mydoctor/pk-search";
import { questionName } from "@/lib/mydoctor/medicine-guide";
import { medicineWarning } from "@/lib/mydoctor/drug-info";
import { detectIdentifiers } from "@/lib/mydoctor/safety";

let index: Promise<Product[]> | undefined;
export function loadMedicineIndex() {
  return (index ??= import("@/lib/mydoctor/pk-index.json")
    .then((m) => makeIndex(m.default))
    .catch((error) => {
      index = undefined;
      throw error;
    }));
}

export async function hasLocalMedicine(query: string) {
  if (medicineWarning(query)) return true;
  const name = questionName(query);
  if (name.length < 3 || detectIdentifiers(query)) return false;
  const data = await loadMedicineIndex().catch(() => []);
  return findProducts(data, name).length > 0;
}
