import React from 'react';

export const Skeleton = ({ className = '' }) => <div className={`skeleton ${className}`} aria-hidden="true" />;

export const SkeletonText = ({ lines = 3, className = '' }) => (
  <div className={`space-y-2 ${className}`} aria-hidden="true">
    {Array.from({ length: lines }).map((_, index) => (
      <Skeleton key={index} className={`h-3 ${index === lines - 1 ? 'w-2/3' : 'w-full'}`} />
    ))}
  </div>
);

export const TrainRowSkeleton = () => (
  <div className="card p-5">
    <div className="flex items-start justify-between gap-4">
      <div className="w-2/3 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-3 w-32" />
      </div>
      <Skeleton className="h-6 w-24 rounded-full" />
    </div>
    <div className="mt-5 grid grid-cols-3 items-center gap-3">
      <Skeleton className="h-12" />
      <Skeleton className="h-2" />
      <Skeleton className="h-12" />
    </div>
    <Skeleton className="mt-5 h-9 w-full" />
  </div>
);

export const TableSkeleton = ({ rows = 6, cols = 6 }) => (
  <div className="space-y-2 p-4" aria-hidden="true">
    {Array.from({ length: rows }).map((_, row) => (
      <div key={row} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((__, col) => (
          <Skeleton key={col} className="h-4" />
        ))}
      </div>
    ))}
  </div>
);

export const StatsSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden="true">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="card p-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-3 h-7 w-16" />
      </div>
    ))}
  </div>
);

export const Spinner = ({ className = '' }) => (
  <span className={`spinner ${className}`} role="status" aria-label="Loading" />
);

export default Skeleton;
