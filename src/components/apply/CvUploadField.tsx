import { useRef, useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface CvUploadFieldProps {
  value: File | null;
  onChange: (file: File | null) => void;
  error?: string;
}

export function CvUploadField({ value, onChange, error }: CvUploadFieldProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  function handleFiles(files: FileList | null) {
    if (files && files[0]) onChange(files[0]);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-dark-textSecondary light:text-gray-700">
        {t('apply.uploadCv')}
      </label>

      {value ? (
        <div className="flex items-center justify-between rounded-lg border border-dark-border px-4 py-3 light:border-gray-200">
          <div className="flex min-w-0 items-center gap-2">
            <FileText size={18} className="shrink-0 text-dark-textMuted light:text-gray-400" />
            <span className="truncate text-sm text-dark-textSecondary light:text-gray-700">{value.name}</span>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={t('common.remove')}
            className="shrink-0 rounded-md p-1 text-dark-textMuted hover:bg-dark-border hover:text-dark-text light:text-gray-400 light:hover:bg-gray-100 light:hover:text-gray-600"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragActive(true);
          }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragActive(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 text-center ${
            isDragActive ? 'border-indigo-400 bg-indigo-500/10 light:bg-indigo-50' : 'border-dark-border light:border-gray-200'
          }`}
        >
          <Upload size={22} className="text-dark-textMuted light:text-gray-400" />
          <p className="text-sm text-dark-textSecondary light:text-gray-600">
            {t('apply.dropFile')}{' '}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="font-medium text-indigo-400 hover:underline light:text-indigo-600"
            >
              {t('apply.browse')}
            </button>
          </p>
          <p className="text-xs text-dark-textMuted light:text-gray-400">{t('apply.cvHint')}</p>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
