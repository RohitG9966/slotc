from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class NoiseSimulationRequest(BaseModel):
    image_base64: Optional[str] = None
    sample_id: Optional[str] = None
    noise_type: str = "gaussian"
    params: Dict[str, Any] = Field(default_factory=dict)


class DenoiseRequest(BaseModel):
    image_base64: Optional[str] = None
    sample_id: Optional[str] = None
    original_base64: Optional[str] = None
    rank: Optional[int] = None
    use_auto_threshold: bool = False
    estimated_sigma: Optional[float] = None
    mode: str = "hard"


class NoiseEstimationRequest(BaseModel):
    image_base64: Optional[str] = None
    sample_id: Optional[str] = None


class RSVDReconstructRequest(BaseModel):
    image_base64: Optional[str] = None
    sample_id: Optional[str] = None
    original_base64: Optional[str] = None
    rank: int = 30
    oversample: int = 10
    power_iter: int = 2


class RankCurveRequest(BaseModel):
    image_base64: Optional[str] = None
    sample_id: Optional[str] = None
    original_base64: Optional[str] = None
    ranks: Optional[List[int]] = None
    oversample: int = 8
    power_iter: int = 1
