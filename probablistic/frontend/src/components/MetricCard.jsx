import React from 'react';
import { Award } from 'lucide-react';

export default function MetricCard({ title, value, unit, description, status = 'good', icon: Icon = Award }) {
  const statusColors = {
    good: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    optimal: 'bg-teal-50 text-teal-700 border-teal-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:shadow-xs transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`p-1.5 rounded-lg border ${statusColors[status] || statusColors.info}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
      </div>
      <div className="flex items-baseline space-x-1.5">
        <span className="text-2xl font-bold text-slate-900 tracking-tight">{value}</span>
        {unit && <span className="text-xs font-medium text-slate-500">{unit}</span>}
      </div>
      {description && (
        <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-1">{description}</p>
      )}
    </div>
  );
}
