import React from 'react';
import { Inbox, ArrowRight } from 'lucide-react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No records yet',
  description = 'There is nothing in this view yet. Create an assessment to get started.',
  actionLabel = null,
  onAction = null,
  secondaryActionLabel = null,
  onSecondaryAction = null,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-card border border-dashed border-line bg-white/75 p-8 text-center md:p-12 ${className}`}
    >
      <div className="mb-4 rounded-panel border border-line bg-tint-strong p-3.5 text-brand">
        <Icon className="h-7 w-7 stroke-[1.5]" />
      </div>
      <h3 className="mb-1.5 text-sm font-semibold text-ink md:text-base">{title}</h3>
      <p className="mb-6 max-w-md text-xs leading-relaxed text-muted md:text-sm">{description}</p>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {actionLabel && onAction && (
          <Button onClick={onAction} size="sm" variant="primary" icon={ArrowRight} iconPosition="right">
            {actionLabel}
          </Button>
        )}
        {secondaryActionLabel && onSecondaryAction && (
          <Button onClick={onSecondaryAction} size="sm" variant="outline">
            {secondaryActionLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
