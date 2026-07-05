import type { ApplicationStatus } from '@/types/application';

// Weighted so a freshly submitted application is most likely still pending —
// matches the rough distribution shown in the design's My Applications table.
const WEIGHTED_STATUSES: { status: ApplicationStatus; weight: number }[] = [
  { status: 'Under review', weight: 55 },
  { status: 'Interview', weight: 25 },
  { status: 'Rejected', weight: 12 },
  { status: 'Withdrawn', weight: 8 },
];

export function randomStatus(): ApplicationStatus {
  const totalWeight = WEIGHTED_STATUSES.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const entry of WEIGHTED_STATUSES) {
    if (roll < entry.weight) return entry.status;
    roll -= entry.weight;
  }
  return 'Under review';
}
