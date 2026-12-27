import type { RaceEntry } from './api';

type Column = {
  field: keyof RaceEntry;
  label: string;
  group?: string;
  digits?: number;
  unit?: string;
};

function results(area: 'national' | 'local', group: string): Column[] {
  return [
    { field: `${area}_win_rate`, group, label: '勝率', digits: 2 },
    { field: `${area}_top_2_percent`, group, label: '2連率', digits: 2, unit: '%' },
    { field: `${area}_top_3_percent`, group, label: '3連率', digits: 2, unit: '%' },
  ];
}

function equipment(kind: 'motor' | 'boat', group: string): Column[] {
  return [
    { field: `${kind}_number`, group, label: '番号' },
    { field: `${kind}_top_2_percent`, group, label: '2連率', digits: 2, unit: '%' },
    { field: `${kind}_top_3_percent`, group, label: '3連率', digits: 2, unit: '%' },
  ];
}

export const entryColumns = {
  選手: [
    { field: 'age', label: '年齢', unit: '歳' },
    { field: 'weight_kg', label: '体重', digits: 1, unit: 'kg' },
    { field: 'flying_count', label: 'F数' },
    { field: 'late_count', label: 'L数' },
    { field: 'average_st', label: '平均ST', digits: 2 },
  ],
  成績: [...results('national', '全国'), ...results('local', '当地')],
  機力: [...equipment('motor', 'モーター'), ...equipment('boat', 'ボート')],
  直前: [
    { field: 'exhibition_weight_kg', label: '展示体重', digits: 1, unit: 'kg' },
    { field: 'weight_adjustment_kg', label: '調整重量', digits: 1, unit: 'kg' },
    { field: 'tilt_deg', label: 'チルト', digits: 1, unit: '°' },
    { field: 'parts_changed_count', label: '部品交換', unit: '個' },
    { field: 'exhibition_time_sec', label: '展示タイム', digits: 2 },
  ],
} satisfies Record<string, Column[]>;

export function formatEntryCell(entry: RaceEntry | null, column: Column) {
  const value = entry?.[column.field];
  if (typeof value !== 'number') return '—';
  return value.toFixed(column.digits ?? 0) + (column.unit ?? '');
}

export function columnsFor(view: '概要' | keyof typeof entryColumns): Column[] | null {
  return view === '概要' ? null : entryColumns[view];
}
