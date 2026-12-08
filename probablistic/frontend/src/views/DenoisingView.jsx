import React, { useState, useEffect } from 'react';
import { UploadCloud, Sliders, RefreshCw, Download, Zap, AlertCircle } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import ImageCompareSlider from '../components/ImageCompareSlider';
import { simulateNoise, denoiseImage, uploadMedicalImage } from '../services/api';

export default function DenoisingView({ activeImage, setActiveImage, onNavigateToEstimation, initialRank }) {
  const [noiseType, setNoiseType] = useState('gaussian');
  const [gaussianSigma, setGaussianSigma] = useState(25);
  const [spAmount, setSpAmount] = useState(0.05);
  const [speckleVar, setSpeckleVar] = useState(0.04);

  const [rank, setRank] = useState(initialRank || 40);
  const [useAutoRank, setUseAutoRank] = useState(false);
  const [maxRank, setMaxRank] = useState(256);

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [originalImage, setOriginalImage] = useState(activeImage?.image_base64 || '');
  const [noisyImage, setNoisyImage] = useState(activeImage?.image_base64 || '');
  const [denoisedImage, setDenoisedImage] = useState('');

  const [metrics, setMetrics] = useState({
    psnr: null,
    ssim: null,
    mse: null,
    compression_ratio: null
  });

  useEffect(() => {
    if (initialRank) {
      setRank(initialRank);
      setUseAutoRank(false);
    }
  }, [initialRank]);

  useEffect(() => {
    if (activeImage?.image_base64) {
      setOriginalImage(activeImage.image_base64);
      setNoisyImage(activeImage.image_base64);
      setDenoisedImage('');
      setMetrics({ psnr: null, ssim: null, mse: null, compression_ratio: null });
      if (activeImage.dimensions?.[0]) {
        setMaxRank(Math.min(...activeImage.dimensions));
      }
    }
  }, [activeImage]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setIsProcessing(true);
    try {
      const res = await uploadMedicalImage(file, 'Custom');
      const imgData = {
        id: `custom_${Date.now()}`,
        title: file.name,
        modality: 'Custom Scan',
        dimensions: res.dimensions,
        image_base64: res.image_base64
      };
      setActiveImage(imgData);
      setOriginalImage(res.image_base64);
      setNoisyImage(res.image_base64);
      setDenoisedImage('');
      setMaxRank(Math.min(res.dimensions[0], res.dimensions[1]));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to upload medical scan');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyNoise = async () => {
    if (!originalImage) return;
    setIsProcessing(true);
    setErrorMsg('');
    try {
      const params = {};
      if (noiseType === 'gaussian') params.sigma = gaussianSigma;
      else if (noiseType === 'salt_and_pepper') params.amount = spAmount;
      else if (noiseType === 'speckle') params.variance = speckleVar;

      const res = await simulateNoise({
        image_base64: originalImage,
        noise_type: noiseType,
        params
      });
      setNoisyImage(res.noisy_base64);
      await handleDenoise(res.noisy_base64, false);
    } catch (err) {
      setErrorMsg(err.message || 'Noise simulation failed');
      setIsProcessing(false);
    }
  };

  const handleDenoise = async (targetNoisy = null, forceAuto = useAutoRank) => {
    const target = targetNoisy || noisyImage || originalImage;
    if (!target) return;
    setIsProcessing(true);
    setErrorMsg('');
    try {
      const res = await denoiseImage({
        image_base64: target,
        original_base64: originalImage,
        rank: forceAuto ? null : rank,
        use_auto_threshold: forceAuto,
        mode: 'hard'
      });
      setDenoisedImage(res.denoised_base64);
      setMetrics(res.metrics);
      if (forceAuto && res.details?.effective_rank) {
        setRank(res.details.effective_rank);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Denoising failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadDenoised = () => {
    if (!denoisedImage) return;
    const link = document.createElement('a');
    link.href = denoisedImage;
    link.download = `denoised_svd_rank${rank}_${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
              Module 1
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Medical Image Denoising via SVD
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Simulate realistic acquisition artifacts (Gaussian, Salt & Pepper, Speckle) and isolate anatomical signal via Low-Rank SVD matrix shrinkage.
          </p>
        </div>

        <label className="flex items-center space-x-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors shadow-2xs shrink-0">
          <UploadCloud className="w-4 h-4 text-teal-400" />
          <span>Upload Custom Scan (PNG/JPG)</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/tiff"
            className="hidden"
            onChange={handleFileUpload}
          />
        </label>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-800 tracking-tight">1. Noise Artifact Simulation</span>
              <span className="text-[10px] text-slate-400 font-mono">Modality-matched</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'gaussian', label: 'Gaussian', sub: 'MRI & CT thermal' },
                { id: 'salt_and_pepper', label: 'Salt & Pepper', sub: 'Sensor bit errors' },
                { id: 'speckle', label: 'Speckle', sub: 'Ultrasound backscatter' },
              ].map((n) => (
                <button
                  key={n.id}
                  onClick={() => setNoiseType(n.id)}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                    noiseType === n.id
                      ? 'border-teal-500 bg-teal-50/50 text-teal-900 shadow-2xs font-semibold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-slate-50/50'
                  }`}
                >
                  <div className="text-xs font-semibold">{n.label}</div>
                  <div className="text-[9px] text-slate-400 mt-0.5">{n.sub}</div>
                </button>
              ))}
            </div>

            {noiseType === 'gaussian' && (
              <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Standard Deviation (σ):</span>
                  <span className="font-mono font-bold text-teal-700">{gaussianSigma}</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="60"
                  step="1"
                  value={gaussianSigma}
                  onChange={(e) => setGaussianSigma(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Low (5)</span>
                  <span>Moderate (25)</span>
                  <span>Heavy (60)</span>
                </div>
              </div>
            )}

            {noiseType === 'salt_and_pepper' && (
              <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Impulse Density:</span>
                  <span className="font-mono font-bold text-teal-700">{(spAmount * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.25"
                  step="0.01"
                  value={spAmount}
                  onChange={(e) => setSpAmount(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>1%</span>
                  <span>10%</span>
                  <span>25%</span>
                </div>
              </div>
            )}

            {noiseType === 'speckle' && (
              <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Multiplicative Variance:</span>
                  <span className="font-mono font-bold text-teal-700">{speckleVar}</span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.15"
                  step="0.01"
                  value={speckleVar}
                  onChange={(e) => setSpeckleVar(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>0.01</span>
                  <span>0.08</span>
                  <span>0.15</span>
                </div>
              </div>
            )}

            <button
              onClick={handleApplyNoise}
              disabled={isProcessing}
              className="w-full py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
            >
              {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
              <span>Inject Noise & Trigger SVD</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-800 tracking-tight">2. Singular Value Truncation</span>
              <span className="text-[10px] text-slate-400 font-mono">A_k = U_k Σ_k V_k^T</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-cyan-50/60 border border-cyan-200">
              <div>
                <span className="text-xs font-semibold text-cyan-950 block">Gavish-Donoho Auto-Rank</span>
                <span className="text-[10px] text-cyan-700">Optimal threshold derived via Marchenko-Pastur limit</span>
              </div>
              <button
                onClick={() => {
                  setUseAutoRank(true);
                  handleDenoise(null, true);
                }}
                className="px-3 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
              >
                Auto Compute
              </button>
            </div>

            <div className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 font-medium">Reconstruction Rank (k):</span>
                <span className="font-mono font-bold text-teal-700">{rank} / {maxRank}</span>
              </div>
              <input
                type="range"
                min="5"
                max={Math.min(maxRank, 150)}
                step="1"
                value={rank}
                onChange={(e) => {
                  setUseAutoRank(false);
                  setRank(Number(e.target.value));
                }}
                className="w-full accent-teal-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Rank 5 (Ultra-low)</span>
                <span>Rank 40 (Optimal)</span>
                <span>Rank 150 (Dense)</span>
              </div>
            </div>

            <button
              onClick={() => handleDenoise(null, false)}
              disabled={isProcessing}
              className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
            >
              {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sliders className="w-3.5 h-3.5" />}
              <span>Apply SVD Filter (Rank {rank})</span>
            </button>
          </div>

          <div className="p-3 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl border border-teal-200 flex items-center justify-between text-xs">
            <div>
              <span className="font-semibold text-teal-900 block">Want automated variance detection?</span>
              <span className="text-[11px] text-teal-700">Module 2 computes the exact noise distribution and optimal threshold.</span>
            </div>
            <button
              onClick={onNavigateToEstimation}
              className="px-3 py-1.5 rounded-md bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 transition-colors shrink-0 ml-2 cursor-pointer"
            >
              Open Module 2
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <MetricCard
              title="PSNR"
              value={metrics.psnr ? `${metrics.psnr} dB` : '--'}
              description={metrics.psnr > 30 ? 'High Clinical Fidelity' : 'Quality Metric'}
              status={metrics.psnr > 30 ? 'good' : 'info'}
            />
            <MetricCard
              title="SSIM"
              value={metrics.ssim !== null ? metrics.ssim : '--'}
              description="Structural similarity (0 to 1)"
              status={metrics.ssim > 0.85 ? 'optimal' : 'info'}
            />
            <MetricCard
              title="MSE"
              value={metrics.mse !== null ? metrics.mse : '--'}
              description="Mean squared error"
              status={metrics.mse !== null && metrics.mse < 100 ? 'good' : 'warning'}
            />
          </div>

          {denoisedImage ? (
            <div className="space-y-4">
              <ImageCompareSlider
                leftImage={noisyImage}
                rightImage={denoisedImage}
                leftLabel={`Noisy (${noiseType})`}
                rightLabel={`SVD Denoised (k=${rank})`}
                onDownload={handleDownloadDenoised}
                title="Split Denoising Analysis"
              />

              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-slate-800">3-Way Diagnostic Review</span>
                  <button
                    onClick={handleDownloadDenoised}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 text-xs font-medium cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Denoised Scan</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5 text-center">
                    <div className="bg-slate-950 aspect-square rounded-lg overflow-hidden flex items-center justify-center p-1 border border-slate-200">
                      <img src={originalImage} alt="Original" className="max-w-full max-h-full object-contain" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-700 block">1. Original Clean</span>
                    <span className="text-[10px] text-slate-400 font-mono">Reference</span>
                  </div>
                  <div className="space-y-1.5 text-center">
                    <div className="bg-slate-950 aspect-square rounded-lg overflow-hidden flex items-center justify-center p-1 border border-slate-200">
                      <img src={noisyImage} alt="Noisy" className="max-w-full max-h-full object-contain" />
                    </div>
                    <span className="text-[11px] font-semibold text-rose-700 block">2. Simulated Noisy</span>
                    <span className="text-[10px] text-slate-400 font-mono">{noiseType}</span>
                  </div>
                  <div className="space-y-1.5 text-center">
                    <div className="bg-slate-950 aspect-square rounded-lg overflow-hidden flex items-center justify-center p-1 border border-teal-300 ring-2 ring-teal-500/10">
                      <img src={denoisedImage} alt="Denoised" className="max-w-full max-h-full object-contain" />
                    </div>
                    <span className="text-[11px] font-semibold text-teal-700 block">3. SVD Denoised</span>
                    <span className="text-[10px] text-teal-600 font-mono">Rank {rank} (PSNR: {metrics.psnr} dB)</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4 shadow-2xs">
              <div className="w-48 h-48 mx-auto bg-slate-950 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center p-2 shadow-inner">
                {originalImage ? (
                  <img src={originalImage} alt="Original Preview" className="max-w-full max-h-full object-contain" />
                ) : (
                  <span className="text-xs text-slate-500">No Image Loaded</span>
                )}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">Ready for Denoising Pipeline</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Click <strong>"Inject Noise & Trigger SVD"</strong> on the left to simulate noise and perform low-rank matrix shrinkage.
                </p>
              </div>
              <button
                onClick={handleApplyNoise}
                disabled={isProcessing}
                className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                Start Simulation & Denoise
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
