import { useTranslation } from 'react-i18next';
import type { SortOrder } from '@/types/job';

const SORT_OPTIONS: SortOrder[] = [
  'most-relevant',
  'newest',
  'salary-high-low',
  'salary-low-high',
  'company-az',
];

interface SortPillsProps {
  value: SortOrder;
  onChange: (value: SortOrder) => void;
}

export function SortPills({ value, onChange }: SortPillsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-dark-textMuted light:text-gray-500">{t('jobs.sortBy')}</span>
      {SORT_OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
            value === option
              ? 'bg-indigo-600 text-white'
              : 'bg-dark-surface text-dark-textSecondary hover:bg-dark-border light:bg-gray-100 light:text-gray-700 light:hover:bg-gray-200'
          }`}
        >
          {t(`jobs.sort.${option}`)}
        </button>
      ))}
    </div>
  );
}
