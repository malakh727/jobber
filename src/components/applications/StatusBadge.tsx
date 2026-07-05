import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { translateStatus } from '@/lib/translateStatus';
import type { ApplicationStatus } from '@/types/application';

const STATUS_TONE: Record<ApplicationStatus, 'amber' | 'green' | 'red' | 'gray'> = {
  'Under review': 'amber',
  Interview: 'green',
  Rejected: 'red',
  Withdrawn: 'gray',
};

const STATUS_DOT_COLOR: Record<ApplicationStatus, string> = {
  'Under review': 'bg-amber-500',
  Interview: 'bg-green-500',
  Rejected: 'bg-red-500',
  Withdrawn: 'bg-gray-400',
};

interface StatusBadgeProps {
  status: ApplicationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useTranslation();
  return (
    <Badge tone={STATUS_TONE[status]} className="gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT_COLOR[status]}`} />
      {translateStatus(t, status)}
    </Badge>
  );
}
