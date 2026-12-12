import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import type { AppLanguage, PackageBadge, ScanResult } from './src/types/halal';
import { SAMPLE_ITALIAN_PRODUCTS, type SampleItalianProduct } from './src/data/sampleProducts';
import { analyzeItalianProduct } from './src/engine/analyzer';
import { fetchItalianProductByBarcode } from './src/services/openFoodFacts';
import { extractLabelFromImage } from './src/services/visionExtractor';
import { createHistoryStore } from './src/services/historyStorage';
import { isRtlLanguage, t } from './src/i18n/translations';
import { LanguageSelector } from './src/components/LanguageSelector';
import { ManualLabelPanel } from './src/components/ManualLabelPanel';
import { VerdictCard } from './src/components/VerdictCard';
import { IngredientBreakdown } from './src/components/IngredientBreakdown';
import { ScannerModal } from './src/components/ScannerModal';
import { ScanHistoryList } from './src/components/ScanHistoryList';
import { ApiKeyModal } from './src/components/ApiKeyModal';
import { COLORS, SPACING } from './src/theme/tokens';

const initialSample = SAMPLE_ITALIAN_PRODUCTS[1]; // Pan Bauletto (shows real Italian surface-alcohol catch)

export default function App() {
  const store = useMemo(() => createHistoryStore(AsyncStorage), []);

  const [language, setLanguage] = useState<AppLanguage>('en');
  const [geminiKey, setGeminiKey] = useState('');
  const [activeSampleId, setActiveSampleId] = useState<string | null>(initialSample.id);
  const [productName, setProductName] = useState(initialSample.input.productName ?? '');
  const [brandName, setBrandName] = useState(initialSample.input.brand ?? '');
  const [ingredientsText, setIngredientsText] = useState(initialSample.input.ingredientsTextIt);
  const [activeBadges, setActiveBadges] = useState<PackageBadge[]>([
    ...(initialSample.input.badges ?? []),
  ]);
  const [currentResult, setCurrentResult] = useState<ScanResult>(() =>
    analyzeItalianProduct(initialSample.input)
  );
  const [history, setHistory] = useState<ScanResult[]>([]);

  const [scannerMode, setScannerMode] = useState<'photo' | 'barcode' | null>(null);
  const [scannerBusy, setScannerBusy] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const [savedLang, savedKey, savedHistory] = await Promise.all([
        store.loadLanguage(),
        store.loadGeminiKey(),
        store.loadHistory(),
      ]);
      if (savedLang) setLanguage(savedLang);
      if (savedKey) setGeminiKey(savedKey);
      setHistory(savedHistory);
    })();
  }, [store]);

  const recordResult = async (result: ScanResult) => {
    setCurrentResult(result);
    const updated = await store.saveScan(result);
    setHistory(updated);
  };

  const handleSelectLanguage = async (lang: AppLanguage) => {
    setLanguage(lang);
    await store.saveLanguage(lang);
  };

  const handleSelectSample = (sample: SampleItalianProduct) => {
    setActiveSampleId(sample.id);
    setProductName(sample.input.productName ?? '');
    setBrandName(sample.input.brand ?? '');
    setIngredientsText(sample.input.ingredientsTextIt);
    setActiveBadges([...(sample.input.badges ?? [])]);
    const evaluated = analyzeItalianProduct(sample.input);
    void recordResult(evaluated);
  };

  const handleToggleBadge = (badge: PackageBadge) => {
    setActiveSampleId(null);
    const next = activeBadges.includes(badge)
      ? activeBadges.filter((b) => b !== badge)
      : [...activeBadges, badge];
    setActiveBadges(next);
    const evaluated = analyzeItalianProduct({
      productName,
      brand: brandName,
      ingredientsTextIt: ingredientsText,
      badges: next,
      source: 'manual',
    });
    void recordResult(evaluated);
  };

  const handleRunManualCheck = () => {
    const evaluated = analyzeItalianProduct({
      productName,
      brand: brandName,
      ingredientsTextIt: ingredientsText,
      badges: activeBadges,
      source: 'manual',
    });
    void recordResult(evaluated);
  };

  const handleBarcodeLookup = async (barcode: string) => {
    setScannerBusy(true);
    setScannerError(null);
    try {
      const cached = await store.findByBarcode(barcode);
      if (cached) {
        setCurrentResult(cached);
        setProductName(cached.productName);
        setBrandName(cached.brand ?? '');
        setIngredientsText(cached.rawIngredientsIt);
        setActiveBadges([...cached.badges]);
        setScannerMode(null);
        return;
      }

      const offInput = await fetchItalianProductByBarcode(barcode);
      if (!offInput) {
        setScannerError(
          'Product not found in Open Food Facts Italy (or missing ingredient text). Try taking a photo of the ingredient list instead!'
        );
        return;
      }

      setActiveSampleId(null);
      setProductName(offInput.productName ?? '');
      setBrandName(offInput.brand ?? '');
      setIngredientsText(offInput.ingredientsTextIt);
      setActiveBadges([...(offInput.badges ?? [])]);
      const evaluated = analyzeItalianProduct(offInput);
      await recordResult(evaluated);
      setScannerMode(null);
    } catch {
      setScannerError('Network error reaching Open Food Facts Italy. Check connection or paste label.');
    } finally {
      setScannerBusy(false);
    }
  };

  const handleImageVision = async (base64Image: string, mimeType: string) => {
    setScannerBusy(true);
    setScannerError(null);
    try {
      const outcome = await extractLabelFromImage({
        base64Image,
        mimeType,
        apiKey: geminiKey,
      });

      if (!outcome.ok) {
        if (outcome.errorCode === 'not_food_or_cosmetic') {
          setActiveSampleId(null);
          setProductName('Non-Food / Non-Cosmetic Image');
          setBrandName('');
          setActiveBadges([]);
          setCurrentResult({
            id: `scan_${Date.now()}`,
            scannedAtIso: new Date().toISOString(),
            productName: 'Non-Food / Non-Cosmetic Image',
            source: 'photo',
            overallStatus: 'not_applicable',
            summaryReasonKey: 'summary.not_applicable',
            badges: [],
            rawIngredientsIt: '',
            ingredients: [],
          });
          setScannerMode(null);
          return;
        }
        setScannerError(outcome.message);
        return;
      }

      const { data } = outcome;
      setActiveSampleId(null);
      setProductName(data.productName || 'Prodotto Scansionato');
      setBrandName(data.brand || '');
      setIngredientsText(data.ingredientsTextIt);
      setActiveBadges([...data.badges]);

      const evaluated = analyzeItalianProduct({
        productName: data.productName,
        brand: data.brand,
        ingredientsTextIt: data.ingredientsTextIt,
        badges: data.badges,
        source: 'photo',
      });
      await recordResult(evaluated);
      setScannerMode(null);
    } finally {
      setScannerBusy(false);
    }
  };

  const rtl = isRtlLanguage(language);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.shell}>
          <LanguageSelector
            activeLanguage={language}
            onSelectLanguage={handleSelectLanguage}
            hasApiKey={Boolean(geminiKey.trim())}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          <View style={styles.heroHeader}>
            <Text style={[styles.appTitle, rtl && styles.textRtl]}>
              🇮🇹 {t(language, 'app.title')}
            </Text>
            <Text style={[styles.appSubtitle, rtl && styles.textRtl]}>
              {t(language, 'app.subtitle')}
            </Text>
          </View>

          <View style={[styles.primaryActions, rtl && styles.rowRtl]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setScannerError(null);
                setScannerMode('photo');
              }}
              style={styles.scanPhotoBtn}
            >
              <Text style={styles.scanPhotoBtnText}>📸 {t(language, 'action.scan_photo')}</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setScannerError(null);
                setScannerMode('barcode');
              }}
              style={styles.scanBarcodeBtn}
            >
              <Text style={styles.scanBarcodeBtnText}>🔍 {t(language, 'action.scan_barcode')}</Text>
            </Pressable>
          </View>

          <VerdictCard result={currentResult} language={language} />

          <IngredientBreakdown ingredients={currentResult.ingredients} language={language} />

          <ManualLabelPanel
            language={language}
            activeSampleId={activeSampleId}
            productName={productName}
            ingredientsText={ingredientsText}
            activeBadges={activeBadges}
            onSelectSample={handleSelectSample}
            onChangeProductName={(val) => {
              setActiveSampleId(null);
              setProductName(val);
            }}
            onChangeIngredientsText={(val) => {
              setActiveSampleId(null);
              setIngredientsText(val);
            }}
            onToggleBadge={handleToggleBadge}
            onRunManualCheck={handleRunManualCheck}
          />

          <ScanHistoryList
            history={history}
            language={language}
            onSelectScan={(scan) => {
              setCurrentResult(scan);
              setProductName(scan.productName);
              setBrandName(scan.brand ?? '');
              setIngredientsText(scan.rawIngredientsIt);
              setActiveBadges([...scan.badges]);
            }}
          />
        </View>
      </ScrollView>

      <ScannerModal
        visible={scannerMode !== null}
        initialMode={scannerMode ?? 'photo'}
        isBusy={scannerBusy}
        errorMessage={scannerError}
        onClose={() => setScannerMode(null)}
        onSubmitBarcode={handleBarcodeLookup}
        onSubmitImageBase64={handleImageVision}
      />

      <ApiKeyModal
        visible={settingsOpen}
        currentKey={geminiKey}
        onSave={(key) => {
          setGeminiKey(key);
          void store.saveGeminiKey(key);
        }}
        onClose={() => setSettingsOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  shell: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    gap: SPACING.lg,
  },
  heroHeader: {
    gap: 4,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  appSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  textRtl: {
    textAlign: 'right',
  },
  rowRtl: {
    flexDirection: 'row-reverse',
  },
  primaryActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  scanPhotoBtn: {
    flex: 1,
    backgroundColor: COLORS.brandPrimary,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanPhotoBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  scanBarcodeBtn: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.brandPrimary,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanBarcodeBtnText: {
    color: COLORS.brandPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
});
