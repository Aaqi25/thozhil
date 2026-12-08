/**
 * VltSection — standard public-page section wrapper.
 */
import React from 'react';

export const VltSection = ({ children, className = '', border = false, dark = false, id, as: Tag = 'section', ...props }) => {
  const base = [
    dark ? 'bg-ink text-white' : 'bg-canvas text-ink',
    'px-6 py-20 md:px-8 md:py-24',
    border ? 'border-t border-line' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag id={id} className={base} {...props}>
      <div className="mx-auto max-w-[1600px]">{children}</div>
    </Tag>
  );
};

export default VltSection;
