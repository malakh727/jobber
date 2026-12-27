import type { EmploymentType, Job, JobFilters, Salary, WorkMode } from '@/types/job';
import { buildHimalayasSearchQuery, EMPLOYMENT_TYPE_API_VALUES } from './queryParams';

// Relative + same-origin: routed through the Vite proxy in dev/preview
// (vite.config.ts) and the Pages Function in production
// (functions/api/himalayas/[[path]].ts), since Himalayas' API has no CORS
// headers and rejects direct browser fetches.
const BASE_URL = '/api/himalayas';

interface HimalayasJobRaw {
  guid: string;
  title: string;
  companyName: string;
  companySlug: string;
  employmentType: string;
  minSalary: number | null;
  maxSalary: number | null;
  salaryPeriod: 'annual' | 'monthly' | 'weekly' | 'fortnightly' | 'hourly' | null;
  currency: string | null;
  seniority: string[];
  locationRestrictions: string[];
  categories: string[];
  parentCategories: string[];
  pubDate: number;
  applicationLink: string;
}

interface HimalayasResponse {
  offset: number;
  limit: number;
  totalCount: number;
  jobs: HimalayasJobRaw[];
}

export interface JobSearchResult {
  jobs: Job[];
  totalCount: number;
}

// Documented default/max page size for both Himalayas endpoints — used to
// estimate page count client-side since the search response doesn't echo it.
export const SEARCH_PAGE_SIZE = 20;

// The only seniority values the search endpoint's `seniority` filter accepts.
export const SENIORITY_OPTIONS = [
  'Entry-level',
  'Mid-level',
  'Senior',
  'Manager',
  'Director',
  'Executive',
] as const;

function cleanLabel(raw: string): string {
  return raw.replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();
}

// Himalayas' API has a data bug: roughly 1 in 8 listings send the literal
// placeholder string "name" instead of a real companyName. companySlug is
// unaffected, so title-case it as a fallback — see README "Known limitations".
function mapCompanyName(raw: HimalayasJobRaw): string {
  const name = raw.companyName.trim();
  if (name && name.toLowerCase() !== 'name') return name;
  return cleanLabel(raw.companySlug)
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function mapLocation(restrictions: string[]): string {
  if (restrictions.length === 0) return 'Worldwide';
  if (restrictions.length <= 2) return restrictions.join(', ');
  return `${restrictions[0]} +${restrictions.length - 1} more`;
}

// Inverse of EMPLOYMENT_TYPE_API_VALUES (queryParams.ts) — keep both in sync
// so a given employment_type filter always matches the bucket a job displays.
function mapEmploymentType(raw: string): EmploymentType {
  const normalized = raw.trim().toLowerCase();
  const bucket = (Object.keys(EMPLOYMENT_TYPE_API_VALUES) as EmploymentType[]).find((type) =>
    EMPLOYMENT_TYPE_API_VALUES[type].some((value) => value.toLowerCase() === normalized),
  );
  return bucket ?? 'Full-time';
}

// Himalayas is a remote-jobs board with no per-listing hybrid/on-site field,
// so every job is mapped as Remote — see README "Known limitations".
function mapWorkMode(): WorkMode {
  return 'Remote';
}

function mapSalary(raw: HimalayasJobRaw): Salary | null {
  if (raw.minSalary == null && raw.maxSalary == null) return null;

  const periodMultiplier: Record<NonNullable<HimalayasJobRaw['salaryPeriod']>, number> = {
    hourly: 2080,
    weekly: 52,
    fortnightly: 26,
    monthly: 12,
    annual: 1,
  };
  const multiplier = periodMultiplier[raw.salaryPeriod ?? 'annual'];
  return {
    min: raw.minSalary != null ? Math.round(raw.minSalary * multiplier) : null,
    max: raw.maxSalary != null ? Math.round(raw.maxSalary * multiplier) : null,
    currency: raw.currency,
  };
}

function mapCategoryAndTags(raw: HimalayasJobRaw): { category: string; tags: string[] } {
  const primary = raw.parentCategories[0] ?? raw.categories[0];
  const category = primary ? cleanLabel(primary) : 'General';

  const seen = new Set([category.toLowerCase()]);
  const tags: string[] = [];
  for (const value of raw.categories) {
    const cleaned = cleanLabel(value);
    const key = cleaned.toLowerCase();
    if (seen.has(key) || cleaned.length > 20) continue;
    seen.add(key);
    tags.push(cleaned);
  }
  tags.sort((a, b) => a.length - b.length);

  return { category, tags: tags.slice(0, 3) };
}

function mapJob(raw: HimalayasJobRaw): Job {
  const { category, tags } = mapCategoryAndTags(raw);
  return {
    id: raw.guid,
    title: raw.title.trim(),
    companyName: mapCompanyName(raw),
    location: mapLocation(raw.locationRestrictions),
    salary: mapSalary(raw),
    workMode: mapWorkMode(),
    employmentType: mapEmploymentType(raw.employmentType),
    category,
    seniority: raw.seniority[0] ?? 'Not specified',
    tags,
    postedAt: new Date(raw.pubDate * 1000).toISOString(),
    applyUrl: raw.applicationLink,
  };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Himalayas sits behind Cloudflare and its bot/rate-limit heuristics
// intermittently 403 individual requests (observed in practice). Retrying
// after backoff clears most of these; a 400 means the request itself is
// invalid (e.g. an unrecognized country) so it returns immediately instead
// of burning retries on something that will never succeed. A 429 means the
// allowance is used up, often for hours, so it isn't retried either.
export async function searchJobs(
  filters: JobFilters,
  page: number,
  retries = 3,
): Promise<JobSearchResult | null> {
  const query = buildHimalayasSearchQuery(filters, page);

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(`${BASE_URL}/search${query}`);
      if (response.ok) {
        const data: HimalayasResponse = await response.json();
        return { jobs: data.jobs.map(mapJob), totalCount: data.totalCount };
      }
      if (response.status === 400) return { jobs: [], totalCount: 0 };
      if (response.status === 429) return null;
    } catch {
      // network error — fall through to retry
    }
    if (attempt < retries) await wait(500 * 2 ** attempt);
  }
  return null;
}
