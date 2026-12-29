const aliases: Record<string, string> = {
  مسکوریکس: "muscorex",
  مسکورکس: "muscorex",
  تھیوکولچیکوسائیڈ: "thiocolchicoside",
  پیروسیل: "perocell",
  ڈیو: "duo",
  پینادول: "panadol",
  رائزک: "risek",
  آگمنٹین: "augmentin",
  پیناڈول: "panadol",
  پیناڈال: "panadol",
  پیراسیٹامول: "paracetamol",
  پیرسیٹامول: "paracetamol",
  بروفن: "brufen",
  آئیبوپروفین: "ibuprofen",
  اگمنٹن: "augmentin",
  گولی: "tablet",
  شربت: "syrup",
  amoxycillin: "amoxicillin",
  tablets: "tablet",
  capsules: "capsule",
};

function normalize(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) % 16))
    .replace(/(\d)\s*(mcg|mg|ml|iu|g)\b/g, "$1$2")
    .replace(/[^\p{L}\p{N}.%]+/gu, " ")
    .trim()
    .split(/\s+/)
    .map((w) => (Object.hasOwn(aliases, w) ? aliases[w] : w))
    .join(" ");
}
export function makeIndex(rows: string[][]) {
  return rows.map(([label, maker, reg]) => ({ label, maker, reg, text: normalize(label) }));
}
export type Product = ReturnType<typeof makeIndex>[number];

export function findProducts(rows: Product[], input: string) {
  const q = normalize(input);
  if (q.length < 3 || q.length > 140) return [];
  if (/^\d+$/.test(q)) return rows.filter((row) => row.reg === q);
  const words = q.split(" ");
  const leading: Product[] = [],
    other: Product[] = [],
    names: Product[] = [];
  for (const row of rows) {
    if (
      !words.every((word) => {
        if (!row.text.includes(word)) return false;
        // Numeric units and decimals must match whole tokens.
        return /\d/.test(word)
          ? row.text.split(" ").some((t) => t.replace(/\.$/, "") === word)
          : row.text.startsWith(word) || row.text.includes(" " + word);
      })
    )
      continue;
    if (!row.reg) names.push(row);
    else if (row.text.startsWith(words[0])) leading.push(row);
    else other.push(row);
  }
  return [...leading, ...other, ...names];
}

// A label hit is only a pointer to an existing reference, never a prescription.
export function hasIngredientReference(product: Product, inn: string) {
  if (!product.reg) return false;
  const tokens = product.text.split(" ").map((t) => t.replace(/\.$/, ""));
  const name = inn.split(" (")[0].toLowerCase();
  if (tokens.includes("amoxicillin") && tokens.some((t) => t.startsWith("clavulan"))) {
    if (name === "amoxicillin") return false;
    if (name === "co-amoxiclav") return true;
  }
  if (name === "co-trimoxazole")
    return (
      (tokens.includes("sulfamethoxazole") || tokens.includes("sulphamethoxazole")) &&
      tokens.includes("trimethoprim")
    );
  if (name === "budesonide with formoterol")
    return tokens.includes("budesonide") && tokens.includes("formoterol");
  if (name === "paracetamol" && tokens.includes("acetaminophen")) return true;
  if (name === "aciclovir" && tokens.includes("acyclovir")) return true;
  if (name === "salbutamol" && tokens.includes("albuterol")) return true;
  if (
    [
      "folic acid",
      "sodium valproate",
      "ferrous sulfate",
      "tranexamic acid",
      "zinc sulfate",
      "mefenamic acid",
      "hyoscine butylbromide",
      "oral rehydration salts",
    ].includes(name)
  )
    return (" " + tokens.join(" ").replace(/sulphate/g, "sulfate") + " ").includes(
      " " + name + " ",
    );
  return /^[a-z]{5,}$/.test(name) && tokens.includes(name);
}
