import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { ApplicationsFilterBar } from '@/components/applications/ApplicationsFilterBar';
import { StatusFilterPills } from '@/components/applications/StatusFilterPills';
import type { StatusFilterValue } from '@/components/applications/StatusFilterPills';
import { ApplicationsTable } from '@/components/applications/ApplicationsTable';
import { EmptyState } from '@/components/jobs/EmptyState';
import { useApplicationsStore } from '@/store/applicationsStore';
import { isWithinDateRange } from '@/lib/dateRange';
import type { DateRangeValue } from '@/lib/dateRange';

export function MyApplicationsPage() {
  const { t } = useTranslation();
  const applications = useApplicationsStore((state) => state.applications);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilterValue>('all');
  const [dateRange, setDateRange] = useState<DateRangeValue>('all');

  const searchAndDateFiltered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return applications.filter((application) => {
      if (
        keyword &&
        !`${application.jobTitle} ${application.companyName}`.toLowerCase().includes(keyword)
      ) {
        return false;
      }
      return isWithinDateRange(application.submittedAt, dateRange);
    });
  }, [applications, search, dateRange]);

  const counts = useMemo(() => {
    const result: Record<StatusFilterValue, number> = {
      all: searchAndDateFiltered.length,
      'Under review': 0,
      Interview: 0,
      Rejected: 0,
      Withdrawn: 0,
    };
    for (const application of searchAndDateFiltered) result[application.status]++;
    return result;
  }, [searchAndDateFiltered]);

  const visibleApplications = useMemo(
    () =>
      status === 'all'
        ? searchAndDateFiltered
        : searchAndDateFiltered.filter((application) => application.status === status),
    [searchAndDateFiltered, status],
  );

  return (
    <PageContainer className="flex flex-col gap-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-dark-text light:text-gray-900">{t('applications.title')}</h1>
          <p className="text-sm text-dark-textMuted light:text-gray-500">{t('applications.subtitle')}</p>
        </div>
        <p className="text-sm text-dark-textMuted light:text-gray-500">
          {t('applications.count', { count: applications.length })}
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title={t('applications.emptyTitle')}
          description={t('applications.emptyDescription')}
        />
      ) : (
        <>
          <ApplicationsFilterBar
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
          />

          <StatusFilterPills value={status} counts={counts} onChange={setStatus} />

          {visibleApplications.length === 0 ? (
            <EmptyState
              title={t('applications.noResultsTitle')}
              description={t('applications.noResultsDescription')}
            />
          ) : (
            <ApplicationsTable applications={visibleApplications} />
          )}
        </>
      )}
    </PageContainer>
  );
}
