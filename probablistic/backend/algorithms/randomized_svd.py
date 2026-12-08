import numpy as np
import scipy.linalg
import time
from typing import Tuple, Dict, Any, List
from .metrics import calculate_all_metrics


def randomized_range_finder(A: np.ndarray, size: int, n_iter: int = 2) -> np.ndarray:
    """
    Computes an orthonormal matrix Q whose columns span the approximate range of A
    using Halko, Martinsson, Tropp (2011) randomized subspace power iterations.
    """
    _, n = A.shape
    Omega = np.random.normal(0, 1, size=(n, size))
    Y = np.dot(A, Omega)

    for _ in range(n_iter):
        Q_temp, _ = scipy.linalg.qr(Y, mode='economic')
        Y = np.dot(A, np.dot(A.T, Q_temp))

    Q, _ = scipy.linalg.qr(Y, mode='economic')
    return Q


def randomized_svd_matrix(A: np.ndarray, n_components: int, n_oversamples: int = 10, n_iter: int = 2) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Randomized SVD for a 2D matrix A."""
    m, n = A.shape
    l = min(n_components + n_oversamples, min(m, n))

    Q = randomized_range_finder(A, size=l, n_iter=n_iter)
    B = np.dot(Q.T, A)
    U_tilde, s, Vt = scipy.linalg.svd(B, full_matrices=False)
    U = np.dot(Q, U_tilde)

    k = min(n_components, len(s))
    return U[:, :k], s[:k], Vt[:k, :]


def reconstruct_channel_rsvd(channel: np.ndarray, rank: int, oversample: int = 10, power_iter: int = 2) -> np.ndarray:
    """Reconstruct a single image channel using Randomized SVD."""
    U, s, Vt = randomized_svd_matrix(channel.astype(np.float64), n_components=rank, n_oversamples=oversample, n_iter=power_iter)
    recon = np.dot(U, np.dot(np.diag(s), Vt))
    return np.clip(recon, 0, 255).astype(np.uint8)


def reconstruct_image_rsvd(
    image: np.ndarray,
    rank: int,
    oversample: int = 10,
    power_iter: int = 2
) -> Tuple[np.ndarray, float]:
    """Reconstruct medical image using Randomized SVD."""
    start_time = time.perf_counter()

    if image.ndim == 2:
        reconstructed = reconstruct_channel_rsvd(image, rank, oversample, power_iter)
    else:
        recon_channels = []
        num_channels = min(3, image.shape[2])
        for c in range(num_channels):
            recon_c = reconstruct_channel_rsvd(image[:, :, c], rank, oversample, power_iter)
            recon_channels.append(recon_c)
        reconstructed = np.stack(recon_channels, axis=2)

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    return reconstructed, elapsed_ms


def reconstruct_image_standard_svd(image: np.ndarray, rank: int) -> Tuple[np.ndarray, float]:
    """Reconstruct image using standard deterministic SVD."""
    start_time = time.perf_counter()

    def recon_2d(mat: np.ndarray) -> np.ndarray:
        U, s, Vt = np.linalg.svd(mat.astype(np.float64), full_matrices=False)
        k = min(rank, len(s))
        rec = np.dot(U[:, :k], np.dot(np.diag(s[:k]), Vt[:k, :]))
        return np.clip(rec, 0, 255).astype(np.uint8)

    if image.ndim == 2:
        reconstructed = recon_2d(image)
    else:
        recon_channels = [recon_2d(image[:, :, c]) for c in range(min(3, image.shape[2]))]
        reconstructed = np.stack(recon_channels, axis=2)

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    return reconstructed, elapsed_ms


def benchmark_svd_vs_rsvd(
    original: np.ndarray,
    target_image: np.ndarray,
    rank: int,
    oversample: int = 10,
    power_iter: int = 2
) -> Dict[str, Any]:
    """Benchmark Deterministic SVD vs Randomized SVD side-by-side."""
    svd_recon, svd_time = reconstruct_image_standard_svd(target_image, rank)
    svd_metrics = calculate_all_metrics(original, svd_recon, rank=rank, time_ms=svd_time)

    rsvd_recon, rsvd_time = reconstruct_image_rsvd(target_image, rank, oversample, power_iter)
    rsvd_metrics = calculate_all_metrics(original, rsvd_recon, rank=rank, time_ms=rsvd_time)

    speedup = round(svd_time / max(rsvd_time, 0.001), 2)

    return {
        "svd": {
            "image": svd_recon,
            "metrics": svd_metrics,
            "time_ms": round(svd_time, 2)
        },
        "rsvd": {
            "image": rsvd_recon,
            "metrics": rsvd_metrics,
            "time_ms": round(rsvd_time, 2)
        },
        "speedup_ratio": speedup,
        "parameters": {
            "rank": rank,
            "oversample": oversample,
            "power_iter": power_iter
        }
    }


def generate_rank_curve(
    original: np.ndarray,
    target_image: np.ndarray,
    ranks: List[int] = None,
    oversample: int = 8,
    power_iter: int = 1
) -> List[Dict[str, Any]]:
    """Generate rank vs quality curve (PSNR and SSIM) across varying ranks."""
    m, n = target_image.shape[:2]
    max_rank = min(m, n)

    if ranks is None:
        steps = [5, 10, 20, 35, 50, 75, 100, 150, 200]
        ranks = [r for r in steps if r <= max_rank]
        if max_rank not in ranks:
            ranks.append(max_rank)
    else:
        ranks = [r for r in ranks if r <= max_rank]

    curve_data = []
    for r in ranks:
        rsvd_img, rsvd_time = reconstruct_image_rsvd(target_image, r, oversample, power_iter)
        metrics = calculate_all_metrics(original, rsvd_img, rank=r, time_ms=rsvd_time)
        curve_data.append({
            "rank": r,
            "psnr": metrics["psnr"],
            "ssim": metrics["ssim"],
            "mse": metrics["mse"],
            "compression_ratio": metrics["compression_ratio"],
            "time_ms": metrics["execution_time_ms"]
        })

    return curve_data
