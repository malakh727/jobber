import { Outlet } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { MobileTabBar } from '@/components/layout/MobileTabBar';

export function App() {
  return (
    <div className="min-h-screen bg-dark-bg light:bg-gray-50">
      <Header />
      <main>
        <Outlet />
      </main>
      <MobileTabBar />
    </div>
  );
}
