import { Check } from 'lucide-react';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import type { Application } from '@/types/application';

interface ApplicationSuccessModalProps {
  application: Application;
  onViewApplications: () => void;
  onBrowseMore: () => void;
}

export function ApplicationSuccessModal({
  application,
  onViewApplications,
  onBrowseMore,
}: ApplicationSuccessModalProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
        <Check size={28} />
      </div>

      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-dark-text light:text-gray-900">{t('apply.successTitle')}</h2>
        <p className="text-sm text-dark-textMuted light:text-gray-500">
          {t('apply.successDescription', {
            jobTitle: application.jobTitle,
            companyName: application.companyName,
          })}
        </p>
      </div>

      <div className="w-full rounded-lg bg-dark-border/40 p-4 text-start light:bg-gray-50">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-dark-textMuted light:text-gray-400">
            {t('apply.applicationDetails')}
          </span>
          <span className="text-xs text-dark-textMuted light:text-gray-400">
            {format(new Date(application.submittedAt), 'MMMM d, yyyy')}
          </span>
        </div>
        <dl className="flex flex-col gap-1.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-dark-textMuted light:text-gray-500">{t('apply.fullName')}</dt>
            <dd className="truncate font-medium text-dark-text light:text-gray-900">{application.fullName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-dark-textMuted light:text-gray-500">{t('apply.email')}</dt>
            <dd className="truncate font-medium text-dark-text light:text-gray-900">{application.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-dark-textMuted light:text-gray-500">{t('apply.uploadCv')}</dt>
            <dd className="truncate font-medium text-dark-text light:text-gray-900">{application.cvFileName}</dd>
          </div>
        </dl>
      </div>

      <div className="flex w-full gap-3">
        <Button variant="secondary" className="flex-1" onClick={onViewApplications}>
          {t('apply.viewApplications')}
        </Button>
        <Button className="flex-1" onClick={onBrowseMore}>
          {t('apply.browseMore')}
        </Button>
      </div>
    </div>
  );
}
