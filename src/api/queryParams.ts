import type { EmploymentType, JobFilters, SortOrder } from '@/types/job';

const SORT_MAP: Record<SortOrder, string> = {
  'most-relevant': 'relevant',
  newest: 'recent',
  'salary-high-low': 'salaryDesc',
  'salary-low-high': 'salaryAsc',
  'company-az': 'nameAToZ',
};

// Himalayas' employment_type filter takes its own literal values with no
// "contract" bucket — comma-separate the raw values that collapse into each
// of our three EmploymentType buckets (see mapEmploymentType in himalayas.ts,
// which must stay the inverse of this so filtering and display agree).
export const EMPLOYMENT_TYPE_API_VALUES: Record<EmploymentType, string[]> = {
  'Full-time': ['Full Time', 'Temporary', 'Volunteer', 'Other'],
  'Part-time': ['Part Time'],
  Contract: ['Contractor', 'Intern'],
};

export function buildHimalayasSearchQuery(filters: JobFilters, page: number): string {
  const params = new URLSearchParams();

  if (filters.keyword.trim()) params.set('q', filters.keyword.trim());
  if (filters.location.trim()) params.set('country', filters.location.trim());
  if (filters.seniority) params.set('seniority', filters.seniority);
  if (filters.employmentType) {
    params.set('employment_type', EMPLOYMENT_TYPE_API_VALUES[filters.employmentType].join(','));
  }
  params.set('sort', SORT_MAP[filters.sort]);
  params.set('page', String(page));

  return `?${params.toString()}`;
}
