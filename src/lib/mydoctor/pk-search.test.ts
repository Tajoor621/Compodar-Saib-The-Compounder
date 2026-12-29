import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeIndex, findProducts, hasIngredientReference } from "./pk-search.ts";
const data = makeIndex(
  JSON.parse(readFileSync(new URL("./pk-index.json", import.meta.url), "utf8")),
);
const search = (query: string) => findProducts(data, query);
test("snapshot preserves source separation and leading zeros", () => {
  assert.equal(data.length, 28412);
  assert.equal(data.filter((row) => row.reg).length, 17686);
  assert.match(search("001541")[0].label, /BRUFEN/);
  assert.equal(search("1541").length, 0);
  assert.equal(search("00154").length, 0);
  assert.equal(search("unlistedxyz").length, 0);
});
test("Urdu digits, brand variations and exact strength units", () => {
  assert.ok(search("پیناڈول ۵۰۰ mg").some((row) => row.reg === "101138"));
  assert.ok(search("brufen 400 mg").some((row) => row.reg === "001541"));
  assert.equal(search("brufen 40mg").length, 0);
  assert.equal(search("brufen 400mcg").length, 0);
  assert.ok(search("Panadol 80mg/0.8ml").some((row) => row.reg === "101140"));
});
test("no brand inference, no single amoxicillin card for Augmentin", () => {
  const nameOnly = search("panadol extra").find((row) => !row.reg);
  assert.ok(nameOnly);
  assert.equal(hasIngredientReference(nameOnly, "paracetamol"), false);
  const combo = search("017297")[0];
  assert.equal(hasIngredientReference(combo, "amoxicillin"), false);
  assert.equal(
    hasIngredientReference(combo, "co-amoxiclav (amoxicillin with clavulanic acid)"),
    true,
  );
  assert.equal(hasIngredientReference(search("101138")[0], "paracetamol (acetaminophen)"), true);
});
