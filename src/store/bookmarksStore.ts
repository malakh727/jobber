import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Job } from '@/types/job';

interface BookmarksState {
  bookmarkedJobs: Record<string, Job>;
  toggleBookmark: (job: Job) => void;
  isBookmarked: (jobId: string) => boolean;
}

export const useBookmarksStore = create<BookmarksState>()(
  persist(
    (set, get) => ({
      bookmarkedJobs: {},
      toggleBookmark: (job) =>
        set((state) => {
          const next = { ...state.bookmarkedJobs };
          if (next[job.id]) {
            delete next[job.id];
          } else {
            next[job.id] = job;
          }
          return { bookmarkedJobs: next };
        }),
      isBookmarked: (jobId) => Boolean(get().bookmarkedJobs[jobId]),
    }),
    {
      name: 'jobbr-bookmarks',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
