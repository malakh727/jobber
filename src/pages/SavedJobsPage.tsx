import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bookmark } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { SavedJobsGrid } from '@/components/saved/SavedJobsGrid';
import { EmptyState } from '@/components/jobs/EmptyState';
import { HimalayasCredit } from '@/components/jobs/HimalayasCredit';
import { ApplyModal } from '@/components/apply/ApplyModal';
import { useBookmarksStore } from '@/store/bookmarksStore';
import type { Job } from '@/types/job';

export function SavedJobsPage() {
  const { t } = useTranslation();
  const bookmarkedJobs = useBookmarksStore((state) => state.bookmarkedJobs);
  const toggleBookmark = useBookmarksStore((state) => state.toggleBookmark);
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);

  const jobs = Object.values(bookmarkedJobs);

  return (
    <PageContainer className="flex flex-col gap-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-dark-text light:text-gray-900">{t('saved.title')}</h1>
        <p className="text-sm text-dark-textMuted light:text-gray-500">{t('saved.subtitle')}</p>
      </div>

      {jobs.some((job) => job.applyUrl) && <HimalayasCredit />}

      {jobs.length === 0 ? (
        <EmptyState icon={Bookmark} title={t('saved.emptyTitle')} description={t('saved.emptyDescription')} />
      ) : (
        <SavedJobsGrid jobs={jobs} onUnsave={toggleBookmark} onApply={setApplyingJob} />
      )}

      <ApplyModal job={applyingJob} onClose={() => setApplyingJob(null)} />
    </PageContainer>
  );
}
