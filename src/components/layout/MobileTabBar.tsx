import { NavLink } from 'react-router-dom';
import { Briefcase, Bookmark, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TAB_CLASS = ({ isActive }: { isActive: boolean }) =>
  `flex flex-col items-center gap-1 py-2 text-xs font-medium ${
    isActive ? 'text-dark-accent light:text-indigo-600' : 'text-dark-textMuted light:text-gray-500'
  }`;

export function MobileTabBar() {
  const { t } = useTranslation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-dark-border bg-dark-bg light:border-gray-200 light:bg-white md:hidden">
      <NavLink to="/" end className={TAB_CLASS}>
        <Briefcase size={20} />
        {t('mobile.browse')}
      </NavLink>
      <NavLink to="/saved" className={TAB_CLASS}>
        <Bookmark size={20} />
        {t('mobile.saved')}
      </NavLink>
      <NavLink to="/applications" className={TAB_CLASS}>
        <User size={20} />
        {t('mobile.profile')}
      </NavLink>
    </nav>
  );
}
