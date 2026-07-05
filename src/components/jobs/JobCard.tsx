import { Bookmark, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatSalary } from '@/lib/formatSalary';
import type { Job } from '@/types/job';

interface JobCardProps {
  job: Job;
  isSaved?: boolean;
  onToggleSave?: (job: Job) => void;
  onApply?: (job: Job) => void;
}

export function JobCard({ job, isSaved = false, onToggleSave, onApply }: JobCardProps) {
  const { t } = useTranslation();
  const salaryLabel = formatSalary(job.salary);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-dark-border bg-dark-surface p-5 shadow-sm light:border-gray-200 light:bg-white">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-dark-textMuted light:text-gray-500">{job.companyName}</p>
        <button
          type="button"
          onClick={() => onToggleSave?.(job)}
          aria-label={t('common.bookmark')}
          aria-pressed={isSaved}
          className="text-dark-textMuted hover:text-indigo-400 light:text-gray-400 light:hover:text-indigo-600"
        >
          <Bookmark size={18} className={isSaved ? 'fill-indigo-500 text-indigo-500 light:fill-indigo-600 light:text-indigo-600' : ''} />
        </button>
      </div>

      <h3 className="text-base font-semibold text-dark-text light:text-gray-900">{job.title}</h3>

      <div className="flex items-center gap-1.5 text-sm text-dark-textMuted light:text-gray-500">
        <MapPin size={14} />
        {job.location}
      </div>

      {salaryLabel && <p className="text-sm font-semibold text-dark-text light:text-gray-900">{salaryLabel}</p>}

      <div className="flex flex-wrap gap-2">
        <Badge>{job.workMode}</Badge>
        <Badge>{job.employmentType}</Badge>
        {job.tags[0] && <Badge>{job.tags[0]}</Badge>}
      </div>

      <Button onClick={() => onApply?.(job)} className="mt-1">
        {t('jobs.apply')}
      </Button>
    </div>
  );
}
