import React, { forwardRef } from 'react';

export const Textarea = forwardRef(
  ({ label, placeholder, rows = 4, error, className = '', required = false, ...props }, ref) => {
    return (
      <div className={`flex w-full flex-col gap-1.5 ${className}`}>
        {label && (
          <label className="text-sm font-medium text-ink">
            {label}
            {required && <span className="ml-0.5 text-danger">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          placeholder={placeholder}
          rows={rows}
          className={`w-full rounded-control border bg-white/75 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 ${
            error ? 'border-danger' : 'border-line hover:border-brand/30'
          }`}
          {...props}
        />
        {error && <span className="text-xs font-medium text-danger">{error.message || error}</span>}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

export default Textarea;
