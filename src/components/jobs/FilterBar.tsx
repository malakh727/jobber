import { useTranslation } from 'react-i18next';
import { Dropdown } from '@/components/ui/Dropdown';
import type { EmploymentType } from '@/types/job';

interface FilterBarProps {
  employmentType: EmploymentType | null;
  seniority: string | null;
  employmentTypeOptions: EmploymentType[];
  seniorityOptions: string[];
  onEmploymentTypeChange: (value: EmploymentType | null) => void;
  onSeniorityChange: (value: string | null) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  resultCount: number;
}

export function FilterBar({
  employmentType,
  seniority,
  employmentTypeOptions,
  seniorityOptions,
  onEmploymentTypeChange,
  onSeniorityChange,
  onClearFilters,
  hasActiveFilters,
  resultCount,
}: FilterBarProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Dropdown
          placeholder={t('jobs.allLevels')}
          value={seniority}
          onChange={onSeniorityChange}
          options={seniorityOptions.map((s) => ({ value: s, label: s }))}
        />
        <Dropdown
          placeholder={t('jobs.allTypes')}
          value={employmentType}
          onChange={(value) => onEmploymentTypeChange(value as EmploymentType | null)}
          options={employmentTypeOptions.map((type) => ({ value: type, label: type }))}
        />
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-sm font-medium text-indigo-400 hover:underline light:text-indigo-600"
          >
            {t('jobs.clearFilters')}
          </button>
        )}
      </div>
      <p className="text-sm text-dark-textMuted light:text-gray-500">
        {t('jobs.jobsFound', { count: resultCount })}
      </p>
    </div>
  );
}
