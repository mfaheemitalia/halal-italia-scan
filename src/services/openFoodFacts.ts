import type { AnalyzeInput, PackageBadge } from '../types/halal';

export interface OpenFoodFactsPayload {
  readonly status?: number;
  readonly product?: {
    readonly product_name_it?: string;
    readonly product_name?: string;
    readonly brands?: string;
    readonly ingredients_text_it?: string;
    readonly ingredients_text?: string;
    readonly labels_tags?: readonly string[];
    readonly ingredients_analysis_tags?: readonly string[];
  };
}

export function sanitizeBarcode(rawBarcode: string): string | null {
  const digits = rawBarcode.replace(/\D+/g, '');
  if (digits.length < 8 || digits.length > 14) {
    return null;
  }
  return digits;
}

export function mapOffProductToAnalyzeInput(
  barcode: string,
  payload: OpenFoodFactsPayload
): AnalyzeInput | null {
  if (payload.status !== 1 || !payload.product) {
    return null;
  }

  const p = payload.product;
  const ingredientsTextIt = (p.ingredients_text_it || p.ingredients_text || '').trim();
  if (!ingredientsTextIt) {
    return null;
  }

  const badges = new Set<PackageBadge>();
  const allTags = [...(p.labels_tags ?? []), ...(p.ingredients_analysis_tags ?? [])].map((tag) =>
    tag.toLowerCase()
  );

  if (allTags.includes('en:vegan') || allTags.includes('it:vegano')) {
    badges.add('vegan');
  }
  if (allTags.includes('en:vegetarian') || allTags.includes('it:vegetariano')) {
    badges.add('vegetarian');
  }
  if (allTags.some((tag) => tag.includes('halal'))) {
    badges.add('halal_certified');
  }
  if (allTags.some((tag) => tag.includes('kosher'))) {
    badges.add('kosher');
  }
  if (allTags.some((tag) => tag.includes('pdo') || tag.includes('dop'))) {
    badges.add('dop');
  }
  if (allTags.some((tag) => tag.includes('pgi') || tag.includes('igp'))) {
    badges.add('igp');
  }

  return {
    productName: (p.product_name_it || p.product_name || 'Prodotto Italiano').trim(),
    brand: p.brands?.trim() || undefined,
    barcode,
    ingredientsTextIt,
    badges: Array.from(badges),
    source: 'barcode',
  };
}

export async function fetchItalianProductByBarcode(
  rawBarcode: string,
  fetchImpl: typeof fetch = fetch
): Promise<AnalyzeInput | null> {
  const cleanBarcode = sanitizeBarcode(rawBarcode);
  if (!cleanBarcode) {
    return null;
  }

  const fields =
    'product_name_it,product_name,brands,ingredients_text_it,ingredients_text,labels_tags,ingredients_analysis_tags';
  const url = `https://it.openfoodfacts.org/api/v2/product/${cleanBarcode}.json?fields=${fields}`;

  const response = await fetchImpl(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as OpenFoodFactsPayload;
  return mapOffProductToAnalyzeInput(cleanBarcode, payload);
}
