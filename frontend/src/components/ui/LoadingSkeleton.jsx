import React from 'react';

const BLOCK = 'animate-pulse rounded-md bg-tint-strong';

export const LoadingSkeleton = ({ variant = 'line', count = 1, className = '' }) => {
  const items = Array.from({ length: count });

  if (variant === 'circle') {
    return <div className={`animate-pulse rounded-full bg-tint-strong ${className}`} />;
  }

  if (variant === 'card') {
    return (
      <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((_, idx) => (
          <div key={idx} className="space-y-4 rounded-card border border-line bg-white/75 p-5">
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-full ${BLOCK}`} />
              <div className="flex-1 space-y-1.5">
                <div className={`h-4 w-2/3 ${BLOCK}`} />
                <div className={`h-3 w-1/2 ${BLOCK}`} />
              </div>
            </div>
            <div className={`h-16 w-full ${BLOCK}`} />
            <div className={`h-8 w-1/3 ${BLOCK}`} />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="w-full space-y-3 rounded-card border border-line bg-white/75 p-5">
        <div className={`h-6 w-full ${BLOCK}`} />
        <hr className="border-line" />
        {items.map((_, idx) => (
          <div key={idx} className={`h-10 w-full ${BLOCK}`} />
        ))}
      </div>
    );
  }

  return (
    <div className="w-full space-y-2.5">
      {items.map((_, idx) => (
        <div key={idx} className={`${BLOCK} h-4 ${className}`} />
      ))}
    </div>
  );
};

export default LoadingSkeleton;
