import React, { useState, useEffect } from 'react';
import { Zap, Download, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import MetricCard from '../components/MetricCard';
import { reconstructRSVD, fetchRankCurve } from '../services/api';

export default function RSVDView({ activeImage }) {
  const [rank, setRank] = useState(30);
  const [oversample, setOversample] = useState(10);
  const [powerIter, setPowerIter] = useState(2);

  const [benchmarkResult, setBenchmarkResult] = useState(null);
  const [rankCurve, setRankCurve] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGeneratingCurve, setIsGeneratingCurve] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleReconstruct = async (customRank = rank) => {
    if (!activeImage?.image_base64) return;
    setIsProcessing(true);
    setErrorMsg('');
    try {
      const res = await reconstructRSVD({
        image_base64: activeImage.image_base64,
        sample_id: activeImage.id,
        rank: customRank,
        oversample,
        power_iter: powerIter,
      });
      setBenchmarkResult(res);
    } catch (err) {
      setErrorMsg(err.message || 'RSVD reconstruction failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateCurve = async () => {
    if (!activeImage?.image_base64) return;
    setIsGeneratingCurve(true);
    setErrorMsg('');
    try {
      const res = await fetchRankCurve({
        image_base64: activeImage.image_base64,
        sample_id: activeImage.id,
        ranks: [5, 10, 20, 35, 50, 75, 100, 150],
        oversample,
        power_iter: powerIter,
      });
      setRankCurve(res.curve);
    } catch (err) {
      setErrorMsg(err.message || 'Rank curve generation failed');
    } finally {
      setIsGeneratingCurve(false);
    }
  };

  useEffect(() => {
    if (activeImage?.image_base64) {
      handleReconstruct(rank);
      handleGenerateCurve();
    }
  }, [activeImage]);

  const handleDownload = () => {
    if (!benchmarkResult?.rsvd?.image_base64) return;
    const link = document.createElement('a');
    link.href = benchmarkResult.rsvd.image_base64;
    link.download = `rsvd_reconstructed_k${rank}_p${oversample}_q${powerIter}_${Date.now()}.png`;
    link.click();
  };

  const rsvdMetrics = benchmarkResult?.rsvd?.metrics || {};
  const svdMetrics = benchmarkResult?.svd?.metrics || {};

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
              Module 3
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Randomized SVD & Diagnostic Reconstruction
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Accelerated low-rank matrix decomposition via randomized subspace embeddings (Halko-Martinsson-Tropp algorithm) with power iterations and oversampling.
          </p>
        </div>

        <button
          onClick={handleDownload}
          disabled={!benchmarkResult}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors shadow-2xs disabled:opacity-50 shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-teal-400" />
          <span>Export Reconstructed Scan</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 tracking-tight">RSVD Hyperparameters</span>
              <span className="text-[10px] text-slate-400 font-mono">Halko et al. 2011</span>
            </div>

            <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 font-medium">Target Rank (k):</span>
                <span className="font-mono font-bold text-teal-700">{rank}</span>
              </div>
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={rank}
                onChange={(e) => setRank(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Rank 5</span>
                <span>Rank 30 (Fast)</span>
                <span>Rank 120 (Fidelity)</span>
              </div>
            </div>

            <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 font-medium">Oversampling (p):</span>
                <span className="font-mono font-bold text-teal-700">{oversample}</span>
              </div>
              <input
                type="range"
                min="2"
                max="20"
                step="1"
                value={oversample}
                onChange={(e) => setOversample(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <p className="text-[10px] text-slate-400">
                Extra random test vectors drawn (sample size l = k + p = {rank + oversample}).
              </p>
            </div>

            <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 font-medium">Subspace Power Iterations (q):</span>
                <span className="font-mono font-bold text-teal-700">{powerIter}</span>
              </div>
              <div className="grid grid-cols-4 gap-2 pt-1">
                {[0, 1, 2, 3].map((qVal) => (
                  <button
                    key={qVal}
                    onClick={() => setPowerIter(qVal)}
                    className={`py-1.5 rounded text-xs font-mono font-bold cursor-pointer transition-colors border ${
                      powerIter === qVal
                        ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    q={qVal}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400">
                Separates dominant singular values by evaluating (A A^T)^q A.
              </p>
            </div>

            <button
              onClick={() => handleReconstruct()}
              disabled={isProcessing}
              className="w-full py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>Reconstruct via RSVD (Rank {rank})</span>
            </button>
          </div>

          <div className="bg-gradient-to-br from-teal-900 to-slate-900 text-white rounded-xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center space-x-2 text-teal-300 font-bold text-xs uppercase tracking-wider">
              <Zap className="w-4 h-4" />
              <span>RSVD Computational Complexity</span>
            </div>
            <div className="space-y-2 text-xs leading-relaxed text-slate-200">
              <div className="flex justify-between border-b border-white/10 pb-1.5">
                <span className="text-slate-300">Deterministic SVD:</span>
                <span className="font-mono font-semibold text-rose-300">O(m · n · min(m, n))</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-1.5">
                <span className="text-slate-300">Randomized SVD:</span>
                <span className="font-mono font-semibold text-teal-300">O(m · n · log(k) + (m+n)k²)</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-300">Measured Speedup:</span>
                <span className="font-mono font-bold text-amber-300 text-sm">
                  {benchmarkResult?.speedup_ratio ? `${benchmarkResult.speedup_ratio}x faster` : '--'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <MetricCard
              title="RSVD PSNR"
              value={rsvdMetrics.psnr ? `${rsvdMetrics.psnr} dB` : '--'}
              description={svdMetrics.psnr ? `SVD: ${svdMetrics.psnr} dB` : ''}
              status="good"
            />
            <MetricCard
              title="RSVD SSIM"
              value={rsvdMetrics.ssim !== undefined ? rsvdMetrics.ssim : '--'}
              description={svdMetrics.ssim ? `SVD: ${svdMetrics.ssim}` : ''}
              status="optimal"
            />
            <MetricCard
              title="Compression"
              value={rsvdMetrics.compression_ratio ? `${rsvdMetrics.compression_ratio}x` : '--'}
              description={`Rank ${rank} compact matrix`}
              status="info"
            />
            <MetricCard
              title="Compute Time"
              value={benchmarkResult?.rsvd?.time_ms ? `${benchmarkResult.rsvd.time_ms} ms` : '--'}
              description={`SVD: ${benchmarkResult?.svd?.time_ms || '--'} ms`}
              status="good"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-800 tracking-tight">
                  4-Way Modality Diagnostic Comparison
                </h3>
                <p className="text-[11px] text-slate-500">
                  Compare Original reference against SVD and Randomized SVD reconstructions
                </p>
              </div>
              <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-mono text-[10px] font-bold border border-teal-200">
                k = {rank}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1.5 text-center">
                <div className="bg-slate-950 aspect-square rounded-lg overflow-hidden flex items-center justify-center p-1 border border-slate-200">
                  <img
                    src={activeImage?.image_base64}
                    alt="Original Reference"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <span className="text-[11px] font-semibold text-slate-700 block">1. Original Scan</span>
                <span className="text-[10px] text-slate-400 font-mono">Ground Truth</span>
              </div>

              <div className="space-y-1.5 text-center">
                <div className="bg-slate-950 aspect-square rounded-lg overflow-hidden flex items-center justify-center p-1 border border-slate-200">
                  <img
                    src={activeImage?.image_base64}
                    alt="Target Image"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <span className="text-[11px] font-semibold text-slate-700 block">2. Input Scan</span>
                <span className="text-[10px] text-slate-400 font-mono">{activeImage?.modality || 'Medical'}</span>
              </div>

              <div className="space-y-1.5 text-center">
                <div className="bg-slate-950 aspect-square rounded-lg overflow-hidden flex items-center justify-center p-1 border border-slate-200">
                  {benchmarkResult?.svd?.image_base64 ? (
                    <img
                      src={benchmarkResult.svd.image_base64}
                      alt="Deterministic SVD"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-[10px] text-slate-500">Processing...</span>
                  )}
                </div>
                <span className="text-[11px] font-semibold text-sky-800 block">3. Standard SVD</span>
                <span className="text-[10px] text-sky-600 font-mono">
                  {benchmarkResult?.svd?.time_ms} ms • {svdMetrics.psnr} dB
                </span>
              </div>

              <div className="space-y-1.5 text-center">
                <div className="bg-slate-950 aspect-square rounded-lg overflow-hidden flex items-center justify-center p-1 border border-teal-400 ring-2 ring-teal-500/20 shadow-xs">
                  {benchmarkResult?.rsvd?.image_base64 ? (
                    <img
                      src={benchmarkResult.rsvd.image_base64}
                      alt="Randomized SVD"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="text-[10px] text-slate-500">Processing...</span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-teal-800 block">4. Randomized SVD</span>
                <span className="text-[10px] text-teal-600 font-mono font-semibold">
                  {benchmarkResult?.rsvd?.time_ms} ms • {rsvdMetrics.psnr} dB
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-800 tracking-tight">
                  Reconstruction Quality Curve (Rank vs PSNR & SSIM)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Pareto frontier illustrating diagnostic fidelity gains across low-rank approximations
                </p>
              </div>
              <button
                onClick={handleGenerateCurve}
                disabled={isGeneratingCurve}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer transition-colors"
              >
                {isGeneratingCurve ? 'Calculating...' : 'Recalculate Curve'}
              </button>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rankCurve} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="rank"
                    label={{ value: 'Reconstruction Rank (k)', position: 'insideBottom', offset: -4, fontSize: 10, fill: '#64748b' }}
                    tick={{ fontSize: 10, fill: '#64748b' }}
                  />
                  <YAxis
                    yAxisId="left"
                    label={{ value: 'PSNR (dB)', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#0d9488' }}
                    tick={{ fontSize: 10, fill: '#0d9488' }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0.5, 1.0]}
                    label={{ value: 'SSIM (0-1)', angle: 90, position: 'insideRight', fontSize: 10, fill: '#0284c7' }}
                    tick={{ fontSize: 10, fill: '#0284c7' }}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const pt = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-2.5 rounded-lg shadow-md text-[11px] space-y-1">
                            <p className="font-bold text-teal-400">Rank {pt.rank}</p>
                            <p>PSNR: {pt.psnr} dB</p>
                            <p>SSIM: {pt.ssim}</p>
                            <p>Compression Ratio: {pt.compression_ratio}x</p>
                            <p>Compute Time: {pt.time_ms} ms</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="psnr"
                    name="PSNR (dB)"
                    stroke="#0d9488"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="ssim"
                    name="SSIM Score"
                    stroke="#0284c7"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
