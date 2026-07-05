import { useBookmarksStore } from '@/store/bookmarksStore';
import type { Job } from '@/types/job';

export function useBookmark(job: Job) {
  const isSaved = useBookmarksStore((state) => Boolean(state.bookmarkedJobs[job.id]));
  const toggleBookmark = useBookmarksStore((state) => state.toggleBookmark);

  return { isSaved, toggle: () => toggleBookmark(job) };
}
