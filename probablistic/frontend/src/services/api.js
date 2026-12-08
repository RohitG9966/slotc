const API_BASE = '/api';

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function fetchSamples() {
  const res = await fetch(`${API_BASE}/samples`);
  if (!res.ok) throw new Error('Failed to fetch sample images');
  return res.json();
}

export async function uploadMedicalImage(file, modality = 'MRI') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('modality', modality);

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
    throw new Error(err.detail || 'Upload failed');
  }
  return res.json();
}

export async function simulateNoise({ image_base64, sample_id, noise_type, params }) {
  const res = await fetch(`${API_BASE}/simulate-noise`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_base64, sample_id, noise_type, params }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Noise simulation failed' }));
    throw new Error(err.detail || 'Simulation error');
  }
  return res.json();
}

export async function denoiseImage({ image_base64, sample_id, original_base64, rank, use_auto_threshold, estimated_sigma, mode = 'hard' }) {
  const res = await fetch(`${API_BASE}/denoise`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_base64,
      sample_id,
      original_base64,
      rank,
      use_auto_threshold,
      estimated_sigma,
      mode,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Denoising failed' }));
    throw new Error(err.detail || 'Denoising error');
  }
  return res.json();
}

export async function estimateNoise({ image_base64, sample_id }) {
  const res = await fetch(`${API_BASE}/estimate-noise`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image_base64, sample_id }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Noise estimation failed' }));
    throw new Error(err.detail || 'Estimation error');
  }
  return res.json();
}

export async function reconstructRSVD({ image_base64, sample_id, original_base64, rank, oversample, power_iter }) {
  const res = await fetch(`${API_BASE}/rsvd-reconstruct`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_base64,
      sample_id,
      original_base64,
      rank,
      oversample,
      power_iter,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'RSVD reconstruction failed' }));
    throw new Error(err.detail || 'RSVD error');
  }
  return res.json();
}

export async function fetchRankCurve({ image_base64, sample_id, original_base64, ranks, oversample, power_iter }) {
  const res = await fetch(`${API_BASE}/rank-curve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_base64,
      sample_id,
      original_base64,
      ranks,
      oversample,
      power_iter,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Rank curve calculation failed' }));
    throw new Error(err.detail || 'Curve error');
  }
  return res.json();
}

export async function fetchHistory() {
  const res = await fetch(`${API_BASE}/history`);
  if (!res.ok) throw new Error('Failed to fetch history');
  return res.json();
}
