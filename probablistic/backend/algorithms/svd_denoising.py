import numpy as np
import time
from typing import Tuple, Dict, Any, Optional
from .noise_estimation import gavish_donoho_optimal_threshold


def add_gaussian_noise(image: np.ndarray, mean: float = 0.0, sigma: float = 25.0) -> np.ndarray:
    """Add additive zero-mean Gaussian noise N(mean, sigma^2) to medical image."""
    gauss = np.random.normal(mean, sigma, image.shape)
    noisy = image.astype(np.float64) + gauss
    return np.clip(noisy, 0, 255).astype(np.uint8)


def add_salt_and_pepper_noise(image: np.ndarray, amount: float = 0.05, s_vs_p: float = 0.5) -> np.ndarray:
    """Add impulsive Salt & Pepper noise to medical image."""
    noisy = image.copy()
    num_salt = np.ceil(amount * image.size * s_vs_p)
    num_pepper = np.ceil(amount * image.size * (1.0 - s_vs_p))

    coords = [np.random.randint(0, i, int(num_salt)) for i in image.shape]
    noisy[tuple(coords)] = 255

    coords = [np.random.randint(0, i, int(num_pepper)) for i in image.shape]
    noisy[tuple(coords)] = 0
    return noisy


def add_speckle_noise(image: np.ndarray, variance: float = 0.04) -> np.ndarray:
    """Add multiplicative speckle noise characteristic of ultrasound imaging."""
    img_f = image.astype(np.float64)
    noise = np.random.normal(0, np.sqrt(variance), image.shape)
    noisy = img_f + img_f * noise
    return np.clip(noisy, 0, 255).astype(np.uint8)


def apply_simulated_noise(image: np.ndarray, noise_type: str, params: Dict[str, Any]) -> np.ndarray:
    """Dispatcher to simulate noise on medical scans."""
    noise_type_lower = noise_type.lower()
    if "gaussian" in noise_type_lower:
        mean = float(params.get("mean", 0.0))
        sigma = float(params.get("sigma", 25.0))
        return add_gaussian_noise(image, mean, sigma)
    elif "salt" in noise_type_lower or "pepper" in noise_type_lower or "s&p" in noise_type_lower:
        amount = float(params.get("amount", 0.05))
        s_vs_p = float(params.get("s_vs_p", 0.5))
        return add_salt_and_pepper_noise(image, amount, s_vs_p)
    elif "speckle" in noise_type_lower:
        variance = float(params.get("variance", 0.04))
        return add_speckle_noise(image, variance)
    return add_gaussian_noise(image, 0.0, 15.0)


def denoise_channel_svd(channel: np.ndarray, rank: Optional[int] = None, threshold: Optional[float] = None, mode: str = "hard") -> Tuple[np.ndarray, int, np.ndarray]:
    """Denoise a 2D matrix channel via Singular Value Decomposition."""
    U, s, Vt = np.linalg.svd(channel.astype(np.float64), full_matrices=False)
    total_ranks = len(s)

    if threshold is not None:
        if mode == "soft":
            s_processed = np.maximum(0, s - threshold)
        else:
            s_processed = s.copy()
            s_processed[s_processed < threshold] = 0.0
        effective_rank = int(np.count_nonzero(s_processed))
    elif rank is not None:
        k = int(np.clip(rank, 1, total_ranks))
        s_processed = np.zeros_like(s)
        s_processed[:k] = s[:k]
        effective_rank = k
    else:
        cum_energy = np.cumsum(s ** 2) / np.sum(s ** 2)
        effective_rank = int(np.searchsorted(cum_energy, 0.90) + 1)
        s_processed = np.zeros_like(s)
        s_processed[:effective_rank] = s[:effective_rank]

    reconstructed = np.dot(U, np.dot(np.diag(s_processed), Vt))
    reconstructed = np.clip(reconstructed, 0, 255).astype(np.uint8)
    return reconstructed, effective_rank, s


def denoise_image_svd(
    image: np.ndarray,
    rank: Optional[int] = None,
    use_auto_threshold: bool = False,
    estimated_sigma: Optional[float] = None,
    mode: str = "hard"
) -> Tuple[np.ndarray, Dict[str, Any]]:
    """Denoise grayscale or RGB medical image via SVD."""
    start_time = time.perf_counter()
    m, n = image.shape[:2]

    threshold = None
    if use_auto_threshold:
        sigma = estimated_sigma if estimated_sigma is not None and estimated_sigma > 0 else 15.0
        threshold, _ = gavish_donoho_optimal_threshold(m, n, sigma)

    if image.ndim == 2:
        denoised, eff_rank, s_vals = denoise_channel_svd(image, rank=rank, threshold=threshold, mode=mode)
    else:
        channels_denoised = []
        eff_ranks = []
        s_vals_list = []
        num_channels = min(3, image.shape[2])
        for c in range(num_channels):
            den_c, r_c, s_c = denoise_channel_svd(image[:, :, c], rank=rank, threshold=threshold, mode=mode)
            channels_denoised.append(den_c)
            eff_ranks.append(r_c)
            s_vals_list.append(s_c)
        denoised = np.stack(channels_denoised, axis=2)
        eff_rank = int(np.mean(eff_ranks))
        s_vals = s_vals_list[0]

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0

    details = {
        "effective_rank": eff_rank,
        "max_rank": min(m, n),
        "execution_time_ms": round(elapsed_ms, 2),
        "threshold_used": round(threshold, 2) if threshold is not None else None,
        "mode": mode,
        "singular_values_count": len(s_vals)
    }
    return denoised, details
