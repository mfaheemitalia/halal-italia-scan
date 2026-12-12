export interface ItalianDopRule {
  readonly id: string;
  readonly consortiumName: string;
  readonly matchPatterns: readonly string[];
  readonly mandatesAnimalRennet: boolean;
  readonly mandatesPork: boolean;
  readonly explanationKey: string;
}

/**
 * Italian MASAF (Ministero dell'Agricoltura) DOP/IGP production rules (Disciplinari)
 * where animal origin is legally mandated even when the package simply prints "caglio".
 */
export const ITALIAN_DOP_RULES: readonly ItalianDopRule[] = [
  {
    id: 'dop_parmigiano_reggiano',
    consortiumName: 'Parmigiano Reggiano DOP',
    matchPatterns: ['parmigiano reggiano', 'parmigiano-reggiano'],
    mandatesAnimalRennet: true,
    mandatesPork: false,
    explanationKey: 'rule.dop_parmigiano_reggiano',
  },
  {
    id: 'dop_grana_padano',
    consortiumName: 'Grana Padano DOP',
    matchPatterns: ['grana padano'],
    mandatesAnimalRennet: true,
    mandatesPork: false,
    explanationKey: 'rule.dop_grana_padano',
  },
  {
    id: 'dop_pecorino_romano',
    consortiumName: 'Pecorino Romano DOP',
    matchPatterns: ['pecorino romano'],
    mandatesAnimalRennet: true,
    mandatesPork: false,
    explanationKey: 'rule.dop_pecorino_romano',
  },
  {
    id: 'dop_gorgonzola',
    consortiumName: 'Gorgonzola DOP',
    matchPatterns: ['gorgonzola dop', 'gorgonzola'],
    mandatesAnimalRennet: true,
    mandatesPork: false,
    explanationKey: 'rule.dop_animal_rennet_cheese',
  },
  {
    id: 'dop_bufala_campana',
    consortiumName: 'Mozzarella di Bufala Campana DOP',
    matchPatterns: ['mozzarella di bufala campana', 'bufala campana dop'],
    mandatesAnimalRennet: true,
    mandatesPork: false,
    explanationKey: 'rule.dop_animal_rennet_cheese',
  },
  {
    id: 'dop_asiago_fontina_taleggio',
    consortiumName: 'Formaggio Tradizionale DOP (Asiago / Fontina / Taleggio / Provolone)',
    matchPatterns: ['asiago dop', 'fontina dop', 'taleggio dop', 'provolone valpadana'],
    mandatesAnimalRennet: true,
    mandatesPork: false,
    explanationKey: 'rule.dop_animal_rennet_cheese',
  },
];

export function findMatchingDopRule(productName?: string, rawIngredients?: string): ItalianDopRule | undefined {
  const haystack = `${productName ?? ''} ${rawIngredients ?? ''}`.toLowerCase();
  return ITALIAN_DOP_RULES.find((rule) =>
    rule.matchPatterns.some((pattern) => haystack.includes(pattern))
  );
}
