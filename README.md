# 🎬 Hybrid Movie Recommendation System

A complete movie recommendation system using **Content-Based Filtering**, **Collaborative Filtering (SVD)**, and a **Hybrid model** — built on the MovieLens dataset.

> Original source: [anigode/Hybrid-Movie-Recommendation-System](https://github.com/anigode/Hybrid-Movie-Recommendation-System)

---

## 📁 Project Structure

```
Aditya228591/
├── Movie .ipynb        # Main notebook (all algorithms inside)
├── requirements.txt    # Python dependencies
├── setup.sh            # One-command setup script
└── README.md           # This file
```

---

## ⚙️ Setup & Installation

### Option A — Using the setup script (recommended)
```bash
chmod +x setup.sh
./setup.sh
```

### Option B — Manual install
```bash
pip install -r requirements.txt
```

---

## 📦 Dataset Download (Required)

The dataset is NOT included due to size. Download it here:

👉 https://grouplens.org/datasets/movielens/latest/

Download **ml-latest.zip** (Full dataset ~330 MB), extract and place these 6 files in the project root:

```
movies.csv
ratings.csv
tags.csv
links.csv
genome-scores.csv
genome-tags.csv
```

---

## 🚀 Running the Notebook

```bash
jupyter notebook "Movie .ipynb"
```

Then run all cells top to bottom (Kernel → Restart & Run All).

---

## 🧠 Algorithms Implemented

| Method | Technique | Library |
|--------|-----------|---------|
| Content-Based Filtering | Cosine Similarity on genome tags | scikit-learn |
| Collaborative Filtering | Truncated SVD Matrix Factorization | scikit-learn |
| Hybrid Model | Weighted blend of both scores | custom |

---

## 🔧 Key Parameters

| Parameter | Default | Description |
|-----------|---------|-------------|
| top_n | 10 | Number of recommendations to return |
| alpha | 0.5 | Hybrid weight (0=pure content, 1=pure CF) |
| n_components | 50 | SVD latent dimensions |
| user_id | 42 | Target user for recommendations |

---

## 📊 Dependencies

```
pandas, numpy, scikit-learn, matplotlib, seaborn, scipy, jupyter
```

---

## ⚠️ Common Issues

- FileNotFoundError on genome files → Use the Full dataset, not ml-latest-small
- Slow loading → Filter: genome_scores = genome_scores[genome_scores['relevance'] > 0.5]
- Invalid user ID → Valid range is 1–283228 for full dataset
