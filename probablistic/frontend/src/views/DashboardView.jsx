import React, { useState, useEffect } from 'react';
import { Activity, Shield, Award, Cpu, TrendingUp, ArrowRight, Play } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import WorkflowVisualizer from '../components/WorkflowVisualizer';
import { fetchHistory } from '../services/api';

export default function DashboardView({ onSelectTab, onRunDemo }) {
  const [historyData, setHistoryData] = useState({
    total_processed: 4,
    avg_psnr: 33.82,
    avg_ssim: 0.925,
    noise_reduction_percentage: 72.4,
    recent_history: []
  });

  useEffect(() => {
    fetchHistory()
      .then((data) => setHistoryData(data))
      .catch((err) => console.error('Failed to load history:', err));
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-6 bg-gradient-to-r from-teal-900 via-slate-900 to-sky-950 text-white shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold mb-3">
            <Activity className="w-3.5 h-3.5" />
            <span>Advanced Medical Signal & Matrix Processing</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white mb-2">
            Singular Value Decomposition Medical Imaging Suite
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            A state-of-the-art computational platform combining probabilistic noise estimation, optimal Gavish-Donoho singular value shrinkage, and Halko-Martinsson-Tropp Randomized SVD for rapid low-rank diagnostic reconstruction.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onRunDemo()}
              className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center space-x-2 shadow-sm transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Automated 1-Click Clinical Demo</span>
            </button>
            <button
              onClick={() => onSelectTab('denoising')}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs flex items-center space-x-2 transition-colors cursor-pointer border border-white/10"
            >
              <span>Explore Module 1: Denoising</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-center">
          <Cpu className="w-64 h-64 text-teal-300" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Scans Processed"
          value={historyData.total_processed}
          unit="images"
          description="Cumulative clinical sessions"
          status="info"
          icon={Activity}
        />
        <MetricCard
          title="Average Diagnostic PSNR"
          value={historyData.avg_psnr}
          unit="dB"
          description="High diagnostic fidelity (> 30 dB)"
          status="good"
          icon={Award}
        />
        <MetricCard
          title="Average Structural SSIM"
          value={historyData.avg_ssim}
          unit="score"
          description="Anatomical structural similarity"
          status="optimal"
          icon={TrendingUp}
        />
        <MetricCard
          title="Noise Attenuation"
          value={`${historyData.noise_reduction_percentage}%`}
          unit=""
          description="Noise variance reduction"
          status="good"
          icon={Shield}
        />
      </div>

      <WorkflowVisualizer currentStage="upload" onSelectStep={onSelectTab} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-teal-300 transition-all flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center space-x-2 text-teal-700 font-bold text-xs uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-teal-500"></span>
              <span>Module 1</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Medical Image Denoising</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Inject or detect Gaussian, Salt & Pepper, and Speckle noise. Apply SVD singular value truncation with side-by-side interactive curtain comparison and metric benchmarks.
            </p>
          </div>
          <button
            onClick={() => onSelectTab('denoising')}
            className="w-full py-2 rounded-lg bg-slate-50 hover:bg-teal-50 text-teal-700 border border-slate-200 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
          >
            <span>Launch Denoising</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-teal-300 transition-all flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center space-x-2 text-cyan-700 font-bold text-xs uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
              <span>Module 2</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Probabilistic Noise Estimation</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Immerkaer & MAD variance estimation, distribution classifier (Gaussian vs S&P vs Speckle likelihoods), and Gavish-Donoho optimal singular value threshold cutoff τ.
            </p>
          </div>
          <button
            onClick={() => onSelectTab('estimation')}
            className="w-full py-2 rounded-lg bg-slate-50 hover:bg-cyan-50 text-cyan-700 border border-slate-200 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
          >
            <span>Estimate Noise</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 hover:border-teal-300 transition-all flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center space-x-2 text-sky-700 font-bold text-xs uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-sky-500"></span>
              <span>Module 3</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">Randomized SVD Reconstruction</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Halko-Martinsson-Tropp algorithm with power iterations q and oversampling p. 4-way comparison, speedup benchmarking, and Pareto rank vs PSNR quality curves.
            </p>
          </div>
          <button
            onClick={() => onSelectTab('rsvd')}
            className="w-full py-2 rounded-lg bg-slate-50 hover:bg-sky-50 text-sky-700 border border-slate-200 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
          >
            <span>Reconstruct via RSVD</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-xs font-bold text-slate-900 tracking-tight">Recent Image Processing History</h3>
            <p className="text-[11px] text-slate-500">Live operational log of clinical matrix decompositions</p>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">Last 15 records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-600">
                <th className="py-2.5 px-4">Scan Title</th>
                <th className="py-2.5 px-4">Modality</th>
                <th className="py-2.5 px-4">Parameters / Noise</th>
                <th className="py-2.5 px-4">PSNR (dB)</th>
                <th className="py-2.5 px-4">SSIM</th>
                <th className="py-2.5 px-4">Algorithm Module</th>
                <th className="py-2.5 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {historyData.recent_history.length > 0 ? (
                historyData.recent_history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-4 font-medium text-slate-800">{item.title}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold border border-slate-200">
                        {item.modality}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 font-mono text-[11px]">{item.noise_type}</td>
                    <td className="py-2.5 px-4 font-bold text-teal-700">{item.psnr} dB</td>
                    <td className="py-2.5 px-4 font-medium text-slate-700">{item.ssim}</td>
                    <td className="py-2.5 px-4 text-slate-600">{item.module}</td>
                    <td className="py-2.5 px-4 text-right text-slate-400 text-[11px] font-mono">{item.timestamp}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-6 text-center text-slate-400 text-xs">
                    No recent operations logged. Select a sample or run a demo to begin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
