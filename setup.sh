#!/bin/bash
echo "============================================"
echo "  Movie Recommendation System - Setup"
echo "============================================"

echo ""
echo "[1/3] Upgrading pip..."
pip install --upgrade pip --break-system-packages 2>/dev/null || pip install --upgrade pip

echo ""
echo "[2/3] Installing dependencies from requirements.txt..."
pip install -r requirements.txt --break-system-packages 2>/dev/null || pip install -r requirements.txt

echo ""
echo "[3/3] Registering Jupyter kernel..."
python -m ipykernel install --user --name=movie-recsys --display-name "Movie RecSys"

echo ""
echo "============================================"
echo "  Setup complete!"
echo "  Run: jupyter notebook 'Movie .ipynb'"
echo "============================================"
