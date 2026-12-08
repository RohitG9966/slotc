import React from 'react';
import { Activity, Database, Download } from 'lucide-react';

export default function Navbar({ activeImageInfo, isBackendHealthy, onOpenSamples }) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-cyan-500 flex items-center justify-center text-white shadow-sm shadow-teal-500/20">
          <Activity className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-semibold text-slate-900 tracking-tight">
              SVD-Based Medical Image Denoising & Reconstruction
            </h1>
            <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
              Clinical AI Lab
            </span>
          </div>
          <p className="text-xs text-slate-500 hidden sm:block">
            Probabilistic Noise Estimation • Gavish-Donoho Thresholding • Randomized SVD
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {activeImageInfo ? (
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
            <span className="font-medium text-slate-700">{activeImageInfo.title || 'Custom Scan'}</span>
            <span className="text-slate-400">|</span>
            <span className="px-1.5 py-0.5 rounded bg-white text-slate-600 font-mono text-[11px] border border-slate-200">
              {activeImageInfo.modality || 'MRI'}
            </span>
          </div>
        ) : null}

        <button
          onClick={onOpenSamples}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition-colors shadow-2xs cursor-pointer"
        >
          <Database className="w-3.5 h-3.5" />
          <span>Medical Samples</span>
        </button>

        <a
          href="/api/download-project"
          download="probablistic.zip"
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors shadow-2xs cursor-pointer"
          title="Download entire probablistic source code & files"
        >
          <Download className="w-3.5 h-3.5 text-teal-700" />
          <span className="hidden sm:inline">Download Code</span>
        </a>

        <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className={`w-2 h-2 rounded-full ${isBackendHealthy ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
          <span className="hidden lg:inline">{isBackendHealthy ? 'FastAPI Connected' : 'Offline'}</span>
        </div>
      </div>
    </header>
  );
}
