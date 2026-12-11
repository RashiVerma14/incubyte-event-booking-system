import React from 'react';
import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => (
  <div className="rounded-3xl bg-white border border-slate-100 p-10 text-center shadow-card max-w-lg mx-auto">
    <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-lavenderSoft text-violetPrimary flex items-center justify-center">
      <SearchX className="h-7 w-7" />
    </div>
    <h3 className="text-xl font-bold text-navy">{title}</h3>
    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{description}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);
