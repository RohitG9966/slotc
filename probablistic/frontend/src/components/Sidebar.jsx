import React from 'react';
import { LayoutDashboard, Sliders, LineChart, Cpu, Image as ImageIcon, BookOpen } from 'lucide-react';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Overview & pipeline workflow',
    icon: LayoutDashboard,
    badge: 'Clinical',
  },
  {
    id: 'denoising',
    label: 'Module 1: Denoising',
    description: 'SVD low-rank filter & noise',
    icon: Sliders,
    badge: 'SVD',
  },
  {
    id: 'estimation',
    label: 'Module 2: Noise Estimation',
    description: 'Probabilistic Gavish-Donoho',
    icon: LineChart,
    badge: 'Adaptive',
  },
  {
    id: 'rsvd',
    label: 'Module 3: Randomized SVD',
    description: 'RSVD reconstruction & speedup',
    icon: Cpu,
    badge: 'Halko RSVD',
  },
  {
    id: 'gallery',
    label: 'Medical Scan Library',
    description: 'MRI, CT, X-Ray & Ultrasound',
    icon: ImageIcon,
    badge: '4 Modalities',
  },
];

export default function Sidebar({ activeTab, onSelectTab }) {
  return (
    <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 flex flex-col shrink-0 md:min-h-[calc(100vh-4rem)]">
      <div className="p-4 border-b border-slate-100">
        <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          Clinical Navigation
        </span>
      </div>

      <nav className="p-3 space-y-1.5 flex-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full text-left p-3 rounded-xl transition-all flex items-start space-x-3 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-200 text-teal-900 shadow-2xs'
                  : 'hover:bg-slate-50 text-slate-600 hover:text-slate-900'
              }`}
            >
              <div
                className={`p-2 rounded-lg mt-0.5 shrink-0 ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold truncate ${isActive ? 'text-teal-950 font-bold' : 'text-slate-700'}`}>
                    {item.label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {item.description}
                </p>
                <span
                  className={`inline-block text-[9px] font-medium px-1.5 py-0.2 rounded mt-1 ${
                    isActive
                      ? 'bg-teal-200/60 text-teal-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {item.badge}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="hidden md:block p-4 border-t border-slate-200/80 bg-slate-50/70 m-3 rounded-xl border">
        <div className="flex items-center space-x-2 text-teal-800 font-semibold text-xs mb-1">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Mathematical Core</span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Eckart-Young-Mirsky rank-k optimality, Gavish-Donoho threshold τ, and Randomized SVD matrix projections.
        </p>
      </div>
    </aside>
  );
}
