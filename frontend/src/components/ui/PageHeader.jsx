import React from 'react';

/**
 * Standard page heading used by every passenger and admin screen.
 */
const PageHeader = ({ eyebrow, title, description, icon: Icon, actions, children, tone = 'light' }) => {
  const dark = tone === 'dark';

  return (
    <div className={`flex flex-col gap-4 pb-5 ${dark ? 'border-b border-white/10' : 'border-b border-slate-200'} md:flex-row md:items-end md:justify-between`}>
      <div className="min-w-0">
        {eyebrow && (
          <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${dark ? 'text-teal-300' : 'text-teal-700'}`}>
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {eyebrow}
          </span>
        )}
        <h1 className={`mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl ${dark ? 'text-white' : 'text-navy-900'}`}>
          {title}
        </h1>
        {description && (
          <p className={`mt-1.5 max-w-2xl text-xs leading-relaxed sm:text-sm ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
            {description}
          </p>
        )}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
};

export default PageHeader;
