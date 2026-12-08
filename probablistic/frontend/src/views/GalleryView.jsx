import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function GalleryView({ samples = [], activeImage, onSelectSample, onNavigateToDenoise }) {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
            Clinical Reference Library
          </span>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Medical Imaging Modality Benchmark Gallery
          </h2>
        </div>
        <p className="text-xs text-slate-500 mt-1 max-w-3xl">
          Pre-calibrated clinical test scans across Magnetic Resonance Imaging (MRI), Computed Tomography (CT), Radiography (X-Ray), and Acoustic Ultrasound for validating singular value matrix properties.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {samples.map((sample) => {
          const isActive = activeImage?.id === sample.id;
          return (
            <div
              key={sample.id}
              className={`bg-white rounded-2xl border transition-all overflow-hidden flex flex-col justify-between shadow-2xs ${
                isActive
                  ? 'border-teal-500 ring-2 ring-teal-500/20'
                  : 'border-slate-200 hover:border-teal-300'
              }`}
            >
              <div className="p-5 flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-full sm:w-44 h-44 bg-slate-950 rounded-xl overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center p-2 shadow-inner">
                  <img
                    src={sample.image_base64}
                    alt={sample.title}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[10px] font-bold uppercase">
                      {sample.modality}
                    </span>
                    <span className="text-slate-400 text-[11px] font-mono">
                      {sample.dimensions?.join('×')} px
                    </span>
                    {isActive && (
                      <span className="flex items-center space-x-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Active Scan</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{sample.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{sample.description}</p>

                  <div className="pt-2 text-[11px] text-slate-500 space-y-1">
                    <div>
                      <strong className="text-slate-700">Target Anatomy:</strong> {sample.organ}
                    </div>
                    <div>
                      <strong className="text-slate-700">Primary Artifacts:</strong>{' '}
                      {sample.modality === 'MRI' ? 'Rician / Gaussian Johnson-Nyquist noise' :
                       sample.modality === 'CT' ? 'Quantum mottle & Poisson photon noise' :
                       sample.modality === 'Ultrasound' ? 'Multiplicative Rayleigh speckle' :
                       'Scattered radiation & anatomical overlap'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-medium">
                  {sample.organ} Clinical Protocol
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      onSelectSample(sample);
                      onNavigateToDenoise();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <span>Load & Run Denoising</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
