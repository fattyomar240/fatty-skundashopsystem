import React from 'react';
import { Card } from '@/components/ui/card';

export default function SummaryCard({ title, value, subtitle, icon: Icon, color = 'slate', onClick }) {
  const iconBgs = {
    slate: 'bg-slate-900 shadow-slate-200',
    amber: 'bg-amber-600 shadow-amber-200',
    emerald: 'bg-emerald-600 shadow-emerald-200',
    rose: 'bg-rose-600 shadow-rose-200',
    indigo: 'bg-indigo-600 shadow-indigo-200',
  };

  return (
    <Card
      onClick={onClick}
      className={`p-5 transition-all duration-200 border-slate-200 hover:border-slate-300 hover:shadow-md ${
        onClick ? 'cursor-pointer active:scale-[0.99]' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tracking-tight break-words">{value}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-1 font-medium">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl text-white shadow-sm flex-shrink-0 ${iconBgs[color] || iconBgs.slate}`}>
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        )}
      </div>
    </Card>
  );
}
