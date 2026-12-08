import React from 'react';
import { X, Check, Image as ImageIcon } from 'lucide-react';

export default function SampleImageSelector({ samples = [], selectedId, onSelect, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-slate-900">Clinical Medical Scan Library</h3>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                Ground Truth Scans
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Select an authentic high-resolution medical image to evaluate SVD denoising and RSVD algorithms.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto">
          {samples.map((sample) => {
            const isSelected = selectedId === sample.id;
            return (
              <div
                key={sample.id}
                onClick={() => {
                  onSelect(sample);
                  onClose();
                }}
                className={`group relative rounded-xl border p-4 cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/30 ring-2 ring-teal-500/20 shadow-xs'
                    : 'border-slate-200 hover:border-teal-300 hover:shadow-xs bg-white'
                }`}
              >
                <div className="flex items-start space-x-3 mb-3">
                  <div className="w-20 h-20 rounded-lg bg-slate-950 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                    {sample.image_base64 ? (
                      <img
                        src={sample.image_base64}
                        alt={sample.title}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-500" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-1.5 mb-1">
                      <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 font-semibold text-[10px] uppercase">
                        {sample.modality}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {sample.dimensions?.join('×')} px
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-teal-700 transition-colors">
                      {sample.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {sample.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                  <span className="font-medium text-slate-500">{sample.organ}</span>
                  <span className="text-teal-600 font-semibold group-hover:underline flex items-center space-x-1">
                    <span>Load Scan</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-teal-600 ml-1" />}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>You can also upload custom DICOM-converted JPG/PNG/TIFF files directly in Module 1.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
