export type ApplicationStatus = 'Under review' | 'Interview' | 'Rejected' | 'Withdrawn';

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  location: string;
  fullName: string;
  email: string;
  phone?: string;
  cvFileName: string;
  coverNote?: string;
  status: ApplicationStatus;
  submittedAt: string;
}
