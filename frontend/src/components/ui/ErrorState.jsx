import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export const ErrorState = ({
  title = 'Something went wrong',
  message = 'We could not load this content. Try again in a moment.',
  retryLabel = 'Try again',
  onRetry,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-card border border-danger/20 bg-danger/5 p-8 text-center ${className}`}
    >
      <div className="mb-4 rounded-full bg-danger/10 p-3 text-danger">
        <AlertCircle className="h-7 w-7 stroke-[1.5]" />
      </div>
      <h3 className="mb-1 text-base font-semibold text-ink">{title}</h3>
      <p className="mb-6 max-w-sm text-sm leading-relaxed text-body">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="secondary" size="sm">
          {retryLabel}
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
