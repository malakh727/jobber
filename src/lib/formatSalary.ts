import type { Salary } from '@/types/job';

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function formatAmount(amount: number): string {
  return amount >= 1000 ? `${Math.round(amount / 1000)}k` : String(amount);
}

export function formatSalary(salary: Salary | null): string | null {
  if (!salary || (salary.min == null && salary.max == null)) return null;

  const symbol = (salary.currency && CURRENCY_SYMBOLS[salary.currency]) || `${salary.currency ?? ''} `;

  if (salary.min != null && salary.max != null) {
    return `${symbol}${formatAmount(salary.min)} – ${symbol}${formatAmount(salary.max)}`;
  }
  const only = salary.min ?? salary.max;
  return only != null ? `${symbol}${formatAmount(only)}` : null;
}
