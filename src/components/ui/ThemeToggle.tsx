import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '@/store/themeStore';

export function ThemeToggle() {
  const { t } = useTranslation();
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? t('common.switchToDarkMode') : t('common.switchToLightMode')}
      className="rounded-lg bg-dark-border p-1.5 text-dark-textSecondary hover:bg-dark-border/70 light:bg-gray-100 light:text-gray-500 light:hover:bg-gray-200"
    >
      {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
