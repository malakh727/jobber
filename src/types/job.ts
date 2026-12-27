export interface Salary {
  min: number | null;
  max: number | null;
  currency: string | null;
}

export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract';

export interface Job {
  id: string;
  title: string;
  companyName: string;
  location: string;
  salary: Salary | null;
  workMode: WorkMode;
  employmentType: EmploymentType;
  category: string;
  seniority: string;
  tags: string[];
  postedAt: string;
  // Where to really apply. Only live Himalayas jobs have one; sample jobs don't.
  applyUrl?: string;
}

export type SortOrder =
  | 'most-relevant'
  | 'newest'
  | 'salary-high-low'
  | 'salary-low-high'
  | 'company-az';

export interface JobFilters {
  keyword: string;
  location: string;
  employmentType: EmploymentType | null;
  seniority: string | null;
  sort: SortOrder;
}
