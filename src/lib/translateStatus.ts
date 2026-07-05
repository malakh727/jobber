import type { TFunction } from 'i18next';
import type { ApplicationStatus } from '@/types/application';

const STATUS_KEY: Record<ApplicationStatus, string> = {
  'Under review': 'underReview',
  Interview: 'interview',
  Rejected: 'rejected',
  Withdrawn: 'withdrawn',
};

export function translateStatus(t: TFunction, status: ApplicationStatus): string {
  return t(`applications.status.${STATUS_KEY[status]}`);
}
