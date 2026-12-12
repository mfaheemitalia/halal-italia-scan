# 🇮🇹 Halal Italia Scan

Cross-platform **iOS, Android & Web** app (React Native + Expo + TypeScript) that checks **Italian food (`Ingredienti`)** and **EU cosmetic (`Ingredients / INCI`)** labels for **Halal / Haram** status and **plant vs. animal origin**.

## Features

- **📸 Keyless Italian Photo OCR + Optional Gemini Vision:** Built-in `tesseract.js` (`ita`) reads packaging photos out-of-the-box with zero API key, with optional Google Gemini 2.5 Flash Vision support for curved/glossy wrappers.
- **🔍 Live Italian Barcode Lookup:** Scans or looks up EAN-8 / EAN-13 barcodes via **Open Food Facts Italy** (`it.openfoodfacts.org`) with offline caching.
- **⚖️ 3-Layer Plant vs. Animal Origin Engine:**
  1. **Whole-Package Claims:** Detects *Vegano / V-Label / 100% Vegetale*, *Halal*, *Vegetariano*, and *Kosher* badges to resolve ambiguous fatty-acid additives (*E471*, *E472*, *E422*, *Cetearyl Alcohol*).
  2. **Italian Food Law & DOP *Disciplinari*:** Flags surface-alcohol breads (*"trattato con alcol etilico"*), the Italian *"colla di pesce"* pork-gelatin trap, insect dyes (*E120 / CI 75470*), and DOP cheeses legally requiring animal rennet (*Parmigiano Reggiano DOP*, *Grana Padano DOP*, *Pecorino Romano DOP*).
  3. **Non-Food / Code Guard:** Automatically rejects screenshots of code, receipts, or non-food/non-cosmetic items as **`NOT A FOOD OR COSMETIC ITEM`**.
- **🌍 4 Languages + RTL:** Instant switching between **English**, **Italiano**, **العربية (RTL)**, and **اردو (RTL)** — no account or login required.

## Quick Start

```bash
# Install dependencies
npm install

# Start Web UI (opens on http://localhost:8081)
npm run web

# Start Expo for iOS / Android (scan QR code with Expo Go)
npm start

# Run unit & service tests (Vitest)
npm test

# Type-check
npm run typecheck
```

## 📱 Running & Testing on Mobile (iOS & Android)

### 1. Test on a Physical iPhone or Android Phone (Recommended)

1. Install the free **Expo Go** app on your phone:
   - **iOS:** [Apple App Store — Expo Go](https://apps.apple.com/app/expo-go/id982107779)
   - **Android:** [Google Play Store — Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent)
2. Connect your phone and your Mac/PC to the **same Wi-Fi network**.
3. Start the Expo development server on your computer:
   ```bash
   npm install
   npm start
   ```
4. Scan the QR code displayed in your terminal:
   - **On iPhone (iOS):** Open the standard **Camera** app, point it at the QR code, and tap the **"Open in Expo Go"** banner.
   - **On Android:** Open the **Expo Go** app, tap **"Scan QR code"**, and point it at the terminal QR code.
5. Grant **Camera** permission when prompted so you can test live **EAN barcode scanning** and **Italian ingredient photo capture** in real time.

> **Troubleshooting Wi-Fi / Hotspot Issues:** If your phone cannot reach your computer over local Wi-Fi (for example on a restricted router or mobile data), run tunnel mode instead:
> ```bash
> npx expo start --tunnel
> ```
> This generates a QR code that works across any network or 4G/5G connection.

### 2. Test on iOS Simulator or Android Emulator

- **iOS Simulator (macOS with Xcode installed):**
  ```bash
  npm run ios
  ```
  *(Or press `i` inside the running `npm start` terminal.)*
- **Android Emulator (with Android Studio AVD running):**
  ```bash
  npm run android
  ```
  *(Or press `a` inside the running `npm start` terminal.)*

## Documentation

- [Project Specification](docs/SPEC.md)
- [Implementation Plan](docs/PLAN.md)
