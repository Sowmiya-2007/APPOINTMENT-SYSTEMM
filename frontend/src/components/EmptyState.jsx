import React from 'react';
import { FolderSearch, Calendar, Scissors, AlertCircle } from 'lucide-react';

export default function EmptyState({
  title = 'No records found',
  description = 'There is currently no data matching your criteria.',
  icon: Icon = FolderSearch,
  actionText,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs">
      <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-center text-slate-400 mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 border border-brand-200/70 rounded-xl transition-all"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
