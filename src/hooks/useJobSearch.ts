import { useEffect, useMemo, useState } from 'react';
import { searchJobs, SEARCH_PAGE_SIZE, SENIORITY_OPTIONS } from '@/api/himalayas';
import { SAMPLE_JOBS } from '@/api/sampleJobs';
import { useDebounce } from './useDebounce';
import type { EmploymentType, Job, JobFilters, SortOrder } from '@/types/job';

const FALLBACK_PAGE_SIZE = 9;

const DEFAULT_FILTERS: JobFilters = {
  keyword: '',
  location: '',
  employmentType: null,
  seniority: null,
  sort: 'most-relevant',
};

function compareBySort(a: Job, b: Job, sort: SortOrder): number {
  switch (sort) {
    case 'newest':
      return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
    case 'salary-high-low':
      return (b.salary?.max ?? -Infinity) - (a.salary?.max ?? -Infinity);
    case 'salary-low-high':
      return (a.salary?.min ?? Infinity) - (b.salary?.min ?? Infinity);
    case 'company-az':
      return a.companyName.localeCompare(b.companyName);
    case 'most-relevant':
    default:
      return 0;
  }
}

// Used only when the live search fails entirely (see below) — replicates
// filtering/sorting locally against the small bundled sample set so the
// fallback experience still responds to the same controls.
function filterSampleJobs(filters: JobFilters): Job[] {
  const keyword = filters.keyword.trim().toLowerCase();
  const location = filters.location.trim().toLowerCase();

  const filtered = SAMPLE_JOBS.filter((job) => {
    if (
      keyword &&
      !`${job.title} ${job.companyName} ${job.tags.join(' ')}`.toLowerCase().includes(keyword)
    ) {
      return false;
    }
    if (location && !job.location.toLowerCase().includes(location)) return false;
    if (filters.employmentType && job.employmentType !== filters.employmentType) return false;
    if (filters.seniority && job.seniority !== filters.seniority) return false;
    return true;
  });

  return [...filtered].sort((a, b) => compareBySort(a, b, filters.sort));
}

export function useJobSearch() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingFallback, setIsUsingFallback] = useState(false);
  const [filters, setFilters] = useState<JobFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const debouncedKeyword = useDebounce(filters.keyword, 300);
  const debouncedLocation = useDebounce(filters.location, 300);
  const effectiveFilters = useMemo(
    (): JobFilters => ({
      keyword: debouncedKeyword,
      location: debouncedLocation,
      employmentType: filters.employmentType,
      seniority: filters.seniority,
      sort: filters.sort,
    }),
    [debouncedKeyword, debouncedLocation, filters.employmentType, filters.seniority, filters.sort],
  );

  useEffect(() => {
    setPage(1);
  }, [debouncedKeyword, debouncedLocation, filters.employmentType, filters.seniority, filters.sort]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);

    searchJobs(effectiveFilters, page)
      .then((result) => {
        if (cancelled) return;
        if (result) {
          setJobs(result.jobs);
          setTotalCount(result.totalCount);
          setIsUsingFallback(false);
        } else {
          // Live search failed after retries (e.g. Cloudflare challenge) —
          // fall back to the bundled sample set, filtered/sorted the same way.
          const fallbackJobs = filterSampleJobs(effectiveFilters);
          const start = (page - 1) * FALLBACK_PAGE_SIZE;
          setJobs(fallbackJobs.slice(start, start + FALLBACK_PAGE_SIZE));
          setTotalCount(fallbackJobs.length);
          setIsUsingFallback(true);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveFilters, page]);

  const pageSize = isUsingFallback ? FALLBACK_PAGE_SIZE : SEARCH_PAGE_SIZE;
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));

  function updateFilters(partial: Partial<JobFilters>) {
    setFilters((prev) => ({ ...prev, ...partial }));
  }

  function clearFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return {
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
    seniorityOptions: [...SENIORITY_OPTIONS] as string[],
    employmentTypeOptions: ['Full-time', 'Part-time', 'Contract'] as EmploymentType[],
  };
}
