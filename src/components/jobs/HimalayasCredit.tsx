import { useTranslation } from 'react-i18next';

// Himalayas' API terms require a visible link naming it as the source of the
// jobs wherever they are shown.
export function HimalayasCredit() {
  const { t } = useTranslation();
  return (
    <p className="text-sm text-dark-textMuted light:text-gray-500">
      {t('jobs.listingsFrom')}{' '}
      <a
        href="https://himalayas.app"
        target="_blank"
        rel="noopener"
        className="font-medium text-dark-accent underline underline-offset-2 light:text-indigo-600"
      >
        Himalayas
      </a>
    </p>
  );
}
