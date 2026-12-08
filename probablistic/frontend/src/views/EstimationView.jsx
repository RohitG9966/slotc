import React, { useState, useEffect } from 'react';
import { HelpCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import MetricCard from '../components/MetricCard';
import { estimateNoise } from '../services/api';

export default function EstimationView({ activeImage, onApplyThresholdToDenoising }) {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const runAnalysis = async () => {
    if (!activeImage?.image_base64) return;
    setIsAnalyzing(true);
    setErrorMsg('');
    try {
      const res = await estimateNoise({
        image_base64: activeImage.image_base64,
        sample_id: activeImage.id
      });
      setAnalysis(res);
    } catch (err) {
      setErrorMsg(err.message || 'Noise estimation failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (activeImage?.image_base64) {
      runAnalysis();
    }
  }, [activeImage]);

  const distributionData = analysis ? [
    { name: 'Gaussian', probability: analysis.distribution_probabilities?.['Gaussian'] || 0, fill: '#0d9488' },
    { name: 'Salt & Pepper', probability: analysis.distribution_probabilities?.['Salt & Pepper'] || 0, fill: '#f59e0b' },
    { name: 'Speckle', probability: analysis.distribution_probabilities?.['Speckle'] || 0, fill: '#0284c7' },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
              Module 2
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Probabilistic Noise Estimation & Thresholding
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Detect noise variance using Immerkaer Laplacian convolution and Median Absolute Deviation (MAD), classify noise distributions, and compute Gavish-Donoho optimal singular value cutoffs.
          </p>
        </div>

        <button
          onClick={runAnalysis}
          disabled={isAnalyzing}
          className="flex items-center space-x-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors shadow-2xs disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
          <span>Re-evaluate Image Noise</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
          {errorMsg}
        </div>
      )}

      {analysis && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard
              title="Estimated Variance (σ²)"
              value={analysis.estimated_variance}
              unit=""
              description="Laplacian subband variance"
              status="info"
            />
            <MetricCard
              title="Noise Std Dev (σ)"
              value={analysis.estimated_std}
              unit=""
              description="Immerkaer & MAD estimate"
              status="optimal"
            />
            <MetricCard
              title="Noise Level"
              value={analysis.noise_level}
              unit=""
              description={analysis.noise_level === 'Low' ? 'Clean diagnostic range' : 'Requires filtering'}
              status={analysis.noise_level === 'Low' ? 'good' : 'warning'}
            />
            <MetricCard
              title="Detected Distribution"
              value={analysis.detected_distribution}
              unit=""
              description={`Probability: ${analysis.distribution_probabilities?.[analysis.detected_distribution]}%`}
              status="good"
            />
            <MetricCard
              title="Gavish-Donoho Cutoff (τ)"
              value={analysis.recommended_threshold}
              unit=""
              description={`Recommended Rank: ${analysis.recommended_rank}`}
              status="optimal"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 tracking-tight">
                    Singular Value Spectrum (Scree Plot) & Optimal Cutoff (τ)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Singular values above τ = {analysis.recommended_threshold} represent genuine diagnostic signal
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-mono text-[10px] font-bold border border-teal-200">
                  Cutoff Rank: {analysis.recommended_rank}
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analysis.scree_data} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="index"
                      label={{ value: 'Singular Value Index (i)', position: 'insideBottom', offset: -4, fontSize: 10, fill: '#64748b' }}
                      tick={{ fontSize: 10, fill: '#64748b' }}
                    />
                    <YAxis
                      label={{ value: 'Magnitude (σ_i)', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#64748b' }}
                      tick={{ fontSize: 10, fill: '#64748b' }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const pt = payload[0].payload;
                          return (
                            <div className="bg-slate-900 text-white p-2.5 rounded-lg shadow-md text-[11px] space-y-1">
                              <p className="font-bold text-teal-400">Rank {pt.index}</p>
                              <p>Singular Value: {pt.singular_value}</p>
                              <p>Threshold (τ): {pt.threshold}</p>
                              <p className={pt.retained ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                                {pt.retained ? 'Preserved Signal' : 'Truncated Noise'}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <ReferenceLine
                      y={analysis.recommended_threshold}
                      label={{ value: `τ = ${analysis.recommended_threshold}`, position: 'top', fill: '#e11d48', fontSize: 10, fontWeight: 700 }}
                      stroke="#e11d48"
                      strokeDasharray="4 4"
                    />
                    <Line
                      type="monotone"
                      dataKey="singular_value"
                      stroke="#0d9488"
                      strokeWidth={2.5}
                      dot={{ r: 2, fill: '#0d9488' }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                    <span>Singular Values (σ_i)</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="w-2.5 h-0.5 bg-rose-600"></span>
                    <span>Gavish-Donoho Boundary</span>
                  </div>
                </div>
                <span className="font-mono text-teal-700 font-semibold">
                  Preserves {analysis.explanation?.energy_preserved_percent}% Energy
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-slate-800 tracking-tight">
                  Probabilistic Distribution Classification
                </h3>
                <p className="text-[11px] text-slate-500">
                  Statistical hypothesis test over spatial residuals & kurtosis
                </p>
              </div>

              <div className="space-y-3">
                {distributionData.map((dist) => (
                  <div key={dist.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{dist.name}</span>
                      <span className="font-mono font-bold text-slate-900">{dist.probability}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${dist.probability}%`, backgroundColor: dist.fill }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs space-y-1.5 font-mono">
                <div className="text-[11px] font-bold text-slate-700 font-sans uppercase tracking-wider mb-1">
                  Residual Diagnostic Test Metrics:
                </div>
                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>Residual Kurtosis:</span>
                  <span className="font-bold text-slate-800">{analysis.diagnostics?.kurtosis} (Gauss ref ≈ 0)</span>
                </div>
                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>Residual Skewness:</span>
                  <span className="font-bold text-slate-800">{analysis.diagnostics?.skewness}</span>
                </div>
                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>Speckle Multiplicative Corr:</span>
                  <span className="font-bold text-slate-800">{analysis.diagnostics?.speckle_correlation}</span>
                </div>
                <div className="flex justify-between text-slate-600 text-[11px]">
                  <span>Extreme Impulse Ratio:</span>
                  <span className="font-bold text-slate-800">{analysis.diagnostics?.extreme_pixel_ratio}%</span>
                </div>
              </div>

              <button
                onClick={() => onApplyThresholdToDenoising && onApplyThresholdToDenoising(analysis.recommended_rank)}
                className="w-full py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                <span>Apply Recommended Rank ({analysis.recommended_rank}) in Module 1</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-slate-800 tracking-tight">
                  Medical Scan Pixel Intensity Distribution
                </h3>
                <p className="text-[11px] text-slate-500">
                  Histogram across 32 discretized gray-level bins (0 to 255)
                </p>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.histogram_data} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="bin" tick={{ fontSize: 8, fill: '#64748b' }} interval={3} />
                    <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const pt = payload[0].payload;
                          return (
                            <div className="bg-slate-900 text-white p-2 rounded text-[11px]">
                              <p className="font-mono text-teal-400">Range: {pt.bin}</p>
                              <p>Voxel Count: {pt.count}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="count" fill="#0284c7" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-6 bg-gradient-to-br from-slate-900 to-teal-950 text-white rounded-xl p-5 shadow-2xs space-y-4">
              <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-teal-300 uppercase tracking-wider">
                    Mathematical Foundation
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    How the Gavish-Donoho Optimal Threshold is Computed
                  </p>
                </div>
                <HelpCircle className="w-4 h-4 text-teal-400" />
              </div>

              <div className="space-y-3 text-xs leading-relaxed text-slate-200">
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 font-mono text-center">
                  <span className="text-sm font-bold text-teal-300">
                    τ* = λ(β) · √n · σ
                  </span>
                </div>

                <div className="space-y-2 text-[11px]">
                  <p>
                    <strong>1. Aspect Ratio (β):</strong> For image matrix of dimensions {activeImage?.dimensions?.join('×')} px, β = min(m, n) / max(m, n) = <span className="text-teal-300 font-mono">{analysis.explanation?.aspect_ratio_beta}</span>.
                  </p>
                  <p>
                    <strong>2. Optimal Coefficient λ(β):</strong> Gavish & Donoho (2014) closed-form solution:
                    <br />
                    <span className="font-mono text-[10px] text-slate-300">
                      λ(β) = √(2(β+1) + (8β) / (β+1+√(β²+14β+1))) = <span className="text-teal-300">{analysis.explanation?.lambda_coefficient}</span>
                    </span>
                  </p>
                  <p>
                    <strong>3. Immerkaer Noise σ:</strong> Estimated standard deviation = <span className="text-teal-300 font-mono">{analysis.explanation?.noise_sigma}</span>.
                  </p>
                  <p>
                    <strong>4. Cutoff Verdict:</strong> All {analysis.explanation?.total_singular_values} singular values with σ_i &lt; {analysis.explanation?.optimal_threshold_tau} belong to the random Marchenko-Pastur noise bulk. Retaining the top <span className="text-teal-300 font-bold">{analysis.explanation?.recommended_rank}</span> singular values preserves <span className="text-teal-300 font-bold">{analysis.explanation?.energy_preserved_percent}%</span> of genuine diagnostic information.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
