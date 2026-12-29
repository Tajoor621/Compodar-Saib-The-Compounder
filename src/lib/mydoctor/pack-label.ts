import type { Product } from "./pk-search.ts";

const excluded = new Set(
  "each contains containing tablet tablets syrup suspension capsules capsule drops injection cream ointment coated film manufactured marketed distributed company laboratories pharmaceuticals limited private pakistan healthcare products pharmaceutical industries sterile intravenous solution sugar free oral medicine medicines strength sodium hydrochloride powder dosage active ingredient ingredients water bottle label keep away from children use only store below composition batch expiry registration salt extra dose pack ingredients caution after before expiry date stored temperature liquid water film enteric drap syrup ointment sugar vitamin light protect sunlight solution formula equivalent powder purified acid adult adults prescribed treatment pharmacy carton company box oral drug licence leaflet colour flavored injection soft hard gelatine gelatin slow release enteric sterile".split(
    " ",
  ),
);

// OCR output is untrusted. Suggest only exact words present on product labels,
// never fuzzy matches, inferred doses, company names or arbitrary pack numbers.
export function packWords(text: string, products: Product[]) {
  const words = new Set<string>();
  const brands = new Set<string>();
  const manufacturers = new Set<string>();
  for (const row of products) {
    if (row.reg) {
      const brand = row.text.match(/^[a-z]{4,}\b/)?.[0];
      if (brand) brands.add(brand);
    }
    for (const word of row.maker.toLowerCase().match(/[a-z]{4,}/g) ?? []) manufacturers.add(word);
    for (const word of row.text.match(/[a-z]{4,}/g) ?? []) words.add(word);
  }
  const result = new Set<string>();
  const reg = text.match(/\b(?:reg(?:istration)?\.?\s*(?:no\.?)?|drap)\s*[:#-]?\s*(\d{6})\b/i)?.[1];
  if (reg && products.some((p) => p.reg === reg)) result.add(reg);
  for (const line of text.split(/\r?\n/)) {
    if (
      /\b(?:manufactured|marketed|distributed|dml|laboratories|pharmaceuticals|limited|pvt)\b/i.test(
        line,
      )
    )
      continue;
    for (const token of line.toLowerCase().match(/\b[a-z]{4,}\b/g) ?? []) {
      if (
        !excluded.has(token) &&
        (brands.has(token) || (!manufacturers.has(token) && words.has(token)))
      )
        result.add(token);
    }
  }
  return [...result].slice(0, 8);
}
