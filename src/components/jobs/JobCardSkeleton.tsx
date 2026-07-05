import { Skeleton } from '@/components/ui/Skeleton';

export function JobCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-dark-border bg-dark-surface p-5 shadow-sm light:border-gray-200 light:bg-white">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-16" />
      </div>
      <Skeleton className="h-10 w-full" />
    </div>
  );
}
