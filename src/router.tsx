import { createBrowserRouter } from 'react-router-dom';
import { App } from '@/App';
import { BrowseJobsPage } from '@/pages/BrowseJobsPage';
import { MyApplicationsPage } from '@/pages/MyApplicationsPage';
import { SavedJobsPage } from '@/pages/SavedJobsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <BrowseJobsPage /> },
      { path: 'applications', element: <MyApplicationsPage /> },
      { path: 'saved', element: <SavedJobsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
