import React from 'react';
import { UploadCloud, Search, GitBranch, Filter, Cpu, CheckCheck, ArrowRight } from 'lucide-react';

const WORKFLOW_STEPS = [
  { id: 'upload', title: 'Image Upload', desc: 'MRI / CT / X-Ray / US', icon: UploadCloud, targetTab: 'denoising' },
  { id: 'estimation', title: 'Noise Estimation', desc: 'Immerkaer & MAD σ', icon: Search, targetTab: 'estimation' },
  { id: 'thresholding', title: 'Probabilistic Cutoff', desc: 'Gavish-Donoho τ', icon: GitBranch, targetTab: 'estimation' },
  { id: 'denoising', title: 'SVD Denoising', desc: 'Singular Value Shrinkage', icon: Filter, targetTab: 'denoising' },
  { id: 'rsvd', title: 'RSVD Reconstruction', desc: 'Halko Low-Rank Matrix', icon: Cpu, targetTab: 'rsvd' },
  { id: 'evaluation', title: 'Quality Evaluation', desc: 'PSNR, SSIM & MSE', icon: CheckCheck, targetTab: 'rsvd' },
];

export default function WorkflowVisualizer({ currentStage = 'upload', onSelectStep }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">Clinical AI Pipeline Workflow</h3>
          <p className="text-xs text-slate-500">End-to-end mathematical processing chain from raw acquisition to reconstructed scan</p>
        </div>
        <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
          6-Stage Architecture
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 relative">
        {WORKFLOW_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCurrent = currentStage === step.id;
          return (
            <div
              key={step.id}
              onClick={() => onSelectStep && onSelectStep(step.targetTab)}
              className={`relative p-3 rounded-xl border transition-all cursor-pointer group flex flex-col justify-between ${
                isCurrent
                  ? 'bg-teal-50/70 border-teal-300 shadow-xs'
                  : 'bg-slate-50/50 border-slate-200 hover:border-teal-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-5 h-5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-600 flex items-center justify-center">
                  {idx + 1}
                </span>
                <div className={`p-1.5 rounded-lg ${isCurrent ? 'bg-teal-600 text-white' : 'bg-slate-200/70 text-slate-600 group-hover:bg-teal-100 group-hover:text-teal-700'} transition-colors`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-800 group-hover:text-teal-900 transition-colors">
                  {step.title}
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                  {step.desc}
                </p>
              </div>

              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 pointer-events-none text-slate-300">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
