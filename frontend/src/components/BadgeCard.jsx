function BadgeCard({ badge }) {
  return (
    <div className={`badge-card ${badge.unlocked ? "is-unlocked" : "is-locked"}`}>
      <div className="badge-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
          {badge.unlocked ? (
            <path d="M12 3l2.9 5.9 6.1.9-4.5 4.3 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.8l6.1-.9L12 3z" />
          ) : (
            <><circle cx="12" cy="12" r="7" /><path d="M9 12h6" /></>
          )}
        </svg>
      </div>
      <div>
        <p className="badge-name">{badge.name}</p>
        <p className="badge-hint">{badge.unlocked ? "Unlocked" : badge.hint}</p>
      </div>
    </div>
  );
}

export default BadgeCard;
