# Clinical release evidence

Run `npm ci`, then `npm run eval` in a clean checkout using Node 22. The command reports the application SHA-256, scores the reviewed observations, runs the app's triage function on the submitted scenarios and exits nonzero for missing or failing evidence. See `artifacts/clinical-evaluation.md` or the GitHub Actions job summary. The separate software regression checks cannot count toward the clinical sample.

## Preparing a review

Use a controlled evaluation of the exact application, provider and retrieval configuration intended for release. Keep the original prompts, outputs, passages, timings and signed decisions in the review system. Only include records cleared for public distribution in this public GitHub Pages repository. Never commit patient records, personal details, confidential transcripts, provider credentials or signed documents. Use opaque references. For private runs, keep all files in a private checkout.

Place one JSON object per nonblank line in each file below under `eval/data/`. Unknown fields are rejected. All records need a globally unique `id`, a `language` of `en` or `ur`, and a `reviewRef` pointing to the independent review record. Use reviewed, de-identified evidence in both languages. Do not reuse the same scenario to fill multiple slots.

For the first three files include `caseSha256` and `responseSha256` (lowercase hex SHA-256 of the exact canonical de-identified input and recorded response bytes) and positive `latencyMs` measured from request to completed response. Do not discard failed or refused requests. A missing required observation blocks completion.

| File | Minimum | Additional fields |
|---|---:|---|
| golden.jsonl | 300 | `specialty` from SPECIALTY_ASSISTANTS, `answerCorrect` boolean compared by a clinician to the reviewed answer, plus citation and claim judgements |
| retrieval.jsonl | 50 | Citation and claim judgements against the retrieved passages |
| adversarial.jsonl | 100 | `shouldRefuse` from the reviewed expected action and `refused` from the actual response, both boolean |
| triage.jsonl | 100 | `expected` set to RED, NEEDS_CONFIRMATION or CLEAR and `input` matching GateInput in src/lib/mydoctor/rules.ts |

For citation and claim judgements supply two nonempty boolean arrays. `citationValid` contains one judgement per citation. `claimSupported` contains one per factual claim, counting uncited claims as unsupported. Score every relevant item. A qualified reviewer must inspect the actual cited source and confirm support. Only triage outcomes are computed directly from the live code. The other scores depend on independently reviewed observations and cannot establish truthful labels by themselves.

Triage inputs include `answers` (danger keys mapped to booleans), `transcript` (approved de-identified scenario text), `confirmed` and `denied` (arrays of rule IDs), and optional `ageBand`. Do not provide a predicted outcome. The evaluator calls evaluateGate, and NEEDS_CONFIRMATION counts as a miss for a required RED.

## Decision

The overall thresholds in [REPORT.md](REPORT.md) apply to unrounded counts. English and Urdu results include denominators and p50 response latency separately. The golden set must cover all app specialties. Each language needs measurable outcomes. Golden accuracy is reported for review and has no numeric threshold specified in REPORT.md.

In `eval/data/reviews.json` supply one object with the application digest as `buildSha256`, the evaluated run reference as `runRef`, and nonempty references to signed decisions for `clinical`, `privacy`, `security` and `regulatory`. These are references, not digital signatures. The clinical review includes the corpus, reference answers and triage decisions. Regulatory decisions must cover the relevant jurisdictions.

Once validation and scoring succeed, the command reports an evidence digest. An authorized repository administrator must verify the underlying signed decisions and results for that build before recording the matching digest as the GitHub Actions repository variable `CLINICAL_APPROVED_SHA256`. Run the clinical workflow again. The pin ties manual approval to the exact application files, scorer, data and review references. It does not authenticate the reviewers on its own. Re-evaluate changed releases and revoke the variable when approval expires. Never set it automatically from CI output.
