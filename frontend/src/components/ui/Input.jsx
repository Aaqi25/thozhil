import React, { forwardRef } from 'react';

export const Input = forwardRef(
  (
    { label, type = 'text', placeholder, error, icon: Icon = null, className = '', required = false, ...props },
    ref,
  ) => {
    return (
      <div className={`flex w-full flex-col gap-1.5 ${className}`}>
        {label && (
          <label className="flex items-center text-sm font-medium text-ink">
            {label}
            {required && <span className="ml-0.5 text-danger">*</span>}
          </label>
        )}
        <div className="relative">
          {Icon && (
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted">
              <Icon className="h-4 w-4" />
            </div>
          )}
          <input
            ref={ref}
            type={type}
            placeholder={placeholder}
            className={`w-full rounded-control border bg-white/75 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 ${
              Icon ? 'pl-9 pr-3' : 'px-3.5'
            } ${error ? 'border-danger' : 'border-line hover:border-brand/30'}`}
            {...props}
          />
        </div>
        {error && <span className="text-xs font-medium text-danger">{error.message || error}</span>}
      </div>
    );
  },
);

Input.displayName = 'Input';

export default Input;
