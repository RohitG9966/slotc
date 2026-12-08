import numpy as np
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from algorithms.metrics import calculate_psnr, calculate_all_metrics
from algorithms.noise_estimation import analyze_noise
from algorithms.svd_denoising import add_gaussian_noise, add_salt_and_pepper_noise, add_speckle_noise, denoise_image_svd
from algorithms.randomized_svd import reconstruct_image_rsvd, benchmark_svd_vs_rsvd, generate_rank_curve
from algorithms.sample_generator import generate_brain_mri, generate_chest_ct


def test_all():
    print("=== Running SVD & RSVD Medical Image Processing Verification Suite ===")

    mri = generate_brain_mri(256)
    ct = generate_chest_ct(256)
    assert mri.shape == (256, 256)
    assert ct.shape == (256, 256)
    print(f"[PASS] Generated MRI (min={mri.min()}, max={mri.max()}) and CT scans.")

    noisy_gauss = add_gaussian_noise(mri, mean=0, sigma=25)
    noisy_sp = add_salt_and_pepper_noise(mri, amount=0.05)
    noisy_speckle = add_speckle_noise(mri, variance=0.04)
    assert noisy_gauss.shape == mri.shape
    assert noisy_sp.shape == mri.shape
    assert noisy_speckle.shape == mri.shape
    psnr_gauss = calculate_psnr(mri, noisy_gauss)
    assert psnr_gauss < 30.0
    print(f"[PASS] Noise simulation (Gaussian PSNR={psnr_gauss:.2f} dB).")

    analysis = analyze_noise(noisy_gauss)
    est_std = analysis["estimated_std"]
    assert abs(est_std - 25.0) < 8.0, f"Estimation deviated: {est_std}"
    assert analysis["detected_distribution"] == "Gaussian"
    print(f"[PASS] Noise estimation (sigma={est_std:.2f}, dist={analysis['detected_distribution']}).")

    denoised, _ = denoise_image_svd(noisy_gauss, rank=40)
    metrics = calculate_all_metrics(mri, denoised, rank=40)
    assert metrics["psnr"] > psnr_gauss
    print(f"[PASS] SVD Denoising (PSNR improved {psnr_gauss:.2f} -> {metrics['psnr']:.2f} dB).")

    rsvd_recon, rsvd_time = reconstruct_image_rsvd(mri, rank=40, oversample=10, power_iter=2)
    rsvd_metrics = calculate_all_metrics(mri, rsvd_recon, rank=40, time_ms=rsvd_time)
    assert rsvd_metrics["psnr"] > 30.0
    print(f"[PASS] RSVD reconstruction (PSNR={rsvd_metrics['psnr']:.2f} dB, time={rsvd_time:.2f} ms).")

    bench = benchmark_svd_vs_rsvd(mri, mri, rank=30, oversample=8, power_iter=1)
    print(f"[PASS] Benchmark SVD vs RSVD (speedup={bench['speedup_ratio']}x).")

    curve = generate_rank_curve(mri, mri, ranks=[10, 30, 60, 100])
    assert len(curve) == 4
    assert curve[-1]["psnr"] >= curve[0]["psnr"]
    print("[PASS] Rank-Quality curve verified.")
    print("SUCCESS: ALL 7 TESTS PASSED!")


if __name__ == "__main__":
    test_all()
