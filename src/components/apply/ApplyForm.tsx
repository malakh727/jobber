import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { TextField } from '@/components/ui/TextField';
import { Button } from '@/components/ui/Button';
import { CvUploadField } from './CvUploadField';
import { applyFormSchema } from '@/lib/validators';
import type { ApplyFormValues } from '@/lib/validators';

interface ApplyFormProps {
  onCancel: () => void;
  onSubmit: (values: ApplyFormValues) => void;
}

export function ApplyForm({ onCancel, onSubmit }: ApplyFormProps) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ApplyFormValues>({
    resolver: zodResolver(applyFormSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: { fullName: '', email: '', phone: '', coverNote: '' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <TextField
        label={t('apply.fullName')}
        placeholder={t('apply.fullNamePlaceholder')}
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField
        label={t('apply.email')}
        type="email"
        placeholder={t('apply.emailPlaceholder')}
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label={`${t('apply.phone')} (${t('apply.optional')})`}
        type="tel"
        placeholder={t('apply.phonePlaceholder')}
        error={errors.phone?.message}
        {...register('phone')}
      />

      <Controller
        name="cv"
        control={control}
        render={({ field }) => (
          <CvUploadField
            value={field.value ?? null}
            onChange={field.onChange}
            error={errors.cv?.message}
          />
        )}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="coverNote" className="text-sm font-medium text-dark-textSecondary light:text-gray-700">
          {`${t('apply.coverNote')} (${t('apply.optional')})`}
        </label>
        <textarea
          id="coverNote"
          rows={4}
          placeholder={t('apply.coverNotePlaceholder')}
          className={`w-full resize-none rounded-lg border bg-dark-surface px-3.5 py-2.5 text-sm text-dark-text placeholder:text-dark-textMuted focus:outline-none focus:ring-2 focus:ring-indigo-400 light:bg-white light:text-gray-900 light:placeholder:text-gray-400 ${
            errors.coverNote ? 'border-red-400' : 'border-dark-border light:border-gray-200'
          }`}
          {...register('coverNote')}
        />
        {errors.coverNote && <p className="text-xs text-red-600">{errors.coverNote.message}</p>}
      </div>

      <div className="mt-2 flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {t('apply.submit')}
        </Button>
      </div>
    </form>
  );
}
