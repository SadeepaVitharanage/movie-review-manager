function SearchFilterBar({ filters, onChange, onReset }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });
  return (
    <div className="filter-bar">
      <label className="filter-field filter-field-grow">
        <span>Search title</span>
        <input className="input" value={filters.title} onChange={(e) => set("title", e.target.value)} placeholder="Search by title" />
      </label>
      <label className="filter-field">
        <span>Genre</span>
        <input className="input" value={filters.genre} onChange={(e) => set("genre", e.target.value)} placeholder="Genre" />
      </label>
      <label className="filter-field">
        <span>Year</span>
        <input className="input" type="number" value={filters.year} onChange={(e) => set("year", e.target.value)} placeholder="Year" />
      </label>
      <label className="filter-field">
        <span>Status</span>
        <select className="input" value={filters.status} onChange={(e) => set("status", e.target.value)}>
          <option value="">All</option>
          <option value="PLANNED">Planned</option>
          <option value="WATCHING">Watching</option>
          <option value="WATCHED">Watched</option>
        </select>
      </label>
      <label className="filter-field">
        <span>Rating</span>
        <select className="input" value={filters.rating} onChange={(e) => set("rating", e.target.value)}>
          <option value="">Any</option>
          {[10,9,8,7,6,5,4,3,2,1].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <label className="filter-field">
        <span>Favorites</span>
        <select className="input" value={filters.favorite} onChange={(e) => set("favorite", e.target.value)}>
          <option value="">All</option>
          <option value="true">Favorites only</option>
          <option value="false">Non-favorites</option>
        </select>
      </label>
      <div className="filter-actions">
        <button type="button" className="btn-secondary btn-small" onClick={onReset}>Reset</button>
      </div>
    </div>
  );
}

export default SearchFilterBar;
