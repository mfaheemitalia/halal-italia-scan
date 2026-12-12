import type { AnalyzeInput } from '../types/halal';

export interface SampleItalianProduct {
  readonly id: string;
  readonly shortLabel: string;
  readonly storeCategory: string;
  readonly input: AnalyzeInput;
}

export const SAMPLE_ITALIAN_PRODUCTS: readonly SampleItalianProduct[] = [
  {
    id: 'nutella_ferrero',
    shortLabel: 'Nutella (Ferrero)',
    storeCategory: 'Dolci / Spalmabili',
    input: {
      productName: 'Nutella Crema Spalmabile',
      brand: 'Ferrero',
      barcode: '8000500037560',
      ingredientsTextIt:
        'Ingredienti: zucchero, olio di palma, nocciole (13%), latte scremato in polvere (8,7%), cacao magro (7,4%), emulsionanti: lecitine (soia), vanillina.',
      badges: ['vegetarian'],
      source: 'sample',
    },
  },
  {
    id: 'pan_bauletto_alcol',
    shortLabel: 'Pan Bauletto (Alcol)',
    storeCategory: 'Forno / Pane',
    input: {
      productName: 'Pan Bauletto Bianco',
      brand: 'Mulino Bianco',
      barcode: '8076809518581',
      ingredientsTextIt:
        "Ingredienti: farina di grano tenero tipo '0' 66,5%, acqua, olio di semi di girasole 4,1%, lievito, destrosio, sale, farina di orzo maltato. Trattato con alcol etilico in superficie. Può contenere tracce di soia e senape.",
      source: 'sample',
    },
  },
  {
    id: 'parmigiano_dop',
    shortLabel: 'Parmigiano DOP',
    storeCategory: 'Formaggi DOP',
    input: {
      productName: 'Parmigiano Reggiano DOP 24 Mesi',
      brand: 'Consorzio Tutela',
      barcode: '8001000000012',
      ingredientsTextIt: 'Ingredienti: latte, sale, caglio.',
      badges: ['dop'],
      source: 'sample',
    },
  },
  {
    id: 'croissant_vegano_e471',
    shortLabel: 'Cornetto Vegano (E471)',
    storeCategory: 'Colazione Vegana',
    input: {
      productName: 'Cornetto Sfogliato 100% Vegetale',
      brand: 'Misura / Linea Veg',
      ingredientsTextIt:
        'Ingredienti: farina di frumento, margarina vegetale, zucchero, lievito madre, emulsionanti: mono- e digliceridi degli acidi grassi (E471), umettante: glicerolo (E422), aromi naturali. Prodotto 100% vegetale, adatto ai vegani.',
      badges: ['vegan'],
      source: 'sample',
    },
  },
  {
    id: 'brioche_e471_dubbio',
    shortLabel: 'Brioche E471 (Dubbio)',
    storeCategory: 'Merendine',
    input: {
      productName: 'Cornetto Classico da Supermercato',
      brand: 'Marca Privata',
      ingredientsTextIt:
        'Ingredienti: farina di grano tenero, zucchero, uova fresche, burro, emulsionanti: mono- e digliceridi degli acidi grassi (E471), sale, aromi.',
      source: 'sample',
    },
  },
  {
    id: 'caramelle_colla_pesce',
    shortLabel: 'Budino Colla di Pesce',
    storeCategory: 'Pasticceria / Gelatine',
    input: {
      productName: 'Panna Cotta Tradizionale',
      brand: 'Gastronomia Italiana',
      ingredientsTextIt:
        'Ingredienti: panna fresca pastorizzata, zucchero, latte, addensante: colla di pesce (gelatina alimentare), estratto di vaniglia, colorante: E120.',
      source: 'sample',
    },
  },
];
