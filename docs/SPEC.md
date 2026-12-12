# Spec: Halal Italia Scan (Version 1 MVP)

## Objective

Build a cross-platform **iOS & Android** mobile application (also runnable on web for instant preview) that lets Muslim shoppers in Italian supermarkets determine whether a packaged food product is **Halal**, **Haram**, or **Origin Unconfirmed (Doubtful)** — specifically resolving **plant vs. animal origin** where possible.

- **Target Users:** Muslim residents, expats, students, and tourists shopping in Italy.
- **Zero-Friction Access:** Works immediately on launch with **no account or sign-up**.
- **Multilingual Output:** Reads **Italian** packaging and explains verdicts and ingredient origins in **Italian (`it`)**, **English (`en`)**, **Arabic (`ar`, RTL)**, and **Urdu (`ur`, RTL)**.
- **3-Layer Italian Verification Pipeline (v1):**
  1. **Whole-Package Clues & AI Vision (`gemini-2.5-flash`):** Extracts Italian ingredient text from a photo and detects package certifications/claims (*Vegano / V-Label / 100% Vegetale*, *Halal Italia / WHA*, *Kosher*, *DOP / IGP*). Any verified Vegan claim resolves ambiguous fatty-acid additives (*E471*, *E472*, *E422*, lecithins) as **Plant-Based (Halal)** (provided no alcohol is present).
  2. **Italian Food Law, DOP/IGP *Disciplinari*, & EU E-Number Engine:** Deterministic rule engine encoding Italian pork/meat/alcohol terms (including surface-treated breads *"trattato con alcol etilico"*), insect/animal E-numbers (*E120*, *E441*, *E904*), misleadingly named plant ingredients (*burro di cacao*, *acido lattico E270*, *cremor tartaro*), and Italian **DOP/IGP legal production rules** (e.g., *Parmigiano Reggiano DOP*, *Grana Padano DOP*, *Pecorino Romano DOP*, *Gorgonzola DOP* legally mandating animal rennet even when labeled simply *"caglio"*).
  3. **Barcode Lookup (`Open Food Facts Italy`) & Curated Italian Brand Rules:** Scans EAN-8/EAN-13 barcodes to pull product metadata, `vegan`/`vegetarian` tags, labels, and published additive-origin declarations for major Italian supermarket brands (e.g., Ferrero/Kinder, Mulino Bianco, Barilla, Loacker).

## Tech Stack

- **Mobile & Web Runtime:** Expo SDK 52+ (`expo`, `react-native`, `react-native-web`) with **TypeScript 5.x**
- **Camera & Media:** `expo-camera` (barcode scanner + live ingredient photo capture) and `expo-image-picker` (gallery photo upload)
- **Local Persistence:** `@react-native-async-storage/async-storage` (local scan history, cached barcode verdicts, language preference)
- **External APIs:**
  - **Open Food Facts API v2** (`https://it.openfoodfacts.org/api/v2/product/{barcode}.json` — free, no key required)
  - **Built-in Italian OCR (`tesseract.js`, `ita`):** Runs out-of-the-box with zero API key so customers and testers can scan photos immediately for free.
  - **Google Gemini Vision API (`gemini-2.5-flash`):** Optional upgrade for curved/glossy packaging (via backend proxy in production or local developer key in MVP testing).
- **Testing & Quality:** `vitest` for deterministic unit and integration tests, `typescript` (`tsc --noEmit`) for strict static type checking

## Commands

```bash
# Install dependencies
npm install

# Start Expo dev server (iOS / Android via Expo Go + Web)
npx expo start

# Start Web preview directly
npx expo start --web --port 8081

# Run full test suite
npm test

# Run tests with coverage
npm run test:coverage

# Type-check entire project
npm run typecheck
```

## Project Structure

```text
halal-italia-scan/
├── App.tsx                         → Root application entry & screen navigation
├── app.json                        → Expo iOS/Android/Web configuration & camera permissions
├── docs/
│   ├── SPEC.md                     → Living project specification (this file)
│   └── PLAN.md                     → Phased vertical-slice implementation plan
├── src/
│   ├── types/
│   │   └── halal.ts                → Core domain contracts (Verdict, OriginType, ScanResult)
│   ├── data/
│   │   ├── italianIngredients.ts   → Italian ingredient & EU E-number rules + 4-lang notes
│   │   ├── italianDopRules.ts      → Italian DOP/IGP consortium rennet & animal laws
│   │   ├── italianBrands.ts        → Verified major Italian brand additive disclosures
│   │   └── sampleProducts.ts       → Real Italian supermarket test cases for instant demo
│   ├── engine/
│   │   ├── normalizer.ts           → Italian label text tokenizer & parenthetical qualifier parser
│   │   └── analyzer.ts             → 3-layer Halal & plant-vs-animal verdict engine
│   ├── services/
│   │   ├── openFoodFacts.ts        → Open Food Facts Italy barcode client & mapper
│   │   ├── visionExtractor.ts      → Gemini Vision structured Italian label & badge extractor
│   │   └── historyStorage.ts       → AsyncStorage scan cache & recent history manager
│   ├── i18n/
│   │   └── translations.ts         → UI & explanation strings for IT, EN, AR (RTL), UR (RTL)
│   └── components/
│       ├── LanguageSelector.tsx    → Instant 4-language switcher (IT / EN / AR / UR)
│       ├── ScannerModal.tsx        → Camera barcode & ingredient-list photo capture UI
│       ├── VerdictCard.tsx         → Clear Halal / Haram / Unconfirmed status & summary
│       ├── IngredientBreakdown.tsx → Per-ingredient plant vs. animal origin badges & notes
│       └── ScanHistoryList.tsx     → Offline-accessible recent scans list
└── tests/
    ├── normalizer.test.ts          → Tests for Italian ingredient splitting & parenthetical origins
    ├── analyzer.test.ts            → Tests for Halal/Haram/Unconfirmed, Vegan override, DOP laws
    ├── openFoodFacts.test.ts       → Tests for OFF Italy API parsing & fallback behavior
    └── i18n.test.ts                → Tests for IT/EN/AR/UR completeness & RTL detection
```

## Code Style

- **Strict TypeScript (`strict: true`):** Explicit discriminated unions for verdicts and origins; no `any`.
- **Pure Domain Logic:** Keep `src/engine/` 100% pure and side-effect-free so every Italian food rule is deterministically testable without mocking React Native UI.
- **Conservative Safety Bias:** Never guess `"plant"` when an ambiguous additive has no qualifier, Vegan/Halal badge, or verified brand record — return `'unconfirmed'` explicitly.

```typescript
export type VerdictStatus = 'halal' | 'haram' | 'unconfirmed';
export type OriginSource = 'plant' | 'animal' | 'synthetic_mineral' | 'alcohol' | 'unconfirmed';

export interface AnalyzedIngredient {
  readonly rawItalianText: string;
  readonly matchedRuleId?: string;
  readonly status: VerdictStatus;
  readonly origin: OriginSource;
  readonly resolvedBy: 'label_qualifier' | 'vegan_badge' | 'halal_badge' | 'dop_law' | 'brand_rule' | 'ingredient_rule' | 'default_safe';
  readonly explanationKey: string;
}
```

## Testing Strategy

- **Framework:** `vitest` located in `tests/*.test.ts`.
- **Unit Tests (`tests/normalizer.test.ts`, `tests/analyzer.test.ts`):**
  - ≥90% line coverage on `src/engine/`.
  - Must test real Italian edge cases:
    1. *Mulino Bianco Pan Bauletto* (`"trattato con alcol etilico"`) → `haram` (`alcohol`).
    2. *E471* alone (`"emulsionanti: mono- e digliceridi degli acidi grassi"`) → `unconfirmed` (`unconfirmed`).
    3. *E471* with explicit qualifier (`"mono- e digliceridi degli acidi grassi (di origine vegetale)"`) OR `Vegano` badge → `halal` (`plant`).
    4. *Parmigiano Reggiano DOP* (`"latte, sale, caglio"`) → flags *caglio* via `dop_law` as animal rennet.
    5. False-alarm safe terms (*burro di cacao*, *acido lattico*, *lecitina di soia*) → `halal` (`plant` / `synthetic_mineral`).
- **Service & i18n Tests (`tests/openFoodFacts.test.ts`, `tests/i18n.test.ts`):**
  - Mocked HTTP tests for Open Food Facts Italy responses, missing barcodes, and network timeouts.
  - Translation parity check verifying every UI and rule explanation key exists across `it`, `en`, `ar`, and `ur`.
- **Runtime Verification:** Start Expo web build (`npx expo start --web`) and verify interactive flows (language switching + RTL, barcode lookup, photo/text scan, history persistence).

## Boundaries

- **Always do:**
  - Run `npm test` and `npm run typecheck` before marking any task complete.
  - Show the exact matched Italian word/E-number from the package alongside the localized explanation.
  - Default ambiguous animal/plant ingredients without proof of origin to `'unconfirmed'`, never `'halal'`.
  - Validate and sanitize external API responses (Open Food Facts & Gemini JSON output).
- **Ask first:**
  - Adding heavy native dependencies that break Expo Go compatibility (requiring custom native prebuilds).
  - Introducing cloud database/authentication services or paid third-party APIs beyond Gemini Vision.
  - Changing the 3-tier verdict model (`halal` / `haram` / `unconfirmed`).
- **Never do:**
  - Hardcode or commit real API keys (`GEMINI_API_KEY`) into source files or git history.
  - Silently classify unmarked *E471*, *gelatina alimentare*, or *caglio* as Halal without a plant/vegan/halal signal.
  - Require user registration or login to scan a product in Version 1.

## Success Criteria

1. Scanning or entering an Italian barcode fetches product info from Open Food Facts Italy and evaluates all ingredients + badges in **< 3 seconds**.
2. Taking or uploading a photo of an Italian ingredient label extracts the text + visible badges (*Vegano*, *Halal*, *DOP*) via Gemini Vision (with manual/paste fallback when offline or without an API key) and produces an itemized plant-vs.-animal breakdown.
3. Ambiguous additives (*E471*, *E422*, *caglio*) automatically resolve to **Plant (Halal)** when *origine vegetale* or *Vegano/V-Label* is present, resolve to **Animal** under Italian **DOP** laws (e.g., *Parmigiano Reggiano DOP*), and otherwise warn **Origin Unconfirmed**.
4. Switching between **Italiano**, **English**, **العربية (RTL)**, and **اردو (RTL)** updates the interface and ingredient explanations immediately without losing the current scan result.
5. Recent scans persist locally across app restarts and work offline.
6. `npm test` and `npm run typecheck` pass with zero errors.

## Open Questions

- None blocking Version 1 MVP (live `.it` manufacturer web search and crowdsourced brand responses are deferred to Version 2).
