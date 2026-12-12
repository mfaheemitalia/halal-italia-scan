import { ITALIAN_INGREDIENT_RULES } from '../data/italianIngredients';
import type { ParsedClause } from './normalizer';

const CODE_OR_DOCUMENT_PATTERNS: readonly RegExp[] = [
  /[{}]/,
  /=>/,
  /===/,
  /!==/,
  /<\/?[a-z][a-z0-9-]*[\s>]/i,
  /\b(?:function|const|let|var|import|export|interface|typeof|return|class)\b\s+[a-z0-9_$({]/i,
  /\bconsole\.(?:log|error|warn)\b/i,
  /\bhttps?:\/\//i,
  /#include\s*</i,
  /\bdef\s+[a-z_][a-z0-9_]*\s*\(/i,
  /\b(?:fattura|scontrino|documento commerciale|carta di credito|totale euro|grazie e arrivederci)\b/i,
];

const KNOWN_FOOD_AND_INCI_WORDS: readonly string[] = [
  // Italian food staples & terms
  'acqua',
  'farina',
  'grano',
  'frumento',
  'zucchero',
  'sale',
  'olio',
  'girasole',
  'palma',
  'oliva',
  'colza',
  'cocco',
  'mais',
  'riso',
  'avena',
  'orzo',
  'segale',
  'farro',
  'semola',
  'soia',
  'latte',
  'burro',
  'panna',
  'yogurt',
  'ricotta',
  'mascarpone',
  'uova',
  'uovo',
  'albume',
  'tuorlo',
  'cacao',
  'cioccolato',
  'pasta',
  'nocciole',
  'mandorle',
  'pistacchi',
  'arachidi',
  'noci',
  'amido',
  'fecola',
  'lievito',
  'destrosio',
  'glucosio',
  'fruttosio',
  'sciroppo',
  'maltodestrina',
  'estratto',
  'aroma',
  'aromi',
  'vanillina',
  'vaniglia',
  'acido',
  'citrico',
  'ascorbico',
  'bicarbonato',
  'carbonati',
  'lecitina',
  'lecitine',
  'caglio',
  'presame',
  'gelatina',
  'strutto',
  'lardo',
  'suino',
  'bovino',
  'pollo',
  'tacchino',
  'manzo',
  'vitello',
  'carne',
  'tonno',
  'salmone',
  'merluzzo',
  'pesce',
  'alcol',
  'alcool',
  'vino',
  'liquore',
  'aceto',
  'pomodoro',
  'patate',
  'miele',
  'spezie',
  'pepe',
  'aglio',
  'cipolla',
  'limone',
  'arancia',
  'fragola',
  'mela',
  'fibra',
  'proteine',
  'siero',
  'lattosio',
  'emulsionante',
  'emulsionanti',
  'conservante',
  'conservanti',
  'colorante',
  'coloranti',
  'addensante',
  'stabilizzante',
  'umettante',
  'edulcorante',
  // EU / Italian Cosmetic INCI staples
  'aqua',
  'water',
  'glycerin',
  'parfum',
  'fragrance',
  'tocopherol',
  'tocopheryl',
  'cetearyl',
  'cetyl',
  'stearyl',
  'butyrospermum',
  'parkii',
  'ricinus',
  'communis',
  'prunus',
  'amygdalus',
  'aloe',
  'barbadensis',
  'panthenol',
  'niacinamide',
  'dimethicone',
  'sodium',
  'potassium',
  'laureth',
  'lauryl',
  'sulfate',
  'cocamidopropyl',
  'betaine',
  'phenoxyethanol',
  'ethylhexylglycerin',
  'caprylic',
  'capric',
  'triglyceride',
  'cera',
  'alba',
  'beeswax',
  'lanolin',
  'collagen',
  'keratin',
  'squalane',
  'squalene',
  'allantoin',
  'carbomer',
  'xanthan',
  'limonene',
  'linalool',
  'geraniol',
  'citronellol',
  'mica',
  'titanium',
  'dioxide',
  'paraffinum',
  'petrolatum',
  'talc',
  'tallowate',
  'palmate',
  'cocoate',
  'adeps',
];

const KNOWN_WORD_SET = new Set(KNOWN_FOOD_AND_INCI_WORDS);

function clauseLooksLikeIngredient(clause: ParsedClause): boolean {
  const full = clause.normalizedFull;
  if (!full || full.length > 140) return false;

  if (/\be\s*\d{3,4}[a-f]?\b/i.test(full) || /\bci\s*\d{5}\b/i.test(full)) {
    return true;
  }

  if (ITALIAN_INGREDIENT_RULES.some((r) => r.patterns.some((p) => full.includes(p)))) {
    return true;
  }

  const words = full.split(/[^a-z0-9àèéìòù]+/).filter(Boolean);
  return words.some((w) => KNOWN_WORD_SET.has(w));
}

export function isLikelyFoodOrCosmeticLabel(
  rawText: string,
  clauses: readonly ParsedClause[]
): boolean {
  const trimmed = rawText.trim();
  if (!trimmed || clauses.length === 0) {
    return false;
  }

  if (CODE_OR_DOCUMENT_PATTERNS.some((rx) => rx.test(trimmed))) {
    return false;
  }

  const hasExplicitHeader = /\b(?:ingredienti|ingredients|inci|composizione)\s*:/i.test(trimmed);
  const matchedCount = clauses.filter(clauseLooksLikeIngredient).length;

  if (matchedCount === 0) {
    return false;
  }

  if (hasExplicitHeader) {
    return true;
  }

  const ratio = matchedCount / clauses.length;
  return ratio >= 0.34;
}
