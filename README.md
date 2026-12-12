# 🇮🇹 Halal Italia Scan

Cross-platform **iOS, Android & Web** mobile app that checks **Italian food (`Ingredienti`)** and **EU cosmetic (`Ingredients / INCI`)** labels to tell you if a product is **Halal**, **Haram**, or **Doubtful** — including whether additives come from **plants or animals**.

---

## 📱 How to Test This App on Your Phone (Easy Step-by-Step Guide)

You do **not** need an Apple Developer account, Xcode, or Android Studio to test this on your real phone. Just follow these 5 steps:

### Step 1: Download the App on Your Phone (1 minute)
On your **iPhone** or **Android** phone, install the free **Expo Go** app:
- **iPhone (iOS):** Search **"Expo Go"** on the [Apple App Store](https://apps.apple.com/app/expo-go/id982107779) and install it.
- **Android:** Search **"Expo Go"** on the [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent) and install it.

### Step 2: Connect Phone & Computer to the Same Wi-Fi
Make sure your **phone** and your **Mac / Windows computer** are connected to the **exact same Wi-Fi network**.

### Step 3: Download the Code on Your Computer
Make sure [Node.js](https://nodejs.org/) (v18 or newer) is installed on your computer. Then open **Terminal** (Mac) or **Command Prompt / PowerShell** (Windows) and run these commands one by one:

```bash
git clone https://github.com/mfaheemitalia/halal-italia-scan.git
cd halal-italia-scan
npm install
```
*(Wait ~1 minute for `npm install` to finish downloading the packages.)*

### Step 4: Start the App & Get the QR Code
In the same Terminal window, run:

```bash
npx expo start
```

After a few seconds, a **big square QR code** will appear inside your Terminal window.
*(Important: Leave this Terminal window open while you test on your phone!)*

### Step 5: Scan the QR Code With Your Phone
- **If you have an iPhone:**
  1. Open the normal **iPhone Camera** app (not inside Expo Go).
  2. Point your camera at the QR code on your computer screen.
  3. Tap the yellow **"Open in Expo Go"** notification at the top.
  4. If iPhone asks *"Allow Expo Go to find devices on your local network?"*, tap **Allow**.
- **If you have an Android phone:**
  1. Open the **Expo Go** app on your phone.
  2. Tap **"Scan QR code"** on the home screen.
  3. Point your phone at the QR code on your computer screen.

The **Halal Italia Scan** app will load right onto your phone screen in a few seconds! Tap **Allow** when it asks for Camera permission so you can photograph ingredients and scan barcodes.

---

### 🛠️ Troubleshooting: "Something Went Wrong" or App Won't Load on Phone?

If your Wi-Fi blocks your phone from talking to your computer (very common on mobile hotspots, university/office Wi-Fi, or strict home routers):

1. Click inside your Terminal and press **`Ctrl + C`** to stop the server.
2. Run **Tunnel Mode** instead:
   ```bash
   npx expo start --tunnel
   ```
   *(If it asks `Install @expo/ngrok?`, press **`y`** and **`Enter`**.)*
3. Scan the new QR code — `--tunnel` works over **any Wi-Fi or even 4G/5G mobile data**!

---

## 💻 How to Run in Your Computer's Web Browser

If you want to test on your laptop screen without a phone:

```bash
npm run web
```
Then open **`http://localhost:8081`** in Chrome or Safari.

---

## ✨ Main Features

- **📸 Free Italian Photo OCR + Optional Gemini Vision:** Built-in `tesseract.js` (`ita`) reads Italian packaging photos for free with **no API key needed** (plus optional Google Gemini Vision support).
- **🔍 Italian Barcode Scanner:** Scans EAN-8 / EAN-13 barcodes via **Open Food Facts Italy** (`it.openfoodfacts.org`) and caches recent scans offline.
- **⚖️ 3-Layer Plant vs. Animal Origin Check:**
  1. **Package Badges:** Uses *Vegano / V-Label / 100% Vegetale*, *Halal*, *Vegetariano*, and *Kosher* claims to verify plant origin for additives like *E471*, *E472*, and *E422*.
  2. **Italian Food Law & DOP Rules:** Catches sliced breads sprayed with ethyl alcohol (*"trattato con alcol etilico"*), the Italian *"colla di pesce"* pork-gelatin trap, insect dyes (*E120 / CI 75470*), and DOP cheeses that legally require animal rennet (*Parmigiano Reggiano DOP*, *Grana Padano DOP*, *Pecorino Romano DOP*).
  3. **Smart Non-Food Filter:** Rejects screenshots of code, receipts, or random objects as **`NOT A FOOD OR COSMETIC ITEM`**.
- **🌍 4 Languages (with RTL):** Switch anytime between **English**, **Italiano**, **العربية**, and **اردو** — no account or sign-up required.

## 🧪 Developer Commands

```bash
# Run automated tests (Vitest)
npm test

# Run TypeScript type check
npm run typecheck
```

## 📄 Project Docs

- [Project Specification](docs/SPEC.md)
- [Implementation Plan](docs/PLAN.md)
