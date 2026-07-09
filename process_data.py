"""
Netflix Recommendation System — Data Processor
Generates pre-computed similarity data and cleans movie data for the website.
"""

import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import json, os, sys

# ── 1. Load ──────────────────────────────────────────────────────────────────
print("📦 Loading Netflix dataset...")
df = pd.read_csv('netflix_titles.csv', usecols=range(12), encoding='latin-1')
df = df.dropna(subset=['title']).reset_index(drop=True)

for col in ['director', 'cast', 'country', 'description', 'rating', 'duration']:
    df[col] = df[col].fillna('')

print(f"   {len(df)} titles loaded  ({len(df[df.type=='Movie'])} movies, {len(df[df.type=='TV Show'])} TV shows)")

# ── 2. Feature engineering ───────────────────────────────────────────────────
def make_soup(row):
    genres  = row['listed_in'].replace(',', ' ')
    dir_    = row['director'].replace(' ', '_').replace(',', ' ')
    cast_   = ' '.join(c.strip().replace(' ', '_') for c in row['cast'].split(',')[:5] if c.strip())
    desc    = row['description']
    # Double-weight genres and director for stronger signal
    return f"{genres} {genres} {dir_} {dir_} {cast_} {desc}"

df['soup'] = df.apply(make_soup, axis=1)

# ── 3. TF-IDF ────────────────────────────────────────────────────────────────
print("🔢 Building TF-IDF matrix...")
tfidf  = TfidfVectorizer(stop_words='english', max_features=10000, ngram_range=(1,2))
matrix = tfidf.fit_transform(df['soup'])
print(f"   Matrix shape: {matrix.shape}")

# ── 4. Similarity computation (batched) ──────────────────────────────────────
print("🔗 Computing pairwise cosine similarities (batched)...")
os.makedirs('docs/data', exist_ok=True)
BATCH  = 500
TOP_N  = 12
sims   = {}

for start in range(0, len(df), BATCH):
    end   = min(start + BATCH, len(df))
    batch = cosine_similarity(matrix[start:end], matrix)
    for i, gidx in enumerate(range(start, end)):
        row  = df.iloc[gidx]
        row_ = batch[i]
        top  = row_.argsort()[::-1][1:TOP_N+1]
        sims[row['show_id']] = [
            {'id': df.iloc[j]['show_id'], 'title': df.iloc[j]['title'], 'score': round(float(row_[j]), 4)}
            for j in top if row_[j] > 0.01
        ]
    pct = int(end / len(df) * 100)
    sys.stdout.write(f"\r   Progress: {pct}% ({end}/{len(df)})  ")
    sys.stdout.flush()

print("\n✅ Similarities computed.")

# ── 5. EDA stats ─────────────────────────────────────────────────────────────
print("📊 Computing EDA statistics...")

# Genre counts
genre_counts = {}
for g_list in df['listed_in']:
    for g in g_list.split(','):
        g = g.strip()
        if g: genre_counts[g] = genre_counts.get(g, 0) + 1
genre_counts = dict(sorted(genre_counts.items(), key=lambda x: -x[1])[:25])

# Year distribution
year_counts = df['release_year'].value_counts().sort_index()
year_data   = {'years': year_counts.index.tolist(), 'counts': year_counts.values.tolist()}

# Type split
type_counts = df['type'].value_counts().to_dict()

# Rating distribution
rating_counts = df[df['rating'].str.match(r'^(G|PG|PG-13|R|NC-17|TV-Y|TV-Y7|TV-G|TV-PG|TV-14|TV-MA|NR)$', na=False)]['rating'].value_counts().to_dict()

# Country counts
country_counts = {}
for c_list in df['country'].dropna():
    for c in c_list.split(','):
        c = c.strip()
        if c and c != 'nan': country_counts[c] = country_counts.get(c, 0) + 1
country_counts = dict(sorted(country_counts.items(), key=lambda x: -x[1])[:15])

eda = {
    'genre_counts':   genre_counts,
    'year_data':      year_data,
    'type_counts':    type_counts,
    'rating_counts':  rating_counts,
    'country_counts': country_counts,
    'total':          len(df),
    'movies':         len(df[df.type=='Movie']),
    'tv_shows':       len(df[df.type=='TV Show'])
}

# ── 6. Save files ─────────────────────────────────────────────────────────────
print("💾 Saving data files...")

movies_out = []
for _, row in df.iterrows():
    movies_out.append({
        'id':       row['show_id'],
        'title':    row['title'],
        'type':     row['type'],
        'genres':   row['listed_in'],
        'year':     int(row['release_year']),
        'rating':   row['rating'],
        'duration': row['duration'],
        'country':  row['country'].split(',')[0].strip(),
        'desc':     row['description'],
        'director': row['director'].split(',')[0].strip(),
        'cast':     ', '.join(row['cast'].split(',')[:4]).strip()
    })

with open('docs/data/movies.json',       'w', encoding='utf-8') as f: json.dump(movies_out, f, ensure_ascii=False)
with open('docs/data/similarities.json', 'w', encoding='utf-8') as f: json.dump(sims,       f, ensure_ascii=False)
with open('docs/data/eda.json',          'w', encoding='utf-8') as f: json.dump(eda,         f, ensure_ascii=False)

m_size  = os.path.getsize('docs/data/movies.json')       / 1024 / 1024
s_size  = os.path.getsize('docs/data/similarities.json') / 1024 / 1024
e_size  = os.path.getsize('docs/data/eda.json')          / 1024

print(f"\n✅ Done!")
print(f"   docs/data/movies.json       {m_size:.2f} MB  ({len(movies_out)} titles)")
print(f"   docs/data/similarities.json {s_size:.2f} MB  ({len(sims)} entries)")
print(f"   docs/data/eda.json          {e_size:.0f} KB")
print(f"\n🌐 Ready to deploy! Run the website from docs/")
