import { JobCard } from '@/components/jobs/JobCard';
import type { Job } from '@/types/job';

interface SavedJobsGridProps {
  jobs: Job[];
  onUnsave: (job: Job) => void;
  onApply: (job: Job) => void;
}

export function SavedJobsGrid({ jobs, onUnsave, onApply }: SavedJobsGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} isSaved onToggleSave={onUnsave} onApply={onApply} />
      ))}
    </div>
  );
}
