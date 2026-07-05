import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <h1 className="text-2xl font-bold text-dark-text light:text-gray-900">{t('notFound.title')}</h1>
      <p className="text-dark-textMuted light:text-gray-500">{t('notFound.description')}</p>
      <Link to="/" className="text-sm font-medium text-indigo-400 hover:underline light:text-indigo-600">
        {t('notFound.backHome')}
      </Link>
    </div>
  );
}
