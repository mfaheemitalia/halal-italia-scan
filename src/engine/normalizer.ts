import type { PackageBadge } from '../types/halal';

export interface ParsedClause {
  readonly raw: string;
  readonly normalizedMain: string;
  readonly normalizedFull: string;
  readonly qualifier?: string;
  readonly isSurfaceTreatment: boolean;
}

export interface ParsedItalianLabel {
  readonly clauses: readonly ParsedClause[];
  readonly mayContainText?: string;
  readonly detectedBadges: readonly PackageBadge[];
}

const CATEGORY_PREFIX_REGEX =
  /^(?:emulsionant[ei]|colorant[ei]|conservant[ei]|antiossidant[ei]|correttor[ei]\s+di\s+acidit[àa]|acidificant[ei]|agent[ei]\s+lievitant[ei]|agent[ei]\s+di\s+rivestimento|stabilizzant[ei]|addensant[ei]|gelificant[ei]|umettant[ei]|esaltator[ei]\s+di\s+sapidit[àa]|edulcorant[ei])\s*:\s*/i;

function splitTopLevelCommas(text: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(' || ch === '[') {
      depth += 1;
      current += ch;
    } else if (ch === ')' || ch === ']') {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if ((ch === ',' || ch === ';') && depth === 0) {
      const trimmed = current.trim();
      if (trimmed) parts.push(trimmed);
      current = '';
    } else {
      current += ch;
    }
  }

  const finalPart = current.trim();
  if (finalPart) parts.push(finalPart);
  return parts;
}

function detectTextBadges(fullText: string): PackageBadge[] {
  const lower = fullText.toLowerCase();
  const badges = new Set<PackageBadge>();

  if (
    lower.includes('adatto ai vegani') ||
    lower.includes('idoneo ai vegani') ||
    lower.includes('100% vegetale') ||
    lower.includes('certificato vegano') ||
    lower.includes('prodotto vegano') ||
    lower.includes('v-label vegano')
  ) {
    badges.add('vegan');
  }

  if (lower.includes('adatto ai vegetariani') || lower.includes('idoneo ai vegetariani')) {
    badges.add('vegetarian');
  }

  if (
    lower.includes('certificato halal') ||
    lower.includes('halal italia') ||
    lower.includes('world halal authority')
  ) {
    badges.add('halal_certified');
  }

  if (lower.includes('certificato kosher') || /\bkosher\b/.test(lower)) {
    badges.add('kosher');
  }

  if (/\bdop\b/.test(lower) || lower.includes('d.o.p.')) {
    badges.add('dop');
  }

  if (/\bigp\b/.test(lower) || lower.includes('i.g.p.')) {
    badges.add('igp');
  }

  return Array.from(badges);
}

function normalizeClauseText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\b\d+(?:[.,]\d+)?\s*%/g, ' ')
    .replace(/\*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildClause(rawItem: string, isSurfaceTreatment: boolean): ParsedClause | null {
  const cleaned = rawItem
    .replace(/^[-•\s]+/, '')
    .replace(/\.+$/, '')
    .replace(CATEGORY_PREFIX_REGEX, '')
    .trim();

  if (!cleaned) return null;

  const parenMatches = Array.from(cleaned.matchAll(/\(([^)]+)\)/g)).map((m) => m[1].trim());
  const nonEmptyQualifiers = parenMatches.filter(Boolean);
  const withoutParens = cleaned.replace(/\([^)]*\)/g, ' ');

  return {
    raw: cleaned,
    normalizedMain: normalizeClauseText(withoutParens),
    normalizedFull: normalizeClauseText(cleaned),
    qualifier: nonEmptyQualifiers.length > 0 ? nonEmptyQualifiers.join(', ') : undefined,
    isSurfaceTreatment,
  };
}

export function parseItalianLabel(rawText: string): ParsedItalianLabel {
  const normalizedInput = rawText
    .replace(/\r\n/g, ' ')
    .replace(/\n/g, ' ')
    .replace(/\bd\.o\.p\./gi, 'DOP')
    .replace(/\bi\.g\.p\./gi, 'IGP')
    .trim();

  if (!normalizedInput) {
    return { clauses: [], detectedBadges: [] };
  }

  const detectedBadges = detectTextBadges(normalizedInput);

  // Split sentences on period followed by whitespace or end of string (avoids 66,5% or E472a)
  const sentences = normalizedInput
    .split(/\.(?:\s+|$)/)
    .map((s) => s.trim())
    .filter(Boolean);

  const clauses: ParsedClause[] = [];
  const mayContainParts: string[] = [];

  sentences.forEach((sentence, idx) => {
    const lower = sentence.toLowerCase();

    if (/^(?:pu[òo]\s+contenere|allergeni\b|tracce\s+di\b)/i.test(lower)) {
      mayContainParts.push(sentence);
      return;
    }

    if (
      /trattat[oa]\s+con\s+alcol|trattat[oa]\s+con\s+alcool|alcol\s+etilico\s+in\s+superficie/i.test(
        lower
      )
    ) {
      const surfaceClause = buildClause(sentence, true);
      if (surfaceClause) clauses.push(surfaceClause);
      return;
    }

    // Skip pure marketing/vegan claim sentences after the first ingredient list sentence
    if (
      idx > 0 &&
      /^(?:prodotto\s+100%\s+vegetale|adatto\s+ai\s+vegani|senza\s+glutine|senza\s+olio\s+di\s+palma)/i.test(
        lower
      )
    ) {
      return;
    }

    const strippedHeader = sentence
      .replace(/^(?:ingredienti|ingredients|inci|composizione)\s*:\s*/i, '')
      .trim();
    const rawItems = splitTopLevelCommas(strippedHeader);

    for (const item of rawItems) {
      const clause = buildClause(item, false);
      if (clause) clauses.push(clause);
    }
  });

  return {
    clauses,
    mayContainText: mayContainParts.length > 0 ? mayContainParts.join('. ') : undefined,
    detectedBadges,
  };
}
