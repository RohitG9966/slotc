import numpy as np
from skimage.metrics import structural_similarity as ssim


def calculate_mse(original: np.ndarray, reconstructed: np.ndarray) -> float:
    """Calculate Mean Squared Error between two images."""
    orig_f = original.astype(np.float64)
    rec_f = reconstructed.astype(np.float64)
    mse = np.mean((orig_f - rec_f) ** 2)
    return float(mse)


def calculate_psnr(original: np.ndarray, reconstructed: np.ndarray) -> float:
    """Calculate Peak Signal-to-Noise Ratio in decibels (dB)."""
    mse = calculate_mse(original, reconstructed)
    if mse == 0:
        return 100.0
    max_pixel = 255.0
    psnr = 10.0 * np.log10((max_pixel ** 2) / mse)
    return float(round(psnr, 2))


def calculate_ssim(original: np.ndarray, reconstructed: np.ndarray) -> float:
    """Calculate Structural Similarity Index (SSIM) in range [-1, 1]."""
    if original.ndim == 3 and original.shape[2] == 3:
        score = ssim(original, reconstructed, channel_axis=2, data_range=255.0)
    else:
        score = ssim(original, reconstructed, data_range=255.0)
    return float(round(score, 4))


def calculate_compression_ratio(shape: tuple, rank: int) -> float:
    """
    Calculate theoretical compression ratio of low-rank SVD:
    Uncompressed entries = m * n
    Low-rank entries = k * (m + n + 1)
    """
    m, n = shape[:2]
    original_entries = m * n
    compressed_entries = rank * (m + n + 1)
    if compressed_entries <= 0:
        return 1.0
    ratio = original_entries / compressed_entries
    return float(round(ratio, 2))


def calculate_all_metrics(original: np.ndarray, reconstructed: np.ndarray, rank: int = None, time_ms: float = None) -> dict:
    """Compute complete suite of image quality and reconstruction metrics."""
    mse = calculate_mse(original, reconstructed)
    psnr = calculate_psnr(original, reconstructed)
    ssim_val = calculate_ssim(original, reconstructed)

    metrics = {
        "mse": float(round(mse, 2)),
        "psnr": psnr,
        "ssim": ssim_val,
    }

    if rank is not None:
        metrics["rank"] = rank
        metrics["compression_ratio"] = calculate_compression_ratio(original.shape, rank)

    if time_ms is not None:
        metrics["execution_time_ms"] = float(round(time_ms, 2))

    return metrics
