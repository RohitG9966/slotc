# SVD-Based Medical Image Denoising and Reconstruction

A clinical-grade, full-stack web application for medical image artifact suppression, probabilistic noise estimation, and fast low-rank matrix reconstruction using Singular Value Decomposition (SVD) and Randomized SVD (RSVD).

## Setup & Running Locally

### 1. Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (Development or Production Build)
```bash
cd frontend
npm install
npm run build   # Built assets are served automatically by FastAPI at http://localhost:8000
```
For Vite hot-reload development:
```bash
npm run dev     # Runs on http://localhost:5173 and proxies /api to port 8000
```

### 3. 1-Click Launch (Windows)
Double-click `Launch_Application.bat` in the project root to start the unified server and open `http://localhost:8000` in your browser.
