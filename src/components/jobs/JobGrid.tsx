import { useTranslation } from 'react-i18next';
import { JobCard } from './JobCard';
import { JobCardSkeleton } from './JobCardSkeleton';
import { EmptyState } from './EmptyState';
import type { Job } from '@/types/job';

interface JobGridProps {
  jobs: Job[];
  isLoading: boolean;
  isSaved?: (job: Job) => boolean;
  onToggleSave?: (job: Job) => void;
  onApply?: (job: Job) => void;
}

export function JobGrid({ jobs, isLoading, isSaved, onToggleSave, onApply }: JobGridProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }, (_, i) => (
          <JobCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (jobs.length === 0) {
    return <EmptyState title={t('jobs.emptyTitle')} description={t('jobs.emptyDescription')} />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          isSaved={isSaved?.(job)}
          onToggleSave={onToggleSave}
          onApply={onApply}
        />
      ))}
    </div>
  );
}
