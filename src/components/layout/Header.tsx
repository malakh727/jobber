import { NavLink } from 'react-router-dom';
import { Bookmark, Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useBookmarksStore } from '@/store/bookmarksStore';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

const NAV_LINK_CLASS = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium transition-colors ${
    isActive
      ? 'text-indigo-400 underline decoration-2 underline-offset-8 light:text-indigo-600'
      : 'text-dark-textSecondary hover:text-dark-text light:text-gray-600 light:hover:text-gray-900'
  }`;

export function Header() {
  const { t, i18n } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const savedCount = useBookmarksStore((state) => Object.keys(state.bookmarkedJobs).length);

  function setLanguage(lng: 'en' | 'ar') {
    void i18n.changeLanguage(lng);
  }

  return (
    <header className="bg-dark-bg text-dark-text light:bg-white light:text-gray-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white">
            J
          </span>
          <span className="text-lg font-bold">Jobbr</span>
        </NavLink>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={NAV_LINK_CLASS}>
            {t('nav.browseJobs')}
          </NavLink>
          <NavLink to="/applications" className={NAV_LINK_CLASS}>
            {t('nav.myApplications')}
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          <div className="hidden items-center gap-4 md:flex">
            <div className="flex overflow-hidden rounded-lg border border-dark-border light:border-gray-200">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-semibold ${
                  i18n.resolvedLanguage === 'en'
                    ? 'bg-indigo-600 text-white'
                    : 'text-dark-textSecondary light:text-gray-600'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ar')}
                className={`px-2.5 py-1 text-xs font-semibold ${
                  i18n.resolvedLanguage === 'ar'
                    ? 'bg-indigo-600 text-white'
                    : 'text-dark-textSecondary light:text-gray-600'
                }`}
              >
                AR
              </button>
            </div>

            <NavLink
              to="/saved"
              className="flex items-center gap-1.5 text-sm text-dark-textSecondary light:text-gray-700"
            >
              <Bookmark size={16} />
              {t('nav.saved')}
              <span className="rounded-full bg-dark-border px-1.5 py-0.5 text-xs font-semibold text-dark-accent light:bg-indigo-100 light:text-indigo-700">
                {savedCount}
              </span>
            </NavLink>

            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-dark-border text-xs font-semibold text-dark-textSecondary light:bg-gray-200 light:text-gray-700">
              AJ
            </span>
          </div>

          <button
            type="button"
            className="p-1 text-dark-text light:text-gray-900 md:hidden"
            aria-label={t('common.menu')}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="flex items-center justify-between border-t border-dark-border px-4 py-3 light:border-gray-200 md:hidden">
          <div className="flex overflow-hidden rounded-lg border border-dark-border light:border-gray-200">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 text-xs font-semibold ${
                i18n.resolvedLanguage === 'en'
                  ? 'bg-indigo-600 text-white'
                  : 'text-dark-textSecondary light:text-gray-600'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ar')}
              className={`px-2.5 py-1 text-xs font-semibold ${
                i18n.resolvedLanguage === 'ar'
                  ? 'bg-indigo-600 text-white'
                  : 'text-dark-textSecondary light:text-gray-600'
              }`}
            >
              AR
            </button>
          </div>
          <NavLink
            to="/saved"
            className="flex items-center gap-1.5 text-sm text-dark-textSecondary light:text-gray-700"
          >
            <Bookmark size={16} />
            {t('nav.saved')}
            <span className="rounded-full bg-dark-surface px-1.5 py-0.5 text-xs font-semibold text-dark-accent light:bg-indigo-100 light:text-indigo-700">
              {savedCount}
            </span>
          </NavLink>
        </div>
      )}
    </header>
  );
}
