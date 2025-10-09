import React from 'react';

export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-white/10 rounded-md ${className}`} />
);

export const SkeletonText = ({ lines = 3 }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton key={i} className={`h-3 ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
    ))}
  </div>
);

export const SkeletonCard = () => (
  <div className="p-6 bg-gradient-to-br from-purple-700/20 to-blue-700/20 backdrop-blur-sm border border-white/10 rounded-xl">
    <div className="flex items-center gap-3 mb-3">
      <Skeleton className="h-6 w-6 rounded" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-20 ml-auto" />
    </div>
    <SkeletonText lines={2} />
  </div>
);

export const SkeletonCardGrid = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export default Skeleton;
