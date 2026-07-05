import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Application } from '@/types/application';

interface ApplicationsState {
  applications: Application[];
  addApplication: (application: Application) => void;
}

export const useApplicationsStore = create<ApplicationsState>()(
  persist(
    (set) => ({
      applications: [],
      addApplication: (application) =>
        set((state) => ({ applications: [application, ...state.applications] })),
    }),
    {
      name: 'jobbr-applications',
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
