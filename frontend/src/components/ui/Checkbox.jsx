import React, { forwardRef, useId } from 'react';

export const Checkbox = forwardRef(({ label, error, className = '', id, ...props }, ref) => {
  const generatedId = useId();
  const checkboxId = id || `checkbox-${generatedId}`;

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className="flex items-start gap-2.5">
        <input
          ref={ref}
          type="checkbox"
          id={checkboxId}
          className="mt-0.5 h-4 w-4 cursor-pointer rounded border-line accent-brand focus:outline-none focus:ring-2 focus:ring-brand/25 focus:ring-offset-0"
          {...props}
        />
        {label && (
          <label
            htmlFor={checkboxId}
            className="cursor-pointer select-none text-sm font-medium leading-tight text-ink"
          >
            {label}
          </label>
        )}
      </div>
      {error && (
        <span className="pl-7 text-xs font-medium text-danger">{error.message || error}</span>
      )}
    </div>
  );
});

Checkbox.displayName = 'Checkbox';

export default Checkbox;
