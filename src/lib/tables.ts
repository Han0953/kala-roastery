import type { CafeTable, TableArea } from '@/types/domain';

const AREA_RANK: Record<TableArea, number> = {
  indoor: 0,
  outdoor: 1,
};

function parseTableCodeParts(code: string): {
  prefix: string;
  num: number | null;
  raw: string;
} {
  const cleaned = code.trim().toUpperCase();
  const match = cleaned.match(/^([A-Z]+)[-\s]?(\d+)$/);
  if (match && match[1] && match[2]) {
    return {
      prefix: match[1],
      num: Number.parseInt(match[2], 10),
      raw: cleaned,
    };
  }
  return { prefix: cleaned, num: null, raw: cleaned };
}

export function sortCafeTables(tables: readonly CafeTable[]): CafeTable[] {
  return [...tables].sort((a, b) => {
    const areaDiff = AREA_RANK[a.area] - AREA_RANK[b.area];
    if (areaDiff !== 0) return areaDiff;

    const pa = parseTableCodeParts(a.code);
    const pb = parseTableCodeParts(b.code);

    if (pa.prefix !== pb.prefix) {
      return pa.prefix.localeCompare(pb.prefix);
    }

    if (pa.num !== null && pb.num !== null && pa.num !== pb.num) {
      return pa.num - pb.num;
    }

    return pa.raw.localeCompare(pb.raw, undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  });
}

export function suggestNextTableDraft(
  tables: readonly CafeTable[],
  area: TableArea,
): { code: string; label: string } {
  const prefix = area === 'indoor' ? 'IN' : 'OUT';
  const areaLabel = area === 'indoor' ? 'Meja Indoor' : 'Meja Outdoor';

  const usedNumbers = new Set<number>();
  for (const table of tables) {
    if (table.area !== area) continue;
    const parts = parseTableCodeParts(table.code);
    if (parts.prefix === prefix && parts.num !== null) {
      usedNumbers.add(parts.num);
    }
  }

  let nextNum = 1;
  while (usedNumbers.has(nextNum)) {
    nextNum += 1;
  }

  const padded = String(nextNum).padStart(2, '0');
  return {
    code: `${prefix}-${padded}`,
    label: `${areaLabel} ${padded}`,
  };
}
