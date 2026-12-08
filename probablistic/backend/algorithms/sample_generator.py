import numpy as np
import cv2
import os
from typing import Dict, Any, List


def generate_brain_mri(size: int = 256) -> np.ndarray:
    """Generate realistic synthetic Brain MRI axial slice."""
    img = np.zeros((size, size), dtype=np.float32)
    center = (size // 2, size // 2)

    cv2.ellipse(img, center, (int(size * 0.38), int(size * 0.44)), 0, 0, 360, 180, -1)
    cv2.ellipse(img, center, (int(size * 0.36), int(size * 0.42)), 0, 0, 360, 40, -1)
    cv2.ellipse(img, center, (int(size * 0.34), int(size * 0.40)), 0, 0, 360, 140, -1)
    cv2.ellipse(img, center, (int(size * 0.28), int(size * 0.33)), 0, 0, 360, 190, -1)

    v_left = (int(size * 0.45), int(size * 0.47))
    v_right = (int(size * 0.55), int(size * 0.47))
    cv2.ellipse(img, v_left, (int(size * 0.04), int(size * 0.12)), -15, 0, 360, 30, -1)
    cv2.ellipse(img, v_right, (int(size * 0.04), int(size * 0.12)), 15, 0, 360, 30, -1)

    cv2.ellipse(img, (int(size * 0.43), int(size * 0.38)), (int(size * 0.03), int(size * 0.06)), -25, 0, 360, 30, -1)
    cv2.ellipse(img, (int(size * 0.57), int(size * 0.38)), (int(size * 0.03), int(size * 0.06)), 25, 0, 360, 30, -1)

    y, x = np.ogrid[:size, :size]
    texture = np.sin(x * 0.15) * np.cos(y * 0.15) * 15.0 + np.sin(x * 0.3 + y * 0.2) * 10.0
    mask = img > 50
    img[mask] += texture[mask]

    img = cv2.GaussianBlur(img, (5, 5), 1.2)
    return np.clip(img, 0, 255).astype(np.uint8)


def generate_chest_ct(size: int = 256) -> np.ndarray:
    """Generate realistic synthetic Chest CT axial scan."""
    img = np.zeros((size, size), dtype=np.float32)
    center = (size // 2, size // 2)

    cv2.ellipse(img, center, (int(size * 0.44), int(size * 0.36)), 0, 0, 360, 130, -1)

    spine_pos = (size // 2, int(size * 0.72))
    cv2.circle(img, spine_pos, int(size * 0.05), 245, -1)
    cv2.circle(img, spine_pos, int(size * 0.02), 40, -1)

    for angle in range(-150, 150, 30):
        rad = np.radians(angle)
        rx = int(center[0] + size * 0.41 * np.cos(rad))
        ry = int(center[1] + size * 0.33 * np.sin(rad))
        cv2.circle(img, (rx, ry), int(size * 0.025), 235, -1)

    cv2.ellipse(img, (size // 2, int(size * 0.18)), (int(size * 0.04), int(size * 0.015)), 0, 0, 360, 240, -1)

    lung_l = (int(size * 0.32), int(size * 0.48))
    lung_r = (int(size * 0.68), int(size * 0.48))
    cv2.ellipse(img, lung_l, (int(size * 0.15), int(size * 0.20)), -10, 0, 360, 25, -1)
    cv2.ellipse(img, lung_r, (int(size * 0.15), int(size * 0.20)), 10, 0, 360, 25, -1)

    cv2.ellipse(img, (int(size * 0.47), int(size * 0.50)), (int(size * 0.10), int(size * 0.13)), -20, 0, 360, 135, -1)

    y, x = np.ogrid[:size, :size]
    bronchi_l = (img < 40) & ((x - lung_l[0]) ** 2 / (size * 0.14) ** 2 + (y - lung_l[1]) ** 2 / (size * 0.18) ** 2 < 1.0)
    bronchi_r = (img < 40) & ((x - lung_r[0]) ** 2 / (size * 0.14) ** 2 + (y - lung_r[1]) ** 2 / (size * 0.18) ** 2 < 1.0)

    vessels = (np.sin(x * 0.25) * np.sin(y * 0.25) > 0.6) * 60.0
    img[bronchi_l] += vessels[bronchi_l]
    img[bronchi_r] += vessels[bronchi_r]

    img = cv2.GaussianBlur(img, (3, 3), 0.8)
    return np.clip(img, 0, 255).astype(np.uint8)


def generate_chest_xray(size: int = 256) -> np.ndarray:
    """Generate realistic synthetic Chest X-Ray radiograph."""
    img = np.zeros((size, size), dtype=np.float32)
    img[:, :] = 160.0

    lung_l = (int(size * 0.32), int(size * 0.46))
    lung_r = (int(size * 0.68), int(size * 0.46))
    cv2.ellipse(img, lung_l, (int(size * 0.16), int(size * 0.26)), -5, 0, 360, 45, -1)
    cv2.ellipse(img, lung_r, (int(size * 0.16), int(size * 0.26)), 5, 0, 360, 45, -1)

    cv2.rectangle(img, (int(size * 0.46), 0), (int(size * 0.54), size), 175, -1)
    cv2.ellipse(img, (int(size * 0.44), int(size * 0.58)), (int(size * 0.12), int(size * 0.14)), -25, 0, 360, 185, -1)

    cv2.ellipse(img, (int(size * 0.32), int(size * 0.74)), (int(size * 0.18), int(size * 0.12)), 0, 0, 180, 195, -1)
    cv2.ellipse(img, (int(size * 0.68), int(size * 0.76)), (int(size * 0.18), int(size * 0.12)), 0, 0, 180, 195, -1)

    cv2.line(img, (int(size * 0.15), int(size * 0.24)), (int(size * 0.46), int(size * 0.27)), 210, 4)
    cv2.line(img, (int(size * 0.85), int(size * 0.24)), (int(size * 0.54), int(size * 0.27)), 210, 4)

    for y_rib in range(int(size * 0.30), int(size * 0.70), 16):
        cv2.ellipse(img, (int(size * 0.30), y_rib), (int(size * 0.16), 8), 10, 0, 180, 190, 2)
        cv2.ellipse(img, (int(size * 0.70), y_rib), (int(size * 0.16), 8), -10, 0, 180, 190, 2)

    img = cv2.GaussianBlur(img, (5, 5), 1.5)
    return np.clip(img, 0, 255).astype(np.uint8)


def generate_ultrasound(size: int = 256) -> np.ndarray:
    """Generate realistic synthetic medical Ultrasound scan with acoustic speckle."""
    mask = np.zeros((size, size), dtype=np.uint8)
    pts = np.array([
        [size // 2, 10],
        [int(size * 0.05), size - 10],
        [int(size * 0.95), size - 10]
    ])
    cv2.fillPoly(mask, [pts], 255)

    speckle = np.random.gamma(shape=2.5, scale=20.0, size=(size, size))
    img = speckle.astype(np.float32)

    cv2.ellipse(img, (size // 2, int(size * 0.55)), (int(size * 0.28), int(size * 0.22)), 0, 0, 360, 180, 4)
    cv2.circle(img, (int(size * 0.48), int(size * 0.52)), int(size * 0.08), 20, -1)
    cv2.rectangle(img, (int(size * 0.42), int(size * 0.62)), (int(size * 0.54), int(size * 0.85)), 150, -1)

    img = img * (mask > 0)
    img = cv2.GaussianBlur(img, (3, 3), 0.7)
    return np.clip(img, 0, 255).astype(np.uint8)


def initialize_sample_images(samples_dir: str) -> List[Dict[str, Any]]:
    """Save default medical image samples to disk if not already present."""
    os.makedirs(samples_dir, exist_ok=True)

    samples_meta = [
        {
            "id": "mri_brain_01",
            "title": "Brain MRI (Axial T1/T2)",
            "modality": "MRI",
            "organ": "Brain",
            "filename": "brain_mri.png",
            "generator": generate_brain_mri,
            "description": "Axial cerebral magnetic resonance scan depicting cortical grey matter, subcortical white matter, and ventricular CSF cavities."
        },
        {
            "id": "ct_chest_01",
            "title": "Chest CT (Thoracic Window)",
            "modality": "CT",
            "organ": "Thorax / Lungs",
            "filename": "chest_ct.png",
            "generator": generate_chest_ct,
            "description": "Computed tomography axial scan showing thoracic wall, rib cage, thoracic spine, and bilateral pulmonary parenchyma with bronchi."
        },
        {
            "id": "xray_chest_01",
            "title": "Chest X-Ray (AP Radiograph)",
            "modality": "X-Ray",
            "organ": "Cardiopulmonary",
            "filename": "chest_xray.png",
            "generator": generate_chest_xray,
            "description": "Anterior-posterior chest radiograph demonstrating lung field radiolucency, cardiac silhouette, clavicles, and diaphragmatic contours."
        },
        {
            "id": "us_thyroid_01",
            "title": "Thyroid / Cardiac Ultrasound (B-Mode)",
            "modality": "Ultrasound",
            "organ": "Thyroid / Soft Tissue",
            "filename": "ultrasound.png",
            "generator": generate_ultrasound,
            "description": "High-frequency ultrasound B-mode scan demonstrating acoustic speckle, hyperechoic fascia, and anechoic cystic nodule with acoustic enhancement."
        }
    ]

    for sample in samples_meta:
        file_path = os.path.join(samples_dir, sample["filename"])
        if not os.path.exists(file_path):
            img = sample["generator"](256)
            cv2.imwrite(file_path, img)

    return samples_meta
