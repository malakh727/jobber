import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  options: DropdownOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder: string;
  icon?: React.ReactNode;
}

export function Dropdown({ options, value, onChange, placeholder, icon }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? placeholder;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-lg border border-dark-border bg-dark-surface px-3.5 py-2 text-sm font-medium text-dark-text hover:bg-dark-border light:border-gray-200 light:bg-white light:text-gray-700 light:hover:bg-gray-50"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {icon}
        {selectedLabel}
        <ChevronDown size={16} className="text-dark-textMuted light:text-gray-400" />
      </button>
      {isOpen && (
        <ul
          role="listbox"
          className="absolute z-10 mt-1 max-h-64 min-w-full overflow-y-auto rounded-lg border border-dark-border bg-dark-surface py-1 shadow-lg light:border-gray-200 light:bg-white"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected={value === null}
              onClick={() => {
                onChange(null);
                setIsOpen(false);
              }}
              className={`block w-full whitespace-nowrap px-3.5 py-2 text-start text-sm hover:bg-dark-border light:hover:bg-gray-50 ${
                value === null ? 'font-medium text-indigo-400 light:text-indigo-600' : 'text-dark-textSecondary light:text-gray-700'
              }`}
            >
              {placeholder}
            </button>
          </li>
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={value === option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`block w-full whitespace-nowrap px-3.5 py-2 text-start text-sm hover:bg-dark-border light:hover:bg-gray-50 ${
                  value === option.value ? 'font-medium text-indigo-400 light:text-indigo-600' : 'text-dark-textSecondary light:text-gray-700'
                }`}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
