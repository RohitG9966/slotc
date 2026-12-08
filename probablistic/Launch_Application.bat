@echo off
title SVD Medical AI Platform
echo ======================================================================
echo   SVD-Based Medical Image Denoising and Reconstruction Platform
echo ======================================================================
echo.
echo Starting Application Server on http://localhost:8000 ...
echo Opening your web browser...
echo.

cd /d "%~dp0backend"
start "" http://localhost:8000
python -m uvicorn main:app --host 127.0.0.1 --port 8000
pause
