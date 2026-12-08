import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = forwardRef(
  (
    {
      label,
      options = [],
      placeholder = 'Select an option',
      error,
      className = '',
      required = false,
      ...props
    },
    ref,
  ) => {
    return (
      <div className={`flex w-full flex-col gap-1.5 ${className}`}>
        {label && (
          <label className="text-sm font-medium text-ink">
            {label}
            {required && <span className="ml-0.5 text-danger">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={`w-full cursor-pointer appearance-none rounded-control border bg-white/75 py-2.5 pl-3.5 pr-10 text-sm text-ink transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 ${
              error ? 'border-danger' : 'border-line hover:border-brand/30'
            }`}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted">
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>
        {error && <span className="text-xs font-medium text-danger">{error.message || error}</span>}
      </div>
    );
  },
);

Select.displayName = 'Select';

export default Select;
