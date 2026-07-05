import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-gradient-to-br from-indigo-600 to-violet-600 text-white hover:brightness-110 disabled:opacity-50 disabled:pointer-events-none',
  secondary:
    'bg-dark-surface text-dark-text border border-dark-border hover:bg-dark-border disabled:opacity-50 disabled:pointer-events-none light:bg-white light:text-gray-700 light:border-gray-200 light:hover:bg-gray-50',
  ghost:
    'bg-transparent text-dark-text hover:bg-dark-border disabled:opacity-50 disabled:pointer-events-none light:text-gray-700 light:hover:bg-gray-100',
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
