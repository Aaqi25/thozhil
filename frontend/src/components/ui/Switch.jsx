import React, { useId } from 'react';
import { motion } from 'framer-motion';

export const Switch = ({ checked = false, onChange, label, description, disabled = false, className = '', id }) => {
  const generatedId = useId();
  const switchId = id || `switch-${generatedId}`;

  return (
    <div className={`flex items-center justify-between ${className}`}>
      {(label || description) && (
        <div className="flex flex-col pr-4">
          {label && (
            <label htmlFor={switchId} className="cursor-pointer select-none text-sm font-medium text-ink">
              {label}
            </label>
          )}
          {description && <span className="select-none text-xs text-muted">{description}</span>}
        </div>
      )}

      <button
        type="button"
        id={switchId}
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange && onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand/25 focus:ring-offset-1 ${
          checked ? 'bg-brand' : 'bg-line'
        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <span className="sr-only">Toggle</span>
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white/75 shadow ring-0 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
};

export default Switch;
