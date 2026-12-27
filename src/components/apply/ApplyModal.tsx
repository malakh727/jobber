import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Modal } from '@/components/ui/Modal';
import { ApplyForm } from './ApplyForm';
import { ApplicationSuccessModal } from './ApplicationSuccessModal';
import { useApplicationsStore } from '@/store/applicationsStore';
import { randomStatus } from '@/lib/randomStatus';
import type { ApplyFormValues } from '@/lib/validators';
import type { Application } from '@/types/application';
import type { Job } from '@/types/job';

interface ApplyModalProps {
  job: Job | null;
  onClose: () => void;
}

export function ApplyModal({ job, onClose }: ApplyModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const addApplication = useApplicationsStore((state) => state.addApplication);
  const [submitted, setSubmitted] = useState<Application | null>(null);

  useEffect(() => {
    if (job) setSubmitted(null);
  }, [job]);

  function handleSubmit(values: ApplyFormValues) {
    if (!job) return;
    const application: Application = {
      id: crypto.randomUUID(),
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.companyName,
      location: job.location,
      fullName: values.fullName,
      email: values.email,
      phone: values.phone || undefined,
      cvFileName: values.cv.name,
      coverNote: values.coverNote || undefined,
      status: randomStatus(),
      submittedAt: new Date().toISOString(),
    };
    addApplication(application);
    setSubmitted(application);
  }

  return (
    <Modal
      isOpen={Boolean(job)}
      onClose={onClose}
      title={
        !submitted && job ? (
          <div>
            <p>
              {t('apply.applyFor')} {job.title}
            </p>
            <p className="text-sm font-normal text-dark-textMuted light:text-gray-500">
              {t('apply.at')} {job.companyName}
            </p>
          </div>
        ) : undefined
      }
      ariaLabel={job ? `${t('apply.applyFor')} ${job.title}` : undefined}
    >
      {job &&
        (submitted ? (
          <ApplicationSuccessModal
            application={submitted}
            onViewApplications={() => {
              onClose();
              navigate('/applications');
            }}
            onBrowseMore={onClose}
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-dark-textMuted light:text-gray-500">
              {t('apply.demoNotice')}{' '}
              {job.applyUrl && (
                <a
                  href={job.applyUrl}
                  target="_blank"
                  rel="noopener"
                  className="font-medium text-dark-accent underline underline-offset-2 light:text-indigo-600"
                >
                  {t('jobs.applyOnHimalayas')}
                </a>
              )}
            </p>
            <ApplyForm onCancel={onClose} onSubmit={handleSubmit} />
          </>
        ))}
    </Modal>
  );
}
