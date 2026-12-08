/**
 * VltInput — single-line text input for public-page forms.
 */
import React, { forwardRef } from 'react';

export const VltInput = forwardRef(
  ({ type = 'text', placeholder, icon, error, label, id, className = '', ...props }, ref) => {
    const inputId = id || (label ? label.replace(/\s+/g, '-').toLowerCase() : undefined);

    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-body">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            placeholder={placeholder}
            className={[
              'w-full rounded-control border bg-white/75 py-3 text-sm text-ink',
              'placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20',
              'transition-colors',
              icon ? 'pl-10 pr-4' : 'px-4',
              error ? 'border-danger' : 'border-line',
            ].join(' ')}
            {...props}
          />
        </div>
        {error && (
          <p className="text-xs text-danger" role="alert">
            {typeof error === 'string' ? error : error.message}
          </p>
        )}
      </div>
    );
  },
);

VltInput.displayName = 'VltInput';
export default VltInput;
