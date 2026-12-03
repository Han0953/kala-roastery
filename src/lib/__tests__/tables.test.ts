import { describe, expect, it } from 'vitest';
import { sortCafeTables, suggestNextTableDraft } from '@/lib/tables';
import type { CafeTable } from '@/types/domain';

const mk = (code: string, area: 'indoor' | 'outdoor'): CafeTable => ({
  id: `tbl-${code}`,
  code,
  label: `Meja ${code}`,
  area,
  capacity: 2,
  isActive: true,
});

describe('sortCafeTables & suggestNextTableDraft', () => {
  it('places newly added IN-7 or IN-07 right after IN-06 and before OUT-01', () => {
    const unsorted = [
      mk('OUT-02', 'outdoor'),
      mk('IN-06', 'indoor'),
      mk('IN-01', 'indoor'),
      mk('OUT-01', 'outdoor'),
      mk('IN-7', 'indoor'),
      mk('IN-10', 'indoor'),
      mk('OUT-05', 'outdoor'),
    ];

    const sortedCodes = sortCafeTables(unsorted).map((t) => t.code);
    expect(sortedCodes).toEqual([
      'IN-01',
      'IN-06',
      'IN-7',
      'IN-10',
      'OUT-01',
      'OUT-02',
      'OUT-05',
    ]);
  });

  it('suggests the next sequential code for Indoor and Outdoor areas', () => {
    const existing = [
      mk('IN-01', 'indoor'),
      mk('IN-02', 'indoor'),
      mk('IN-03', 'indoor'),
      mk('IN-04', 'indoor'),
      mk('IN-05', 'indoor'),
      mk('IN-06', 'indoor'),
      mk('OUT-01', 'outdoor'),
      mk('OUT-02', 'outdoor'),
      mk('OUT-03', 'outdoor'),
      mk('OUT-04', 'outdoor'),
    ];

    expect(suggestNextTableDraft(existing, 'indoor')).toEqual({
      code: 'IN-07',
      label: 'Meja Indoor 07',
    });
    expect(suggestNextTableDraft(existing, 'outdoor')).toEqual({
      code: 'OUT-05',
      label: 'Meja Outdoor 05',
    });
  });
});
