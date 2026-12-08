import React from 'react';

const BADGE = (active) =>
  `rounded px-1.5 py-0.5 text-[10px] font-medium ${
    active ? 'bg-brand/10 text-brand-deep' : 'bg-tint text-muted'
  }`;

export const Tabs = ({ tabs = [], activeTab, onChange, variant = 'line', size = 'md', className = '' }) => {
  if (!tabs || tabs.length === 0) return null;

  if (variant === 'segmented') {
    return (
      <div className={`inline-flex select-none items-center gap-0.5 rounded-control border border-line bg-tint/70 p-1 ${className}`}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors ${
                isActive
                  ? 'border border-line bg-white/75 font-medium text-ink'
                  : 'font-normal text-body hover:bg-tint hover:text-ink'
              }`}
            >
              {Icon && <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-brand' : 'text-muted'}`} />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && <span className={BADGE(isActive)}>{tab.badge}</span>}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'pills') {
    return (
      <div className={`flex select-none items-center gap-1.5 overflow-x-auto ${className}`}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-control px-3 py-1.5 text-xs transition-colors ${
                isActive
                  ? 'border border-brand/25 bg-tint-strong font-medium text-brand-deep'
                  : 'border border-line bg-white/75 font-normal text-body hover:border-brand/25 hover:text-ink'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && <span className={BADGE(isActive)}>{tab.badge}</span>}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`flex select-none items-center gap-6 overflow-x-auto border-b border-line ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`-mb-px inline-flex cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 pb-3 text-xs font-medium transition-colors md:text-sm ${
              isActive
                ? 'border-brand text-brand-deep'
                : 'border-transparent text-body hover:border-line hover:text-ink'
            }`}
          >
            {Icon && <Icon className={`h-4 w-4 ${isActive ? 'text-brand' : 'text-muted'}`} />}
            <span>{tab.label}</span>
            {tab.badge !== undefined && <span className={BADGE(isActive)}>{tab.badge}</span>}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
