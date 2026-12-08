import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export const Breadcrumb = ({ items = [], className = '' }) => {
  return (
    <nav className={`flex select-none items-center gap-1 text-sm text-muted ${className}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;

        return (
          <div key={idx} className="flex items-center">
            {idx > 0 && <ChevronRight className="mx-1 h-3.5 w-3.5 shrink-0 text-line" />}

            {isLast || !item.path ? (
              <span className={`font-medium ${isLast ? 'text-ink' : ''}`}>{item.label}</span>
            ) : (
              <Link
                to={item.path}
                className="transition-colors duration-150 hover:text-brand-deep hover:underline"
              >
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
