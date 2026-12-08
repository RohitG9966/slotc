import numpy as np
import scipy.signal
import scipy.stats
from typing import Dict, Any, Tuple


def immerkaer_noise_variance(img_gray: np.ndarray) -> Tuple[float, float]:
    """
    Immerkaer (1996) fast and robust noise variance estimator using a 3x3 Laplacian mask.
    """
    h, w = img_gray.shape
    if h < 3 or w < 3:
        return 0.0, 0.0

    mask = np.array([[1, -2, 1],
                     [-2, 4, -2],
                     [1, -2, 1]], dtype=np.float64)

    conv = scipy.signal.convolve2d(img_gray.astype(np.float64), mask, mode='valid')
    sum_abs = np.sum(np.abs(conv))
    sigma = np.sqrt(np.pi / 2.0) * (1.0 / (6.0 * (w - 2) * (h - 2))) * sum_abs
    variance = float(sigma ** 2)
    return float(variance), float(sigma)


def mad_noise_std(img_gray: np.ndarray) -> float:
    """
    Median Absolute Deviation (MAD) robust noise estimation on high-frequency residuals.
    """
    laplacian = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]], dtype=np.float64)
    residuals = scipy.signal.convolve2d(img_gray.astype(np.float64), laplacian, mode='valid')
    med = np.median(residuals)
    mad = np.median(np.abs(residuals - med))
    sigma = mad / (0.6745 * np.sqrt(12))
    return float(sigma)


def classify_noise_distribution(img_gray: np.ndarray, estimated_sigma: float) -> Tuple[str, Dict[str, float], Dict[str, Any]]:
    """
    Probabilistic noise distribution classifier for Gaussian, Salt & Pepper, and Speckle.
    """
    img_f = img_gray.astype(np.float64)
    h, w = img_f.shape

    med_filtered = scipy.signal.medfilt2d(img_gray, kernel_size=3)
    impulse_salt = (img_gray >= 250) & ((img_f - med_filtered.astype(np.float64)) > 40)
    impulse_pepper = (img_gray <= 5) & ((med_filtered.astype(np.float64) - img_f) > 40)
    sp_count = np.sum(impulse_salt) + np.sum(impulse_pepper)
    sp_ratio = float(sp_count / (h * w))

    mask = np.array([[0, -1, 0], [-1, 4, -1], [0, -1, 0]], dtype=np.float64)
    res = scipy.signal.convolve2d(img_f, mask, mode='valid').flatten()
    kurtosis_val = float(scipy.stats.kurtosis(res))
    skewness_val = float(scipy.stats.skew(res))

    block_size = 8
    means = []
    stds = []
    for r in range(0, h - block_size + 1, block_size):
        for c in range(0, w - block_size + 1, block_size):
            patch = img_f[r:r + block_size, c:c + block_size]
            p_mean = np.mean(patch)
            p_std = np.std(patch)
            if p_mean > 15:
                means.append(p_mean)
                stds.append(p_std)

    if len(means) > 10:
        speckle_corr, _ = scipy.stats.pearsonr(means, stds)
        speckle_corr = max(0.0, float(speckle_corr) if not np.isnan(speckle_corr) else 0.0)
    else:
        speckle_corr = 0.0

    sp_score = max(0.01, (sp_ratio * 30.0) + (max(0.0, kurtosis_val - 3.0) * 0.15))
    if sp_ratio > 0.03:
        sp_score += 2.0

    speckle_score = max(0.01, speckle_corr * 2.2)

    kurt_penalty = abs(kurtosis_val)
    skew_penalty = abs(skewness_val)
    gaussian_score = max(0.1, 3.5 - (0.4 * kurt_penalty) - (0.6 * skew_penalty))

    if estimated_sigma < 5.0 and sp_ratio < 0.005:
        gaussian_score += 2.0

    total_score = gaussian_score + sp_score + speckle_score
    prob_gaussian = round((gaussian_score / total_score) * 100, 1)
    prob_sp = round((sp_score / total_score) * 100, 1)
    prob_speckle = round((speckle_score / total_score) * 100, 1)

    probs = {"Gaussian": prob_gaussian, "Salt & Pepper": prob_sp, "Speckle": prob_speckle}
    detected_distribution = max(probs, key=probs.get)

    diagnostic_details = {
        "kurtosis": round(kurtosis_val, 2),
        "skewness": round(skewness_val, 2),
        "extreme_pixel_ratio": round(sp_ratio * 100, 2),
        "speckle_correlation": round(speckle_corr, 2)
    }

    return detected_distribution, probs, diagnostic_details


def gavish_donoho_optimal_threshold(m: int, n: int, sigma: float) -> Tuple[float, float]:
    """
    Gavish and Donoho (2014) Optimal Hard Threshold for Singular Values.
    """
    min_dim = min(m, n)
    max_dim = max(m, n)
    beta = min_dim / max_dim

    term1 = 2.0 * (beta + 1.0)
    term2 = (8.0 * beta) / (beta + 1.0 + np.sqrt(beta ** 2 + 14.0 * beta + 1.0))
    lambda_star = np.sqrt(term1 + term2)

    tau = lambda_star * np.sqrt(max_dim) * sigma
    return float(tau), float(lambda_star)


def analyze_noise(image: np.ndarray) -> Dict[str, Any]:
    """
    Complete probabilistic noise analysis suite.
    """
    if image.ndim == 3:
        img_gray = (0.2989 * image[:, :, 0] + 0.5870 * image[:, :, 1] + 0.1140 * image[:, :, 2]).astype(np.uint8)
    else:
        img_gray = image.copy()

    m, n = img_gray.shape

    _, std_imm = immerkaer_noise_variance(img_gray)
    std_mad = mad_noise_std(img_gray)

    estimated_std = float(round((std_imm * 0.6 + std_mad * 0.4), 2))
    estimated_variance = float(round(estimated_std ** 2, 2))

    if estimated_std < 10.0:
        noise_level = "Low"
        noise_level_color = "emerald"
    elif estimated_std < 25.0:
        noise_level = "Medium"
        noise_level_color = "amber"
    else:
        noise_level = "High"
        noise_level_color = "rose"

    detected_dist, dist_probs, diagnostics = classify_noise_distribution(img_gray, estimated_std)
    tau, lambda_star = gavish_donoho_optimal_threshold(m, n, estimated_std)

    _, s, _ = np.linalg.svd(img_gray.astype(np.float64), full_matrices=False)

    sig_above_tau = np.sum(s > tau)
    recommended_rank = int(np.clip(sig_above_tau, 5, min(m, n)))

    num_samples = min(50, len(s))
    indices = np.linspace(0, len(s) - 1, num_samples, dtype=int)
    scree_data = [
        {
            "index": int(i + 1),
            "singular_value": float(round(s[i], 1)),
            "threshold": float(round(tau, 1)),
            "retained": bool(s[i] >= tau)
        }
        for i in indices
    ]

    hist, bin_edges = np.histogram(img_gray, bins=32, range=(0, 256))
    histogram_data = [
        {
            "bin": f"{int(bin_edges[i])}-{int(bin_edges[i + 1])}",
            "count": int(hist[i])
        }
        for i in range(len(hist))
    ]

    explanation = {
        "formula": "τ = λ(β) · √n · σ",
        "aspect_ratio_beta": round(min(m, n) / max(m, n), 3),
        "lambda_coefficient": round(lambda_star, 3),
        "noise_sigma": estimated_std,
        "optimal_threshold_tau": round(tau, 2),
        "recommended_rank": recommended_rank,
        "total_singular_values": len(s),
        "energy_preserved_percent": round(float(np.sum(s[:recommended_rank] ** 2) / np.sum(s ** 2) * 100), 2)
    }

    return {
        "estimated_variance": estimated_variance,
        "estimated_std": estimated_std,
        "noise_level": noise_level,
        "noise_level_color": noise_level_color,
        "detected_distribution": detected_dist,
        "distribution_probabilities": dist_probs,
        "recommended_threshold": round(tau, 2),
        "recommended_rank": recommended_rank,
        "scree_data": scree_data,
        "histogram_data": histogram_data,
        "diagnostics": diagnostics,
        "explanation": explanation
    }
