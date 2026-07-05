export type DateRangeValue = 'all' | 'last7' | 'last30' | 'last90';

export const DATE_RANGE_OPTIONS: Exclude<DateRangeValue, 'all'>[] = ['last7', 'last30', 'last90'];

const RANGE_DAYS: Record<Exclude<DateRangeValue, 'all'>, number> = {
  last7: 7,
  last30: 30,
  last90: 90,
};

export function isWithinDateRange(isoDate: string, range: DateRangeValue): boolean {
  if (range === 'all') return true;
  const days = RANGE_DAYS[range];
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return new Date(isoDate).getTime() >= cutoff;
}
