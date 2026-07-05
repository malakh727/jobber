import type { ReactNode } from 'react';

type Tone = 'gray' | 'indigo' | 'amber' | 'green' | 'red';

interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

const TONE_CLASSES: Record<Tone, string> = {
  gray: 'bg-dark-border text-dark-textSecondary light:bg-gray-100 light:text-gray-700',
  indigo: 'bg-indigo-50 text-indigo-700',
  amber: 'bg-amber-100 text-amber-800',
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
};

export function Badge({ children, tone = 'gray', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
