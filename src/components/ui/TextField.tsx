import { forwardRef } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, icon, id, className = '', ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-dark-textSecondary light:text-gray-700">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-dark-textMuted light:text-gray-400">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`w-full rounded-lg border bg-dark-surface px-3.5 py-2.5 text-sm text-dark-text placeholder:text-dark-textMuted focus:outline-none focus:ring-2 focus:ring-indigo-400 light:bg-white light:text-gray-900 light:placeholder:text-gray-400 ${
              icon ? 'ps-9' : ''
            } ${error ? 'border-red-400' : 'border-dark-border light:border-gray-200'} ${className}`}
            aria-invalid={Boolean(error)}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    );
  },
);
TextField.displayName = 'TextField';
