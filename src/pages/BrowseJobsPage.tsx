import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TriangleAlert } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { JobSearchBar } from '@/components/jobs/JobSearchBar';
import { FilterBar } from '@/components/jobs/FilterBar';
import { SortPills } from '@/components/jobs/SortPills';
import { JobGrid } from '@/components/jobs/JobGrid';
import { HimalayasCredit } from '@/components/jobs/HimalayasCredit';
import { Pagination } from '@/components/jobs/Pagination';
import { ApplyModal } from '@/components/apply/ApplyModal';
import { useJobSearch } from '@/hooks/useJobSearch';
import { useBookmarksStore } from '@/store/bookmarksStore';
import type { Job } from '@/types/job';

export function BrowseJobsPage() {
  const { t } = useTranslation();
  const bookmarkedJobs = useBookmarksStore((state) => state.bookmarkedJobs);
  const toggleBookmark = useBookmarksStore((state) => state.toggleBookmark);
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const {
    jobs,
    totalCount,
    isLoading,
    isUsingFallback,
    filters,
    updateFilters,
    clearFilters,
    page,
    setPage,
    pageCount,
    pageSize,
    employmentTypeOptions,
    seniorityOptions,
  } = useJobSearch();

  const hasActiveFilters =
    Boolean(filters.keyword) ||
    Boolean(filters.location) ||
    Boolean(filters.employmentType) ||
    Boolean(filters.seniority) ||
    filters.sort !== 'most-relevant';

  const rangeFrom = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeTo = totalCount === 0 ? 0 : rangeFrom + jobs.length - 1;

  return (
    <div>
      <section className="bg-dark-bg light:bg-gradient-to-br light:from-indigo-50 light:via-violet-50 light:to-gray-50">
        <PageContainer className="py-10">
          <h1 className="text-3xl font-bold text-dark-text light:text-gray-900">{t('jobs.heroTitle')}</h1>
          <p className="mt-2 text-dark-textSecondary light:text-gray-600">{t('jobs.heroSubtitle')}</p>
          <div className="mt-6">
            <JobSearchBar
              keyword={filters.keyword}
              location={filters.location}
              onKeywordChange={(keyword) => updateFilters({ keyword })}
              onLocationChange={(location) => updateFilters({ location })}
            />
          </div>
        </PageContainer>
      </section>

      <PageContainer className="flex flex-col gap-4 py-6">
        {isUsingFallback && (
          <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <TriangleAlert size={16} className="shrink-0" />
            {t('jobs.fallbackNotice')}
          </div>
        )}

        <FilterBar
          employmentType={filters.employmentType}
          seniority={filters.seniority}
          employmentTypeOptions={employmentTypeOptions}
          seniorityOptions={seniorityOptions}
          onEmploymentTypeChange={(employmentType) => updateFilters({ employmentType })}
          onSeniorityChange={(seniority) => updateFilters({ seniority })}
          onClearFilters={clearFilters}
          hasActiveFilters={hasActiveFilters}
          resultCount={totalCount}
        />

        <SortPills value={filters.sort} onChange={(sort) => updateFilters({ sort })} />

        {!isUsingFallback && <HimalayasCredit />}

        <JobGrid
          jobs={jobs}
          isLoading={isLoading}
          isSaved={(job) => Boolean(bookmarkedJobs[job.id])}
          onToggleSave={toggleBookmark}
          onApply={setApplyingJob}
        />

        {!isLoading && totalCount > 0 && (
          <div className="flex flex-col items-center gap-3 pt-2">
            <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
            <p className="text-sm text-dark-textMuted light:text-gray-500">
              {t('jobs.showingRange', { from: rangeFrom, to: rangeTo, total: totalCount })}
            </p>
          </div>
        )}
      </PageContainer>

      <ApplyModal job={applyingJob} onClose={() => setApplyingJob(null)} />
    </div>
  );
}
