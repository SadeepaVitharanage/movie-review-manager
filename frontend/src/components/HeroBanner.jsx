function HeroBanner({ name = "Guest", onBrowse, onAdd }) {
  return (
    <section className="hero-banner">
      <p className="eyebrow">Personal collection</p>
      <h1 className="hero-title">Welcome back, {name}</h1>
      <p className="hero-subtitle">Track what you want to watch, what you are watching, and what you loved.</p>
      <div className="hero-actions">
        <button type="button" className="btn-primary" onClick={onBrowse}>Browse movies</button>
        <button type="button" className="btn-secondary" onClick={onAdd}>Add a movie</button>
      </div>
      <div className="hero-line" aria-hidden="true"><span /></div>
    </section>
  );
}

export default HeroBanner;
