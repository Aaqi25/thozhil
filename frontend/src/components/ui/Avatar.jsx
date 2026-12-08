import React from 'react';

export const Avatar = ({
  src = null,
  name = '',
  initials = '',
  size = 'md',
  status = null,
  className = '',
}) => {
  const getInitials = (fullName) => {
    if (!fullName) return '';
    return fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const displayInitials = initials || getInitials(name);

  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg font-semibold',
    xl: 'h-20 w-20 text-2xl font-semibold',
  };

  const statusColors = {
    online: 'bg-success',
    offline: 'bg-muted',
  };

  return (
    <div className={`relative inline-block shrink-0 select-none ${className}`}>
      <div
        className={`flex items-center justify-center overflow-hidden rounded-full border border-line bg-tint-strong font-medium text-brand-deep ${sizes[size]}`}
      >
        {src ? (
          <img
            src={src}
            alt={name || 'Avatar'}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <span>{displayInitials}</span>
        )}
      </div>

      {status && (
        <span
          className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white ${statusColors[status]}`}
        />
      )}
    </div>
  );
};

export default Avatar;
