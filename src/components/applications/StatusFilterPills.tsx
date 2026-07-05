import { useTranslation } from 'react-i18next';
import { translateStatus } from '@/lib/translateStatus';
import type { ApplicationStatus } from '@/types/application';

const STATUSES: ApplicationStatus[] = ['Under review', 'Interview', 'Rejected', 'Withdrawn'];

const STATUS_DOT_COLOR: Record<ApplicationStatus, string> = {
  'Under review': 'bg-amber-500',
  Interview: 'bg-green-500',
  Rejected: 'bg-red-500',
  Withdrawn: 'bg-gray-400',
};

export type StatusFilterValue = 'all' | ApplicationStatus;

interface StatusFilterPillsProps {
  value: StatusFilterValue;
  counts: Record<StatusFilterValue, number>;
  onChange: (value: StatusFilterValue) => void;
}

export function StatusFilterPills({ value, counts, onChange }: StatusFilterPillsProps) {
  const { t } = useTranslation();

  function renderPill(filterValue: StatusFilterValue, label: string, dotColor?: string) {
    const isActive = value === filterValue;
    return (
      <button
        key={filterValue}
        type="button"
        onClick={() => onChange(filterValue)}
        className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
          isActive
            ? 'border-indigo-500 text-indigo-400 light:border-indigo-600 light:text-indigo-600'
            : 'border-dark-border text-dark-textSecondary hover:bg-dark-surface light:border-gray-200 light:text-gray-600 light:hover:bg-gray-50'
        }`}
      >
        {dotColor && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
        {label}
        <span
          className={`rounded-full px-1.5 text-xs ${
            isActive
              ? 'bg-indigo-500/20 text-indigo-300 light:bg-indigo-100 light:text-indigo-700'
              : 'bg-dark-border text-dark-textMuted light:bg-gray-100 light:text-gray-500'
          }`}
        >
          {counts[filterValue] ?? 0}
        </span>
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {renderPill('all', t('applications.all'))}
      {STATUSES.map((status) => renderPill(status, translateStatus(t, status), STATUS_DOT_COLOR[status]))}
    </div>
  );
}
