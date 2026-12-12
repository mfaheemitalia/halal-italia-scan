# Implementation Plan: Halal Italia Scan (Version 1 MVP)

## Overview

Build **Halal Italia Scan** incrementally in vertical slices: starting from the pure TypeScript Italian Halal & plant-vs.-animal rule engine (tested with Vitest), adding external lookups (Open Food Facts Italy + Gemini Vision label/badge extraction) and 4-language support (IT, EN, AR, UR), and delivering a responsive iOS/Android/Web Expo experience with camera scanning and local history.

## Dependency Graph

```text
Expo + TypeScript + Vitest Scaffold (Task 1)
    │
    ├── Italian Domain Rules + DOP/Brand DB + 3-Layer Analyzer (Task 2)
    │       │
    │       ├── 4-Language i18n & RTL Dictionary (IT / EN / AR / UR) (Task 3)
    │       │       │
    │       │       └── Core Verdict UI + Sample/Text Scan Slice (Task 4)
    │       │               │
    │       │               └── Camera Photo + Barcode + History Polish (Task 6)
    │       │
    │       └── Open Food Facts Italy + Gemini Vision Services (Task 5)
    │               │
    │               └── Camera Photo + Barcode + History Polish (Task 6)
```

## Architecture Decisions

1. **Expo (React Native + Web) with Strict TypeScript:** Enables one codebase that runs natively on iOS and Android via Expo Go while rendering in a browser for fast visual verification.
2. **Deterministic Rule Engine First, AI Vision for Extraction:** AI Vision (`gemini-2.5-flash`) is used strictly to transcribe curvy/blurry Italian labels and detect badges (*Vegano*, *Halal*, *DOP*), while the actual Halal / plant-vs.-animal judgment runs through our auditable, unit-tested TypeScript rule engine (`src/engine/analyzer.ts`) so the AI never hallucinates food law.
3. **Graceful Zero-Key Operation:** Barcode scanning (`Open Food Facts Italy`), Italian supermarket presets, and pasted/manual Italian label analysis work immediately with zero API keys; Gemini Vision activates automatically as soon as an API key or proxy URL is configured.

---

## Task List

### Phase 1: Foundation & Italian Domain Engine

## Task 1: Scaffold Expo TypeScript Project & Test Runner

**Description:** Initialize the Expo project (`iOS`, `Android`, `Web`) with strict TypeScript, `vitest` test configuration, and core domain types in `src/types/halal.ts`.

**Acceptance criteria:**
- [ ] Expo project boots cleanly and `src/types/halal.ts` defines strict contracts for verdicts, plant/animal origins, badges, and scan results.
- [ ] `npm test` executes Vitest and `npm run typecheck` runs `tsc --noEmit` with zero errors.

**Verification:**
- [ ] Tests pass: `npm test`
- [ ] Typecheck succeeds: `npm run typecheck`

**Dependencies:** None

**Files likely touched:**
- `package.json`
- `tsconfig.json`
- `app.json`
- `vitest.config.ts`
- `src/types/halal.ts`

**Estimated scope:** Medium (5 files)

---

## Task 2: Build Italian Ingredient, DOP Law, Brand DB & 3-Layer Analyzer

**Description:** Implement the Italian label normalizer (`normalizer.ts`), Italian/EU ingredient & E-number database (`italianIngredients.ts`), DOP/IGP rennet laws (`italianDopRules.ts`), major Italian brand disclosures (`italianBrands.ts`), and 3-layer plant-vs.-animal verdict engine (`analyzer.ts`) using TDD.

**Acceptance criteria:**
- [ ] Accurately flags Italian Haram ingredients (*strutto*, *carminio E120*, *gelatina alimentare*, *"trattato con alcol etilico"*).
- [ ] Resolves ambiguous additives (*E471*, *E422*, *caglio*) to `plant` (`halal`) when *origine vegetale* or a `vegan` badge/brand disclosure is present, to `animal` when Italian DOP law mandates animal rennet (e.g., *Parmigiano Reggiano DOP*), and to `unconfirmed` otherwise.
- [ ] Recognizes misleadingly named plant/safe ingredients (*burro di cacao*, *acido lattico E270*, *cremor tartaro*).

**Verification:**
- [ ] Tests pass: `npx vitest run tests/normalizer.test.ts tests/analyzer.test.ts`
- [ ] Typecheck succeeds: `npm run typecheck`

**Dependencies:** Task 1

**Files likely touched:**
- `src/data/italianIngredients.ts`
- `src/data/italianDopRules.ts`
- `src/data/italianBrands.ts`
- `src/engine/normalizer.ts`
- `src/engine/analyzer.ts`
- `tests/normalizer.test.ts`
- `tests/analyzer.test.ts`

**Estimated scope:** Medium (5 source files + 2 test files)

### Checkpoint: Foundation
- [ ] All Italian Halal & plant-vs.-animal rules pass unit tests (`npm test`)
- [ ] Zero TypeScript errors (`npm run typecheck`)

---

### Phase 2: Multilingual Core Slice & External Data Services

## Task 3: Add 4-Language Support (IT, EN, AR, UR) with RTL Metadata

**Description:** Create `src/i18n/translations.ts` covering all UI labels, origin badges (`Plant`, `Animal`, `Alcohol`, `Unconfirmed`), and ingredient rule explanations across Italian, English, Arabic (RTL), and Urdu (RTL), verified by automated key-parity tests.

**Acceptance criteria:**
- [ ] Every UI key and every ingredient/DOP explanation key has non-empty translations in `it`, `en`, `ar`, and `ur`.
- [ ] `isRtlLanguage('ar')` and `isRtlLanguage('ur')` return `true` while `it` and `en` return `false`.

**Verification:**
- [ ] Tests pass: `npx vitest run tests/i18n.test.ts`
- [ ] Typecheck succeeds: `npm run typecheck`

**Dependencies:** Task 2

**Files likely touched:**
- `src/i18n/translations.ts`
- `tests/i18n.test.ts`

**Estimated scope:** Small (2 files)

---

## Task 4: Vertical Slice 1 — Interactive Label Analyzer UI & Italian Supermarket Presets

**Description:** Build the mobile-first UI screen (`App.tsx`), instant 4-language switcher (`LanguageSelector.tsx`), verdict summary (`VerdictCard.tsx`), per-ingredient plant/animal origin breakdown (`IngredientBreakdown.tsx`), and real Italian supermarket sample products (`sampleProducts.ts`) so a user can inspect and paste Italian labels end-to-end.

**Acceptance criteria:**
- [ ] User can tap real Italian supermarket examples (e.g., *Nutella*, *Pan Bauletto*, *Parmigiano Reggiano DOP*, generic *Cornetto E471*) or paste custom Italian ingredient text and view the full verdict + plant/animal origin cards.
- [ ] Switching IT / EN / AR / UR dynamically updates text and RTL alignment without losing the active scan result.

**Verification:**
- [ ] Typecheck succeeds: `npm run typecheck`
- [ ] Manual/Browser check: App renders on Expo Web with working language switch and accurate verdict cards.

**Dependencies:** Task 2, Task 3

**Files likely touched:**
- `src/data/sampleProducts.ts`
- `src/components/LanguageSelector.tsx`
- `src/components/VerdictCard.tsx`
- `src/components/IngredientBreakdown.tsx`
- `App.tsx`

**Estimated scope:** Medium (5 files)

---

## Task 5: Open Food Facts Italy Barcode Client & Gemini Vision Extractor

**Description:** Implement `openFoodFacts.ts` (fetching Italian product names, ingredient text, and `vegan`/`vegetarian`/`halal` tags by EAN barcode) and `visionExtractor.ts` (extracting structured Italian ingredients + package badges from a photo via Gemini `gemini-2.5-flash`, with strict schema validation and friendly error handling).

**Acceptance criteria:**
- [ ] `fetchItalianProductByBarcode` parses Open Food Facts v2 responses, extracts Italian ingredient lists (`ingredients_text_it` fallback to `ingredients_text`), and maps `en:vegan` / `en:halal` labels into analyzer signals.
- [ ] `extractLabelFromImage` validates Gemini JSON output and safely handles missing API keys or network timeouts without crashing.

**Verification:**
- [ ] Tests pass: `npx vitest run tests/openFoodFacts.test.ts tests/visionExtractor.test.ts`
- [ ] Typecheck succeeds: `npm run typecheck`

**Dependencies:** Task 2

**Files likely touched:**
- `src/services/openFoodFacts.ts`
- `src/services/visionExtractor.ts`
- `tests/openFoodFacts.test.ts`
- `tests/visionExtractor.test.ts`

**Estimated scope:** Medium (4 files)

### Checkpoint: Core Features
- [ ] All unit & service tests pass (`npm test`)
- [ ] Barcode lookup + Vision extractor + UI verdict flow verified

---

### Phase 3: Camera Integration, Local History & Polish

## Task 6: Vertical Slice 2 — Camera Scanner (Photo + Barcode) & Offline Scan History

**Description:** Add `ScannerModal.tsx` (using `expo-camera` & `expo-image-picker` for snapping ingredient photos, picking gallery images, or scanning EAN barcodes), `historyStorage.ts` + `ScanHistoryList.tsx` (persisting recent scans & Gemini API key config locally via `AsyncStorage`), and wire everything into `App.tsx`.

**Acceptance criteria:**
- [ ] Shopper can scan/enter an Italian barcode or snap/upload an ingredient label photo directly from the main screen.
- [ ] Recent scans are cached locally in `AsyncStorage`, viewable offline in `ScanHistoryList`, and instant on repeat barcode scans.
- [ ] API key / proxy configuration modal allows entering a Gemini key on-device without hardcoding secrets in source code.

**Verification:**
- [ ] Full test suite passes: `npm test`
- [ ] Typecheck passes: `npm run typecheck`
- [ ] Runtime check: Verify end-to-end barcode lookup, photo upload, RTL rendering, and history persistence in browser preview.

**Dependencies:** Task 4, Task 5

**Files likely touched:**
- `src/services/historyStorage.ts`
- `src/components/ScannerModal.tsx`
- `src/components/ScanHistoryList.tsx`
- `App.tsx`
- `tests/historyStorage.test.ts`

**Estimated scope:** Medium (5 files)

### Checkpoint: Complete
- [ ] All 6 success criteria in `docs/SPEC.md` met
- [ ] All tests pass and clean production web/mobile bundle builds without warnings

---

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Ambiguous Italian additives (*E471*, *aromi*) with no public brand/Vegan data | High | Never guess Halal; combine package Vegan/Kosher/Halal badges + Open Food Facts + curated Italian brand rules, and explicitly flag remaining items as `Origin Unconfirmed`. |
| Curved or glossy Italian supermarket packaging causes OCR typos | Medium | Use `gemini-2.5-flash` multimodal extraction + fuzzy normalization in `normalizer.ts`, and let the shopper inspect/edit the extracted Italian text on screen. |
| Missing `GEMINI_API_KEY` during initial local run | Medium | Make barcode scanning (Open Food Facts Italy), Italian product presets, and pasted label scanning work 100% key-free, plus provide an in-app Settings sheet to paste a Gemini key at runtime. |
| Arabic & Urdu RTL layout glitches alongside LTR Italian ingredient names | Low | Isolate Italian label chips in LTR pills while dynamically flipping container direction (`row-reverse` / `textAlign: 'right'`) when `ar` or `ur` is active. |
