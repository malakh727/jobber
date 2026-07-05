import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TextField } from '@/components/ui/TextField';
import { Dropdown } from '@/components/ui/Dropdown';
import type { ApplicationStatus } from '@/types/application';
import type { StatusFilterValue } from './StatusFilterPills';
import type { DateRangeValue } from '@/lib/dateRange';
import { DATE_RANGE_OPTIONS } from '@/lib/dateRange';
import { translateStatus } from '@/lib/translateStatus';

const STATUSES: ApplicationStatus[] = ['Under review', 'Interview', 'Rejected', 'Withdrawn'];

interface ApplicationsFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilterValue;
  onStatusChange: (value: StatusFilterValue) => void;
  dateRange: DateRangeValue;
  onDateRangeChange: (value: DateRangeValue) => void;
}

export function ApplicationsFilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  dateRange,
  onDateRangeChange,
}: ApplicationsFilterBarProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="flex-1">
        <TextField
          icon={<Search size={18} />}
          placeholder={t('applications.searchPlaceholder')}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label={t('applications.searchPlaceholder')}
        />
      </div>
      <Dropdown
        placeholder={t('applications.allStatuses')}
        value={status === 'all' ? null : status}
        onChange={(value) => onStatusChange((value as ApplicationStatus | null) ?? 'all')}
        options={STATUSES.map((s) => ({ value: s, label: translateStatus(t, s) }))}
      />
      <Dropdown
        placeholder={t('applications.allTime')}
        value={dateRange === 'all' ? null : dateRange}
        onChange={(value) => onDateRangeChange((value as DateRangeValue | null) ?? 'all')}
        options={DATE_RANGE_OPTIONS.map((option) => ({
          value: option,
          label: t(`applications.dateRange.${option}`),
        }))}
      />
    </div>
  );
}
