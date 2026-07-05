import { format } from 'date-fns';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { StatusBadge } from './StatusBadge';
import { getAvatarColor, getInitials } from '@/lib/avatarColor';
import type { Application } from '@/types/application';

interface ApplicationsTableProps {
  applications: Application[];
}

const MUTED_STATUSES = new Set(['Rejected', 'Withdrawn']);

export function ApplicationsTable({ applications }: ApplicationsTableProps) {
  const { t } = useTranslation();

  return (
    <div className="overflow-x-auto rounded-xl border border-dark-border bg-dark-surface light:border-gray-200 light:bg-white">
      <table className="w-full min-w-[640px] text-start text-sm">
        <thead>
          <tr className="border-b border-dark-border text-xs uppercase tracking-wide text-dark-textMuted light:border-gray-100 light:text-gray-400">
            <th className="px-5 py-3 text-start font-medium">{t('applications.columnPosition')}</th>
            <th className="px-5 py-3 text-start font-medium">{t('applications.columnCompany')}</th>
            <th className="px-5 py-3 text-start font-medium">{t('applications.columnSubmitted')}</th>
            <th className="px-5 py-3 text-start font-medium">{t('applications.columnStatus')}</th>
            <th className="w-10 px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => {
            const isMuted = MUTED_STATUSES.has(application.status);
            const avatarColor = getAvatarColor(application.companyName);
            return (
              <tr key={application.id} className="border-b border-dark-border last:border-0 light:border-gray-100">
                <td className="px-5 py-4">
                  <p
                    className={`font-medium ${isMuted ? 'text-dark-textDisabled line-through light:text-gray-400' : 'text-dark-text light:text-gray-900'}`}
                  >
                    {application.jobTitle}
                  </p>
                  <p className="text-xs text-dark-textMuted light:text-gray-400">{application.location}</p>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarColor.bg} ${avatarColor.text}`}
                    >
                      {getInitials(application.companyName)}
                    </span>
                    <span className={isMuted ? 'text-dark-textDisabled light:text-gray-400' : 'text-dark-textSecondary light:text-gray-700'}>
                      {application.companyName}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-dark-textMuted light:text-gray-500">
                  {format(new Date(application.submittedAt), 'MMM d, yyyy')}
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={application.status} />
                </td>
                <td className="px-5 py-4 text-dark-textMuted light:text-gray-300">
                  <ChevronRight size={16} className="rtl:rotate-180" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
