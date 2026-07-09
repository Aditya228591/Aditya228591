// ── State ──────────────────────────────────────────────────────────────────
let allMovies = [], simMap = {}, edaData = {};
let movieById  = {};
let browseFiltered = [], browseOffset = 0;
const PAGE = 48;

const GENRE_EMOJI = {
  'Dramas':'🎭','Comedies':'😂','Action & Adventure':'⚔️','Documentaries':'📽️',
  'Thrillers':'😱','Horror Movies':'👻','Romantic Movies':'❤️','Sci-Fi & Fantasy':'🚀',
  'Children & Family Movies':'👨‍👩‍👧','Anime Features':'⛩️','Stand-Up Comedy':'🎤',
  'Crime TV Shows':'🔍','International TV Shows':'🌍','Reality TV':'📺',
  'Kids\' TV':'🧒','Anime Series':'⛩️','Romantic TV Shows':'💕',
  'Teen TV Shows':'🧑','Science & Nature TV':'🌿','Music & Musicals':'🎵',
  'Sports Movies':'⚽','Faith & Spirituality':'✝️','Classic Movies':'🎞️',
  'Independent Movies':'🎬','LGBTQ Movies':'🏳️‍🌈','British TV Shows':'🇬🇧'
};

const TYPE_ICON = { 'Movie':'🎬', 'TV Show':'📺' };

// ── Bootstrap ──────────────────────────────────────────────────────────────
async function init() {
  try {
    const [mv, sm, ed] = await Promise.all([
      fetch('data/movies.json').then(r => r.json()),
      fetch('data/similarities.json').then(r => r.json()),
      fetch('data/eda.json').then(r => r.json())
    ]);
    allMovies = mv; simMap = sm; edaData = ed;
    allMovies.forEach(m => { movieById[m.id] = m; });

    populateFilters();
    renderHero();
    renderHomeRows();
    renderAnalytics();

    document.getElementById('loader').style.display = 'none';
    document.getElementById('app').style.display    = 'block';
  } catch(e) {
    document.getElementById('loader').innerHTML =
      '<div class="loader-inner"><p style="color:#e50914">⚠️ Failed to load data. Open via a local server or GitHub Pages.</p></div>';
  }
}

// ── TAB SWITCH ──────────────────────────────────────────────────────────────
function switchTab(id, btn) {
  document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  if (btn) btn.classList.add('active');
  if (id === 'browse' && browseFiltered.length === 0) applyFilters();
  window.scrollTo(0, 0);
}

// ── HERO ────────────────────────────────────────────────────────────────────
function renderHero() {
  const picks = allMovies.filter(m => m.year >= 2020 && m.desc.length > 80);
  const m = picks[Math.floor(Math.random() * Math.min(picks.length, 50))];
  if (!m) return;

  const colors = ['#1a0000','#001a0a','#00001a','#1a1000','#1a001a'];
  const col = colors[Math.floor(Math.random() * colors.length)];
  document.getElementById('heroBg').style.background =
    `linear-gradient(135deg, ${col} 0%, #0d0d0d 70%)`;

  document.getElementById('heroBadge').textContent =
    m.type === 'Movie' ? '🎬 FEATURED MOVIE' : '📺 FEATURED SHOW';
  document.getElementById('heroTitle').textContent = m.title;
  document.getElementById('heroDesc').textContent  = m.desc.slice(0, 200) + (m.desc.length > 200 ? '…' : '');
  document.getElementById('heroMeta').innerHTML =
    `<span>${m.year}</span><span>${m.rating || 'NR'}</span><span>${m.genres.split(',')[0].trim()}</span>`;
  document.getElementById('heroPlayBtn').onclick = () => openModal(m.id);
}

// ── HOME ROWS ────────────────────────────────────────────────────────────────
function renderHomeRows() {
  const container = document.getElementById('homeRows');
  const rows = [
    { label:'🔥 Trending Now',   movies: [...allMovies].sort((a,b) => b.year - a.year).slice(0, 30) },
    { label:'🎬 Top Movies',     movies: allMovies.filter(m => m.type==='Movie').slice(0, 30) },
    { label:'📺 TV Shows',       movies: allMovies.filter(m => m.type==='TV Show').slice(0, 30) },
    ...topGenreRows(4)
  ];

  container.innerHTML = rows.map(row => `
    <div class="row-section">
      <div class="row-label">${row.label}</div>
      <div class="row-scroll">
        ${row.movies.map(m => cardHTML(m)).join('')}
      </div>
    </div>`).join('');
}

function topGenreRows(n) {
  const topGenres = Object.entries(edaData.genre_counts || {})
    .sort((a,b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
  return topGenres.map(g => ({
    label: (GENRE_EMOJI[g] || '🎞️') + ' ' + g,
    movies: allMovies.filter(m => m.genres.includes(g)).slice(0, 25)
  }));
}

// ── CARD HTML ────────────────────────────────────────────────────────────────
function cardHTML(m, showScore = false, score = 0) {
  const isTV   = m.type === 'TV Show';
  const thumb  = isTV ? 'tv' : 'movie';
  const emoji  = isTV ? '📺' : '🎬';
  const genre1 = (m.genres || '').split(',')[0].trim();
  return `
  <div class="card" onclick="openModal('${m.id}')">
    <div class="card-thumb ${thumb}">${emoji}</div>
    <span class="card-type-badge ${isTV ? 'badge-tv':'badge-movie'}">${m.type.toUpperCase()}</span>
    <div class="card-body">
      <div class="card-title" title="${m.title}">${m.title}</div>
      <div class="card-meta">
        <span>${m.year}</span><span class="dot">·</span>
        <span>${m.rating || 'NR'}</span>
      </div>
      <div style="font-size:10px;color:#666;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${genre1}</div>
      ${showScore ? `<div style="margin-top:6px"><div style="height:3px;background:#2a2a2a;border-radius:2px"><div style="height:3px;background:#e50914;border-radius:2px;width:${Math.round(score*100)}%"></div></div><div style="font-size:10px;color:#aaa;margin-top:2px">${Math.round(score*100)}% match</div></div>` : ''}
    </div>
  </div>`;
}

// ── BROWSE ───────────────────────────────────────────────────────────────────
function populateFilters() {
  // Genres
  const genres = new Set();
  allMovies.forEach(m => m.genres.split(',').forEach(g => genres.add(g.trim())));
  const gSel = document.getElementById('filterGenre');
  [...genres].sort().forEach(g => {
    gSel.innerHTML += `<option value="${g}">${g}</option>`;
  });

  // Years
  const years = [...new Set(allMovies.map(m => m.year))].sort((a,b) => b - a);
  const ySel = document.getElementById('filterYear');
  years.forEach(y => { ySel.innerHTML += `<option value="${y}">${y}</option>`; });

  // Ratings
  const ratings = [...new Set(allMovies.map(m => m.rating).filter(Boolean))].sort();
  const rSel = document.getElementById('filterRating');
  ratings.forEach(r => { rSel.innerHTML += `<option value="${r}">${r}</option>`; });
}

function applyFilters() {
  const type   = document.getElementById('filterType').value;
  const genre  = document.getElementById('filterGenre').value;
  const year   = document.getElementById('filterYear').value;
  const rating = document.getElementById('filterRating').value;

  browseFiltered = allMovies.filter(m =>
    (!type   || m.type === type) &&
    (!genre  || m.genres.includes(genre)) &&
    (!year   || m.year  === +year) &&
    (!rating || m.rating === rating)
  );
  browseOffset = 0;
  document.getElementById('browseCount').textContent =
    `${browseFiltered.length.toLocaleString()} titles found`;
  renderBrowsePage();
}

function renderBrowsePage() {
  const grid  = document.getElementById('browseGrid');
  const slice = browseFiltered.slice(0, browseOffset + PAGE);
  grid.innerHTML = slice.map(m => cardHTML(m)).join('');
  browseOffset += PAGE;
  document.getElementById('loadMoreBtn').style.display =
    browseOffset >= browseFiltered.length ? 'none' : 'block';
}

function loadMore() {
  const grid  = document.getElementById('browseGrid');
  const slice = browseFiltered.slice(browseOffset, browseOffset + PAGE);
  grid.innerHTML += slice.map(m => cardHTML(m)).join('');
  browseOffset += PAGE;
  if (browseOffset >= browseFiltered.length)
    document.getElementById('loadMoreBtn').style.display = 'none';
}

function resetFilters() {
  ['filterType','filterGenre','filterYear','filterRating'].forEach(id => {
    document.getElementById(id).value = '';
  });
  applyFilters();
}

// ── SEARCH ───────────────────────────────────────────────────────────────────
let searchTimeout;
function onSearch(q) {
  document.getElementById('clearBtn').style.display = q ? 'block' : 'none';
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    if (!q.trim()) { switchTab('home', null); return; }
    const q2 = q.toLowerCase();
    const results = allMovies.filter(m =>
      m.title.toLowerCase().includes(q2) ||
      m.genres.toLowerCase().includes(q2) ||
      (m.director && m.director.toLowerCase().includes(q2)) ||
      (m.cast     && m.cast.toLowerCase().includes(q2))
    );
    showSearchResults(results, q);
  }, 200);
}

function showSearchResults(results, q) {
  document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  let view = document.getElementById('tab-search');
  if (!view) {
    view = document.createElement('div');
    view.id = 'tab-search';
    view.className = 'tab-view active';
    document.getElementById('app').appendChild(view);
  }
  view.classList.add('active');
  view.innerHTML = `
    <div class="search-header">
      <h2>Results for "${q}"</h2>
      <p>${results.length} title${results.length !== 1 ? 's' : ''} found</p>
    </div>
    <div class="card-grid">${results.slice(0, 96).map(m => cardHTML(m)).join('')}</div>`;
  window.scrollTo(0, 0);
}

function clearSearch() {
  document.getElementById('searchInput').value = '';
  document.getElementById('clearBtn').style.display = 'none';
  const s = document.getElementById('tab-search');
  if (s) s.remove();
  switchTab('home', document.querySelector('.nav-btn'));
}

// ── MODAL ────────────────────────────────────────────────────────────────────
function openModal(id) {
  const m    = movieById[id]; if (!m) return;
  const recs = (simMap[id] || []).map(s => movieById[s.id]).filter(Boolean);

  const isTV = m.type === 'TV Show';
  document.getElementById('modalBadge').textContent  = isTV ? '📺 TV SHOW' : '🎬 MOVIE';
  document.getElementById('modalBadge').style.background = isTV ? 'rgba(67,233,123,.3)' : 'var(--red)';
  document.getElementById('modalTitle').textContent  = m.title;
  document.getElementById('modalDesc').textContent   = m.desc || 'No description available.';

  document.getElementById('modalMeta').innerHTML = [
    m.year, m.rating || 'NR', m.duration,
    ...m.genres.split(',').slice(0,3).map(g => g.trim())
  ].filter(Boolean).map(t => `<span>${t}</span>`).join('');

  document.getElementById('modalDetails').innerHTML = [
    m.director && { label:'Director', val: m.director },
    m.cast      && { label:'Cast',     val: m.cast },
    m.country   && { label:'Country',  val: m.country },
    m.type      && { label:'Type',     val: m.type },
  ].filter(Boolean).map(d => `
    <div class="detail-row">
      <div class="detail-label">${d.label}</div>
      <div class="detail-val">${d.val}</div>
    </div>`).join('');

  const simItems = simMap[id] || [];
  document.getElementById('modalRecGrid').innerHTML = recs.length
    ? recs.map((r, i) => cardHTML(r, true, simItems[i]?.score || 0)).join('')
    : '<p style="color:#666;font-size:13px">No similar titles found.</p>';

  document.getElementById('modal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.body.style.overflow = '';
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('modal')) closeModal();
}

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ── ANALYTICS ────────────────────────────────────────────────────────────────
function renderAnalytics() {
  const e = edaData;

  // Stats
  document.getElementById('statsRow').innerHTML = [
    { val: e.total?.toLocaleString() || '8,809', label:'Total Titles',   color:'#e50914' },
    { val: e.movies?.toLocaleString() || '6,132', label:'Movies',        color:'#f5a623' },
    { val: e.tv_shows?.toLocaleString() || '2,677', label:'TV Shows',    color:'#43e97b' },
    { val: Object.keys(e.genre_counts||{}).length, label:'Unique Genres', color:'#4cc9f0' }
  ].map(s => `
    <div class="stat-card">
      <div class="stat-val" style="color:${s.color}">${s.val}</div>
      <div class="stat-label">${s.label}</div>
    </div>`).join('');

  const defs = { responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ labels:{ color:'#aaa', font:{ size:12 } } } } };

  // Type doughnut
  const tc = e.type_counts || { Movie:6132, 'TV Show':2677 };
  new Chart(document.getElementById('typeChart'), {
    type:'doughnut', data:{
      labels: Object.keys(tc),
      datasets:[{ data: Object.values(tc),
        backgroundColor:['#e50914','#43e97b'], borderWidth:0 }]
    }, options:{...defs, cutout:'65%'}
  });

  // Genre bar
  const gc = e.genre_counts || {};
  const gKeys = Object.keys(gc).slice(0, 15);
  new Chart(document.getElementById('genreChart'), {
    type:'bar', data:{
      labels: gKeys,
      datasets:[{ data: gKeys.map(k => gc[k]),
        backgroundColor:'rgba(229,9,20,0.75)', borderRadius:4 }]
    }, options:{...defs, indexAxis:'y',
      plugins:{...defs.plugins, legend:{display:false}},
      scales:{ x:{ticks:{color:'#666'}}, y:{ticks:{color:'#aaa',font:{size:10}}} }
    }
  });

  // Year line
  const yd = e.year_data || { years:[], counts:[] };
  const filtYears  = yd.years.filter((y,i)  => y >= 1990);
  const filtCounts = yd.counts.filter((_,i) => yd.years[i] >= 1990);
  new Chart(document.getElementById('yearChart'), {
    type:'line', data:{
      labels: filtYears,
      datasets:[{ label:'Titles Added', data: filtCounts,
        borderColor:'#e50914', backgroundColor:'rgba(229,9,20,0.15)',
        fill:true, tension:0.4, pointRadius:2 }]
    }, options:{...defs,
      scales:{ x:{ticks:{color:'#666',maxTicksLimit:12}}, y:{ticks:{color:'#666'}} }
    }
  });

  // Rating bar
  const rc = e.rating_counts || {};
  new Chart(document.getElementById('ratingChart'), {
    type:'bar', data:{
      labels: Object.keys(rc),
      datasets:[{ data: Object.values(rc),
        backgroundColor:['#e50914','#f5a623','#43e97b','#4cc9f0','#b76cfb','#f72585','#ffd60a','#3a86ff'],
        borderRadius:4 }]
    }, options:{...defs,
      plugins:{...defs.plugins,legend:{display:false}},
      scales:{ x:{ticks:{color:'#aaa'}}, y:{ticks:{color:'#666'}} }
    }
  });

  // Country bar
  const cc = e.country_counts || {};
  const cKeys = Object.keys(cc).slice(0,12);
  new Chart(document.getElementById('countryChart'), {
    type:'bar', data:{
      labels: cKeys,
      datasets:[{ data: cKeys.map(k=>cc[k]),
        backgroundColor:'rgba(76,201,240,0.7)', borderRadius:4 }]
    }, options:{...defs, indexAxis:'y',
      plugins:{...defs.plugins,legend:{display:false}},
      scales:{ x:{ticks:{color:'#666'}}, y:{ticks:{color:'#aaa',font:{size:10}}} }
    }
  });
}

// ── START ────────────────────────────────────────────────────────────────────
init();
