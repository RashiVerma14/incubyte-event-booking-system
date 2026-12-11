import React from 'react';

export const SkeletonCard: React.FC = () => (
  <div className="rounded-3xl bg-white border border-slate-100 overflow-hidden shadow-card animate-pulse">
    <div className="h-48 bg-slate-200" />
    <div className="p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="h-5 w-20 rounded-full bg-slate-200" />
        <div className="h-5 w-16 rounded-full bg-slate-200" />
      </div>
      <div className="h-6 w-3/4 rounded-lg bg-slate-200" />
      <div className="h-4 w-2/3 rounded-lg bg-slate-100" />
      <div className="h-4 w-1/2 rounded-lg bg-slate-100" />
      <div className="pt-3 flex items-center justify-between border-t border-slate-100">
        <div className="h-6 w-20 rounded-lg bg-slate-200" />
        <div className="h-9 w-28 rounded-xl bg-slate-200" />
      </div>
    </div>
  </div>
);
