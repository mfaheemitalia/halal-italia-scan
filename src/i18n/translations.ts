import type { AppLanguage } from '../types/halal';

export interface LanguageMeta {
  readonly code: AppLanguage;
  readonly label: string;
  readonly nativeLabel: string;
  readonly rtl: boolean;
}

export const SUPPORTED_LANGUAGES: readonly LanguageMeta[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', rtl: false },
  { code: 'it', label: 'Italian', nativeLabel: 'Italiano', rtl: false },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', rtl: true },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', rtl: true },
];

export function isRtlLanguage(lang: AppLanguage): boolean {
  return lang === 'ar' || lang === 'ur';
}

type TranslationTable = Record<string, Record<AppLanguage, string>>;

export const TRANSLATIONS: TranslationTable = {
  'app.title': {
    en: 'Halal Italia Scan',
    it: 'Halal Italia Scan',
    ar: 'حلال إيطاليا سكان',
    ur: 'حلال اٹلی اسکین',
  },
  'app.subtitle': {
    en: 'Check Italian ingredients & plant vs. animal origin instantly — no login needed.',
    it: 'Verifica gli ingredienti italiani e l’origine vegetale o animale — senza registrazione.',
    ar: 'افحص المكونات الإيطالية ومصدرها النباتي أو الحيواني فوراً — بدون تسجيل دخول.',
    ur: 'اطالوی اجزاء اور نباتاتی یا حیوانی ماخذ فوری چیک کریں — بغیر اکاؤنٹ کے۔',
  },
  'action.scan_photo': {
    en: 'Photo of Ingredients',
    it: 'Foto Ingredienti',
    ar: 'صورة المكونات',
    ur: 'اجزاء کی تصویر',
  },
  'action.scan_barcode': {
    en: 'Barcode Lookup',
    it: 'Codice a Barre',
    ar: 'مسح الباركود',
    ur: 'بارکوڈ چیک کریں',
  },
  'action.analyze_text': {
    en: 'Check Ingredients',
    it: 'Verifica Ingredienti',
    ar: 'فحص المكونات',
    ur: 'اجزاء چیک کریں',
  },
  'action.settings': {
    en: 'AI Vision Key',
    it: 'Chiave AI Vision',
    ar: 'مفتاح الذكاء البصري',
    ur: 'اے آئی ویژن کلید',
  },
  'section.quick_samples': {
    en: 'Try Real Italian Supermarket Products',
    it: 'Prova Prodotti Reali dei Supermercati Italiani',
    ar: 'جرّب منتجات حقيقية من المتاجر الإيطالية',
    ur: 'اطالوی سپر مارکیٹ کی حقیقی مصنوعات آزمائیں',
  },
  'section.paste_label': {
    en: 'Or Paste / Edit Italian Label Text',
    it: 'Oppure Incolla / Modifica gli Ingredienti',
    ar: 'أو الصق / عدّل نص المكونات الإيطالية',
    ur: 'یا اطالوی اجزاء کی عبارت پیسٹ / ترمیم کریں',
  },
  'section.ingredients_breakdown': {
    en: 'Ingredient & Plant/Animal Origin Breakdown',
    it: 'Dettaglio Ingredienti e Origine Vegetale/Animale',
    ar: 'تفصيل المكونات والمصدر النباتي أو الحيواني',
    ur: 'اجزاء اور نباتاتی/حیوانی ماخذ کی تفصیل',
  },
  'section.recent_scans': {
    en: 'Recent Scans (Offline Saved)',
    it: 'Scansioni Recenti (Salvate Offline)',
    ar: 'الفحوصات الأخيرة (محفوظة بدون إنترنت)',
    ur: 'حالیہ اسکینز (آف لائن محفوظ)',
  },
  'verdict.halal': {
    en: 'HALAL — Permissible',
    it: 'HALAL — Idoneo',
    ar: 'حلال — مباح',
    ur: 'حلال — جائز',
  },
  'verdict.haram': {
    en: 'HARAM — Not Permissible',
    it: 'HARAM — Non Idoneo',
    ar: 'حرام — غير مباح',
    ur: 'حرام — ناجائز',
  },
  'verdict.unconfirmed': {
    en: 'DOUBTFUL — Origin Unconfirmed',
    it: 'DUBBIO — Origine Non Confermata',
    ar: 'مشتبه به — المصدر غير مؤكد',
    ur: 'مشکوک — ماخذ غیر مصدقہ',
  },
  'verdict.not_applicable': {
    en: 'NOT A FOOD OR COSMETIC ITEM',
    it: 'NON È UN PRODOTTO ALIMENTARE O COSMETICO',
    ar: 'ليس منتجاً غذائياً أو تجميلياً',
    ur: 'یہ غذائی یا کاسمیٹک پروڈکٹ نہیں ہے',
  },
  'origin.plant': {
    en: 'Plant Origin',
    it: 'Origine Vegetale',
    ar: 'مصدر نباتي',
    ur: 'نباتاتی ماخذ',
  },
  'origin.animal': {
    en: 'Animal Origin',
    it: 'Origine Animale',
    ar: 'مصدر حيواني',
    ur: 'حیوانی ماخذ',
  },
  'origin.insect': {
    en: 'Insect Origin',
    it: 'Origine da Insetti',
    ar: 'مصدر حشري',
    ur: 'حشرات کا ماخذ',
  },
  'origin.alcohol': {
    en: 'Alcohol / Ethanol',
    it: 'Alcol / Liquore',
    ar: 'كحول / إيثانول',
    ur: 'الکحل / ایتھنول',
  },
  'origin.synthetic_mineral': {
    en: 'Mineral / Fermentation',
    it: 'Minerale / Fermentazione',
    ar: 'معدني / تخمير نباتي',
    ur: 'معدنی / خمیر شدہ',
  },
  'origin.dairy_egg': {
    en: 'Dairy / Egg',
    it: 'Latticini / Uova',
    ar: 'ألبان / بيض',
    ur: 'دودھ / انڈا',
  },
  'origin.fish': {
    en: 'Fish / Marine',
    it: 'Pesce / Marino',
    ar: 'سمك / بحري',
    ur: 'مچھلی / سمندری',
  },
  'origin.unconfirmed': {
    en: 'Plant or Animal (Undisclosed)',
    it: 'Vegetale o Animale (Non Dichiarato)',
    ar: 'نباتي أو حيواني (غير معلن)',
    ur: 'نباتاتی یا حیوانی (غیر واضح)',
  },
  'badge.vegan': {
    en: 'Vegan Verified',
    it: '100% Vegano',
    ar: 'نباتي صرف معتمد',
    ur: 'مصدقہ ویگن (نباتاتی)',
  },
  'badge.vegetarian': {
    en: 'Vegetarian',
    it: 'Vegetariano',
    ar: 'نباتي',
    ur: 'سبزی خور (ویجیٹیرین)',
  },
  'badge.halal_certified': {
    en: 'Halal Certified',
    it: 'Certificato Halal',
    ar: 'شهادة حلال',
    ur: 'حلال سرٹیفائیڈ',
  },
  'badge.kosher': {
    en: 'Kosher',
    it: 'Kosher',
    ar: 'كوشر',
    ur: 'کوشر',
  },
  'badge.dop': {
    en: 'Italian DOP Law',
    it: 'Disciplinare DOP',
    ar: 'قانون DOP الإيطالي',
    ur: 'اطالوی DOP قانون',
  },
  'badge.igp': {
    en: 'Italian IGP',
    it: 'Indicazione IGP',
    ar: 'علامة IGP الإيطالية',
    ur: 'اطالوی IGP نشان',
  },
  'summary.halal_permissible': {
    en: 'All detected Italian ingredients are permissible (plant, dairy/egg, fish, or safe mineral/fermentation sources).',
    it: 'Tutti gli ingredienti rilevati risultano idonei (fonti vegetali, lattiero-casearie, ittiche o minerali sicure).',
    ar: 'جميع المكونات الإيطالية المكتشفة مباحة (من مصادر نباتية أو ألبان أو أسماك أو معادن آمنة).',
    ur: 'تمام شناخت شدہ اطالوی اجزاء جائز ہیں (نباتاتی، دودھ/انڈے، مچھلی یا محفوظ معدنی ماخذ)۔',
  },
  'summary.halal_vegan_verified': {
    en: 'Verified Vegan claim confirms all fatty-acid additives (like E471/E422) come 100% from plants and no alcohol was found.',
    it: 'L’indicazione Vegana conferma che gli additivi (es. E471/E422) sono 100% vegetali e non è presente alcol.',
    ar: 'علامة المنتج النباتي تؤكد أن المضافات مثل E471/E422 من مصدر نباتي 100% مع عدم وجود كحول.',
    ur: 'ویگن تصدیق سے ثابت ہے کہ تمام اضافی اجزاء (جیسے E471/E422) 100% نباتاتی ہیں اور الکحل موجود نہیں۔',
  },
  'summary.halal_certified': {
    en: 'Product carries a Halal certification mark and contains no prohibited alcohol or pork ingredients.',
    it: 'Il prodotto riporta una certificazione Halal e non contiene alcol o derivati suini.',
    ar: 'يحمل المنتج علامة شهادة حلال ولا يحتوي على كحول أو مشتقات خنزير.',
    ur: 'اس پروڈکٹ پر حلال سرٹیفکیشن موجود ہے اور اس میں الکحل یا خنزیر کے اجزاء نہیں ہیں۔',
  },
  'summary.haram_alcohol': {
    en: 'Contains ethyl alcohol, wine, or liqueur (note: many Italian packaged breads are surface-treated with ethyl alcohol).',
    it: 'Contiene alcol etilico, vino o liquori (nota: molti pani confezionati in Italia sono trattati con alcol etilico).',
    ar: 'يحتوي على كحول إيثيلي أو نبيذ أو مسكرات (تنبيه: كثير من الخبز المعلب في إيطاليا يُعالج بالكحول الإيثيلي).',
    ur: 'اس میں ایتھائل الکحل، شراب یا لیکور شامل ہے (نوٹ: اٹلی میں کئی پیک شدہ ڈبل روٹیوں پر الکحل کا اسپرے ہوتا ہے)۔',
  },
  'summary.haram_dop_rennet': {
    en: 'Under official Italian DOP consortium law, this cheese legally requires animal calf/lamb rennet (non-Halal slaughter).',
    it: 'Secondo il disciplinare ufficiale DOP italiano, questo formaggio richiede obbligatoriamente caglio animale.',
    ar: 'بموجب قانون حماية المنشأ الإيطالي (DOP)، يشترط هذا الجبن استخدام منفحة حيوانية غير مذكاة حلالاً.',
    ur: 'اطالوی DOP سرکاری قانون کے مطابق اس پنیر میں بچھڑے یا بھیڑ کا حیوانی رینٹ (پنیر مایہ) لازمی استعمال ہوتا ہے۔',
  },
  'summary.haram_animal': {
    en: 'Contains non-permissible animal, pork, gelatin, or insect-derived ingredients without Halal certification.',
    it: 'Contiene ingredienti di origine suina, animale non certificata Halal, gelatina o coloranti da insetti.',
    ar: 'يحتوي على مكونات من الخنزير أو جيلاتين حيواني أو حشرات أو لحوم غير معتمدة حلالاً.',
    ur: 'اس میں خنزیر، غیر حلال حیوانی اجزاء، جیلاٹن یا حشرات سے ماخوذ رنگ شامل ہیں۔',
  },
  'summary.unconfirmed_origin': {
    en: 'Contains Italian/EU additives that can come from either plants or animals, and the label/brand has not disclosed the source.',
    it: 'Contiene additivi che in UE possono avere origine vegetale o animale non specificata sull’etichetta.',
    ar: 'يحتوي على مضافات قد تكون نباتية أو حيوانية في القانون الأوروبي، ولم يوضح الملصق مصدرها.',
    ur: 'اس میں ایسے اجزاء شامل ہیں جو پودوں یا جانوروں دونوں سے ہو سکتے ہیں اور لیبل پر ماخذ واضح نہیں۔',
  },
  'summary.not_applicable': {
    en: 'This image or text is not a food or cosmetic ingredient list (e.g. code, document, or unrelated object). Please scan a food ("Ingredienti") or cosmetic ("Ingredients / INCI") label.',
    it: 'Questa immagine o testo non è un elenco di ingredienti alimentari o cosmetici. Scansiona l’etichetta "Ingredienti" o "INCI" di un prodotto.',
    ar: 'هذه الصورة أو النص ليست قائمة مكونات لمنتج غذائي أو تجميلي (مثل كود برمجي أو مستند). يرجى تصوير قائمة المكونات (Ingredienti / INCI).',
    ur: 'یہ تصویر یا تحریر کسی غذائی یا کاسمیٹک پروڈکٹ کے اجزاء کی فہرست نہیں ہے (جیسے کوڈ یا دستاویز)۔ براہ کرم پروڈکٹ کے اجزاء (Ingredienti / INCI) کی تصویر لیں۔',
  },
  'rule.cosmetic_fatty_alcohol_safe': {
    en: 'Non-intoxicating aromatic/preservative alcohol used safely in cosmetics (not ethanol).',
    it: 'Alcol aromatico/conservante cosmetico non inebriante (non è alcol etilico).',
    ar: 'كحول عطري حافظ يُستخدم في التجميل وليس كحولاً إيثيلياً مسكراً.',
    ur: 'کاسمیٹکس میں استعمال ہونے والا غیر نشہ آور محفوظ جزو (یہ ایتھنول نہیں ہے)۔',
  },
  'rule.cosmetic_fatty_alcohol': {
    en: 'Cosmetic waxy fatty alcohol (Cetearyl/Cetyl/Stearyl Alcohol): non-intoxicating, usually coconut/palm-based when Vegan, or tallow-derived if unmarked.',
    it: 'Alcol grasso ceroso cosmetico (non etilico): vegetale se Vegano, altrimenti verificare origine da sego o palma/cocco.',
    ar: 'كحول دهني شمعي تجميلي (غير مسكر): يكون نباتياً إذا وُجدت علامة Vegano وإلا فيجب التأكد من مصدره.',
    ur: 'کاسمیٹک مومی فیٹی الکحل (نشہ آور نہیں): ویگن نشان ہو تو نباتاتی ہے ورنہ ماخذ غیر واضح ہے۔',
  },
  'rule.beeswax_safe': {
    en: 'Natural beeswax (Cera Alba / E901) — non-slaughter bee byproduct, permissible.',
    it: "Cera d'api naturale (Cera Alba / E901) — sottoprodotto apistico idoneo.",
    ar: 'شمع العسل الطبيعي (Cera Alba / E901) — مباح شرعاً.',
    ur: 'قدرتی شہد کی مکھی کا موم (Cera Alba / E901) — جائز۔',
  },
  'rule.default_safe': {
    en: 'Standard permissible food ingredient.',
    it: 'Ingrediente alimentare comune idoneo.',
    ar: 'مكوّن غذائي أساسي مباح.',
    ur: 'عام جائز غذائی جزو۔',
  },
  'rule.burro_di_cacao': {
    en: '100% plant fat pressed from cocoa beans ("burro" means cocoa butter here, not dairy or animal fat).',
    it: 'Grasso 100% vegetale estratto dal cacao (non è burro animale).',
    ar: 'زبدة الكاكاو نباتية 100% مستخلصة من حبوب الكاكاو وليست دهناً حيوانياً.',
    ur: 'کوکو بینز سے حاصل کردہ 100% نباتاتی چکنائی (یہ جانور کا مکھن نہیں ہے)۔',
  },
  'rule.plant_ingredient': {
    en: '100% plant-derived ingredient.',
    it: 'Ingrediente di origine 100% vegetale.',
    ar: 'مكوّن من مصدر نباتي 100%.',
    ur: '100% نباتاتی ماخذ سے حاصل شدہ جزو۔',
  },
  'rule.acido_lattico': {
    en: 'Produced by microbial fermentation of plant sugars (despite the name "lattico", it is not animal meat/fat).',
    it: 'Ottenuto per fermentazione zuccherina microbica; privo di derivati di macellazione.',
    ar: 'حمض اللاكتيك يُنتج بالتخمير الميكروبي للسكريات النباتية وليس مشتقاً حيوانياً.',
    ur: 'لیکٹک ایسڈ نباتاتی شکر کے خمیر سے بنتا ہے، اس کا گوشت یا حیوانی چربی سے تعلق نہیں۔',
  },
  'rule.cremor_tartaro': {
    en: 'Purified mineral baking salt (potassium bitartrate, E336) — non-intoxicating and permissible.',
    it: 'Sale minerale purificato usato come agente lievitante (E336), privo di alcol.',
    ar: 'ملح معدني نقي يُستخدم للخبز (E336) خالٍ من المسكرات ومباح.',
    ur: 'بیکنگ کے لیے خالص معدنی نمک (E336)، الکحل سے پاک اور جائز۔',
  },
  'rule.polyols_not_alcohol': {
    en: 'Plant-derived sugar polyol sweetener (maltitol/sorbitol/xylitol) — NOT intoxicating ethanol alcohol.',
    it: 'Dolcificante poliolico vegetale (maltitolo/sorbitolo/xilitolo): NON è alcol etilico.',
    ar: 'مُحلٍّ سكري نباتي (بوليول مثل المالتيتول أو السوربيتول) وليس كحولاً مسكراً.',
    ur: 'نباتاتی شوگر الکحل مٹھاس (مالٹیٹول/سوربیٹول) — یہ نشہ آور ایتھنول الکحل نہیں ہے۔',
  },
  'rule.vinegar_halal': {
    en: 'Standard culinary vinegar (complete acetic fermentation) — permissible by scholarly consensus.',
    it: 'Aceto alimentare ottenuto per fermentazione acetica completa — idoneo.',
    ar: 'خل طعام محول بالكامل إلى حمض الخليك — مباح شرعاً.',
    ur: 'عام کھانے کا سرکہ (مکمل ایسیٹک خمیر شدہ) — شرعی طور پر جائز۔',
  },
  'rule.plant_lecithin': {
    en: 'Plant emulsifier (soy or sunflower lecithin, E322).',
    it: 'Emulsionante vegetale (lecitina di soia o girasole, E322).',
    ar: 'مستحلب نباتي (ليسيثين الصويا أو دوار الشمس E322).',
    ur: 'نباتاتی ایملسیفائر (سویا یا سورج مکھی کا لیسیتھین، E322)۔',
  },
  'rule.plant_gelling': {
    en: '100% plant-based gelling agent (pectin, agar-agar, or locust bean/guar gum).',
    it: 'Gelificante o addensante 100% vegetale (pectina, agar-agar, carrube o guar).',
    ar: 'مادة مكثفة نباتية 100% (بكتين أو أغار أو صمغ نباتي).',
    ur: '100% نباتاتی جیلنگ جزو (پیکٹن، آگر آگر یا گوار گم)۔',
  },
  'rule.gelatina_pesce': {
    en: 'Gelatin explicitly sourced from fish — permissible.',
    it: 'Gelatina dichiarata di origine ittica (pesce) — idonea.',
    ar: 'جيلاتين مستخرج صراحةً من السمك — مباح.',
    ur: 'واضح طور پر مچھلی سے حاصل کردہ جیلاٹن — جائز۔',
  },
  'rule.colla_di_pesce_trap': {
    en: 'Italian trap: despite meaning "fish glue", Italian "colla di pesce" sheets are almost always PORK gelatin unless marked vegan/fish!',
    it: 'Attenzione: in Italia il termine tradizionale "colla di pesce" indica quasi sempre gelatina SUINA!',
    ar: 'تنبيه مهم في إيطاليا: مصطلح "colla di pesce" يعني حرفياً غراء السمك لكنه في المتاجر الإيطالية جيلاتين خنزير غالباً!',
    ur: 'اہم اطالوی انتباہ: "colla di pesce" کے لفظی معنی مچھلی کی گوند ہیں مگر اٹلی میں یہ عموماً خنزیر (سور) کا جیلاٹن ہوتا ہے!',
  },
  'rule.gelatina_alimentare': {
    en: 'Plain "gelatina alimentare" in Italy is predominantly pork or non-Halal bovine skin/bone gelatin.',
    it: 'La "gelatina alimentare" generica in Italia deriva quasi sempre da cotenna suina o bovino non Halal.',
    ar: 'الجيلاتين الغذائي غير المحدد في إيطاليا يُستخرج غالباً من جلد الخنزير أو بقر غير مذكى حلالاً.',
    ur: 'اٹلی میں عام "gelatina alimentare" زیادہ تر خنزیر یا غیر حلال گائے کی کھال/ہڈیوں سے بنتا ہے۔',
  },
  'rule.caglio_microbico': {
    en: 'Microbial or plant coagulant ("caglio microbico/vegetale") — no animal rennet used.',
    it: 'Coagulante microbico o vegetale — nessun caglio animale utilizzato.',
    ar: 'منفحة ميكروبية أو نباتية — خالية تماماً من المنفحة الحيوانية.',
    ur: 'مائیکروبیل یا نباتاتی پنیر مایہ — اس میں حیوانی رینٹ استعمال نہیں ہوا۔',
  },
  'rule.caglio_animale': {
    en: 'Animal rennet/pepsin from calf, lamb, or pork stomach without Halal slaughter certification.',
    it: 'Caglio animale o pepsina da stomaco di vitello/agnello/suino senza certificazione Halal.',
    ar: 'منفحة حيوانية أو ببسين مستخرج من معدة العجل أو الحمل أو الخنزير بدون شهادة ذبح حلال.',
    ur: 'بچھڑے، بھیڑ یا خنزیر کے معدے سے حاصل کردہ حیوانی رینٹ (حلال ذبیحہ سرٹیفکیٹ کے بغیر)۔',
  },
  'rule.caglio_unconfirmed': {
    en: 'Plain "caglio" in Italy can be calf/lamb stomach rennet or microbial; source is not stated on the label.',
    it: 'Il "caglio" generico può essere animale (vitello/agnello) o microbico; origine non indicata.',
    ar: 'كلمة "caglio" وحدها قد تعني منفحة حيوانية أو ميكروبية، ولم يذكر الملصق نوعها.',
    ur: 'صرف "caglio" لکھا ہونے کی صورت میں یہ حیوانی یا مائیکروبیل دونوں ہو سکتا ہے، ماخذ درج نہیں۔',
  },
  'rule.surface_alcohol': {
    en: 'Surface-treated with ethyl alcohol ("trattato con alcol etilico") — very common in Italian sliced breads and piadine.',
    it: 'Prodotto trattato in superficie con alcol etilico (molto comune in Italia su pane in cassetta e piadine).',
    ar: 'معالج سطحياً بالكحول الإيثيلي لحفظ الخبز — شائع جداً في خبز التوست والفطائر الإيطالية.',
    ur: 'سطح پر ایتھائل الکحل کا استعمال ("trattato con alcol etilico") — اٹلی کی سلائس بریڈ اور پیاڈینا میں بہت عام ہے۔',
  },
  'rule.alcohol_ingredient': {
    en: 'Contains intoxicating alcohol, Italian wine, or liqueur.',
    it: 'Contiene alcol etilico, vino o liquore.',
    ar: 'يحتوي على كحول إيثيلي أو نبيذ أو مشروب كحولي.',
    ur: 'اس میں ایتھائل الکحل، شراب یا لیکور شامل ہے۔',
  },
  'rule.pork_ingredient': {
    en: 'Pork meat or pork fat derivative (e.g., strutto = pork lard, guanciale, lardo, prosciutto).',
    it: 'Carne suina o grasso di maiale (es. strutto, lardo, pancetta, prosciutto).',
    ar: 'لحم خنزير أو شحم خنزير (مثل strutto أي دهن الخنزير الشائع في المخبوزات الإيطالية).',
    ur: 'خنزیر (سور) کا گوشت یا چربی (مثلاً strutto جو اطالوی بیکری اشیاء میں استعمال ہوتی ہے)۔',
  },
  'rule.e120_insect': {
    en: 'E120 (Carmine / Cochineal) is a red dye extracted from crushed insects.',
    it: 'E120 (Carminio / Cocciniglia) è un colorante rosso estratto da insetti.',
    ar: 'الملون الأحمر E120 (الكارمين / القرمز) مستخرج من الحشرات.',
    ur: 'سرخ رنگ E120 (کارمائن) کیڑوں (حشرات) سے حاصل کیا جاتا ہے۔',
  },
  'rule.e904_shellac': {
    en: 'E904 (Shellac / Gommalacca) is a resin secreted by lac insects; scholars differ on its permissibility.',
    it: 'E904 (Gommalacca) è una resina secreta da insetti; idoneità discussa.',
    ar: 'المادة اللامعة E904 (الشلاك) إفراز حشري فيه خلاف فقهي.',
    ur: 'چمکدار تہہ E904 (شیلاک) کیڑوں کی رطوبت سے بنتی ہے جس میں فقہی اختلاف ہے۔',
  },
  'rule.non_halal_meat': {
    en: 'Meat, poultry, or animal fat without an official Halal slaughter certification.',
    it: 'Carne, pollame o grasso animale privo di certificazione di macellazione Halal.',
    ar: 'لحوم أو دواجن أو دهون حيوانية غير مرفقة بشهادة ذبح حلال.',
    ur: 'گوشت، مرغی یا حیوانی چربی جس کے ساتھ حلال ذبیحہ کی تصدیق موجود نہیں۔',
  },
  'rule.e471_origin': {
    en: 'EU additive E471/E472 (mono- & diglycerides) can be made from plant oils OR pork/beef fat when unmarked.',
    it: 'L’emulsionante E471/E472 può derivare da oli vegetali oppure da grassi animali (suino/bovino) se non specificato.',
    ar: 'المستحلب E471/E472 قد يُصنع من زيوت نباتية أو من دهون حيوانية (خنزير/بقر) عند عدم تحديد المصدر.',
    ur: 'ایملسیفائر E471/E472 نباتاتی تیل یا جانوروں (خنزیر/گائے) کی چربی دونوں سے بن سکتا ہے جب ماخذ نہ لکھا ہو۔',
  },
  'rule.e422_glycerol': {
    en: 'E422 (Glycerol) can derive from plant oils, propylene synthesis, or animal fats when unmarked.',
    it: 'Il glicerolo (E422) può avere origine vegetale o animale se non indicato.',
    ar: 'الجليسرول (E422) قد يكون نباتي المصدر أو من دهون حيوانية إذا لم يُحدد.',
    ur: 'گلیسرول (E422) نباتاتی تیل یا حیوانی چربی دونوں سے حاصل ہو سکتا ہے اگر وضاحت نہ ہو۔',
  },
  'rule.fatty_acid_additive': {
    en: 'Fatty-acid salt/ester additive (E470/E432–E436/E481/E570) whose plant vs. animal origin is undisclosed.',
    it: 'Additivo da acidi grassi (E470/E432–E436/E481/E570) con origine vegetale o animale non dichiarata.',
    ar: 'مضاف من الأحماض الدهنية لم يُكشف إن كان مصدره نباتياً أم حيوانياً.',
    ur: 'فیٹی ایسڈ ایڈیٹیو جس کے نباتاتی یا حیوانی ماخذ کی وضاحت موجود نہیں۔',
  },
  'rule.e920_cysteine': {
    en: 'E920 (L-cysteine) flour improver can derive from poultry feathers, pig bristles, or plant fermentation.',
    it: 'L-cisteina (E920): può derivare da piume, setole suine o fermentazione vegetale.',
    ar: 'محسن الدقيق E920 قد يُستخرج من ريش الطيور أو شعر الخنزير أو التخمير النباتي.',
    ur: 'آٹے میں استعمال ہونے والا E920 پرندوں کے پروں، خنزیر کے بالوں یا نباتاتی خمیر سے ہو سکتا ہے۔',
  },
  'rule.resolved_plant_qualifier': {
    en: 'Italian label explicitly confirms 100% plant origin in parentheses.',
    it: 'L’etichetta italiana dichiara espressamente l’origine vegetale.',
    ar: 'الملصق الإيطالي يؤكد صراحةً أن المصدر نباتي 100%.',
    ur: 'اطالوی لیبل پر قوسین میں واضح طور پر نباتاتی ماخذ درج ہے۔',
  },
  'rule.resolved_by_vegan': {
    en: 'Confirmed 100% plant-derived via the product’s Vegan / 100% Vegetale declaration.',
    it: 'Confermato di origine 100% vegetale grazie alla certificazione/indicazione Vegana.',
    ar: 'تم تأكيد المصدر النباتي 100% بفضل شهادة المنتج النباتي (Vegano).',
    ur: 'پروڈکٹ کے ویگن (100% نباتاتی) نشان کی بنا پر نباتاتی ماخذ کی تصدیق ہو گئی۔',
  },
  'rule.resolved_by_vegetarian': {
    en: 'Confirmed free from slaughter-derived animal fats via Vegetarian / Kosher status.',
    it: 'Esclusi grassi da macellazione animale grazie all’idoneità Vegetariana / Kosher.',
    ar: 'تم استبعاد شحوم الذبائح الحيوانية بفضل علامة النباتي / الكوشر.',
    ur: 'ویجیٹیرین / کوشر درجہ بندی سے ذبیحہ کی حیوانی چربی کا امکان ختم ہو گیا۔',
  },
  'rule.resolved_by_halal_cert': {
    en: 'Verified permissible through official Halal certification on the product.',
    it: 'Verificato idoneo tramite certificazione ufficiale Halal sul prodotto.',
    ar: 'تم التحقق من حليته عبر شهادة الحلال الرسمية على المنتج.',
    ur: 'پروڈکٹ پر موجود باضابطہ حلال سرٹیفکیٹ کے ذریعے جائز ہونے کی تصدیق۔',
  },
  'rule.dop_parmigiano_reggiano': {
    en: 'Italian DOP Law (Parmigiano Reggiano): strictly requires calf stomach rennet ("caglio di vitello") — animal origin.',
    it: 'Disciplinare Parmigiano Reggiano DOP: impone per legge esclusivamente caglio animale di vitello.',
    ar: 'قانون بارميجيانو ريجيانو DOP الإيطالي يلزم قانوناً باستخدام منفحة معدة العجل الحيوانية فقط.',
    ur: 'اطالوی Parmigiano Reggiano DOP قانون کے تحت صرف بچھڑے کے معدے کا حیوانی رینٹ استعمال کرنا لازمی ہے۔',
  },
  'rule.dop_grana_padano': {
    en: 'Italian DOP Law (Grana Padano): legally mandates calf animal rennet ("caglio di vitello").',
    it: 'Disciplinare Grana Padano DOP: prevede obbligatoriamente l’uso di caglio di vitello.',
    ar: 'قانون غرانا بادانو DOP الإيطالي يفرض استخدام منفحة العجل الحيوانية.',
    ur: 'اطالوی Grana Padano DOP قانون کے مطابق اس میں بچھڑے کا حیوانی رینٹ لازمی ہے۔',
  },
  'rule.dop_pecorino_romano': {
    en: 'Italian DOP Law (Pecorino Romano): legally mandates lamb rennet paste ("caglio in pasta di agnello").',
    it: 'Disciplinare Pecorino Romano DOP: impone l’uso di caglio in pasta di agnello.',
    ar: 'قانون بيكورينو رومانو DOP الإيطالي يلزم باستخدام منفحة الحمل الحيوانية.',
    ur: 'اطالوی Pecorino Romano DOP قانون کے مطابق اس میں بھیڑ کے بچے کا حیوانی رینٹ لازمی ہے۔',
  },
  'rule.dop_animal_rennet_cheese': {
    en: 'Official Italian DOP cheese specification mandates traditional animal rennet.',
    it: 'Il disciplinare ufficiale DOP di questo formaggio impone caglio di origine animale.',
    ar: 'دفتر شروط جبن DOP الإيطالي الرسمي يشترط المنفحة الحيوانية التقليدية.',
    ur: 'اس اطالوی DOP پنیر کے سرکاری ضابطے کے مطابق حیوانی رینٹ لازمی ہے۔',
  },
  'rule.brand_ferrero_plant': {
    en: 'Ferrero / Kinder / Nutella public specification confirms plant-derived emulsifiers (soy/sunflower/palm).',
    it: 'Le specifiche pubbliche Ferrero / Kinder / Nutella confermano emulsionanti di origine vegetale.',
    ar: 'تؤكد بيانات شركة فيريرو / نوتيلا / كيندر أن المستحلبات المستخدمة نباتية المصدر.',
    ur: 'فیریرو / نٹیلا / کنڈر کی سرکاری معلومات کے مطابق ان کے ایملسیفائرز نباتاتی ماخذ سے ہیں۔',
  },
  'rule.brand_loacker_plant': {
    en: 'Loacker public quality statement confirms plant-sourced soy lecithin and zero animal fats.',
    it: 'Le dichiarazioni di qualità Loacker confermano lecitine vegetali e assenza di grassi animali.',
    ar: 'تؤكد شركة لواكر استخدام ليسيثين الصويا النباتي وعدم استخدام دهون حيوانية.',
    ur: 'لواکر (Loacker) کے سرکاری معیار کے مطابق اس میں نباتاتی لیسیتھین ہے اور حیوانی چربی نہیں۔',
  },
  'rule.brand_barilla_plant': {
    en: 'Barilla classic line specification confirms plant-origin emulsifiers.',
    it: 'Le schede prodotto Barilla linea classica confermano emulsionanti di origine vegetale.',
    ar: 'تؤكد مواصفات باريلا استخدام مستحلبات نباتية المصدر.',
    ur: 'باریلا (Barilla) کی کلاسک مصنوعات میں نباتاتی ایملسیفائرز کی تصدیق موجود ہے۔',
  },
};

export function t(lang: AppLanguage, key: string): string {
  const entry = TRANSLATIONS[key];
  if (!entry) return key;
  return entry[lang] ?? entry.en ?? key;
}
