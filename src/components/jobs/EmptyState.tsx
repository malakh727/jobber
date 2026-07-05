import type { LucideIcon } from 'lucide-react';
import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
}

export function EmptyState({ icon: Icon = SearchX, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-dark-surface text-dark-textMuted light:bg-gray-100 light:text-gray-400">
        <Icon size={22} />
      </div>
      <h3 className="text-base font-semibold text-dark-text light:text-gray-900">{title}</h3>
      <p className="max-w-sm text-sm text-dark-textMuted light:text-gray-500">{description}</p>
    </div>
  );
}
