function StarRating({ value = null, onChange, readOnly = false, size = "md" }) {
  const stars = Array.from({ length: 10 }, (_, index) => index + 1);

  return (
    <div className={`star-rating ${readOnly ? "is-readonly" : ""} size-${size}`}>
      <div className="star-row" aria-label="Rating">
        {stars.map((star) => {
          const filled = typeof value === "number" && star <= value;
          return (
            <button
              key={star}
              type="button"
              className={`star-btn ${filled ? "filled" : ""}`}
              onClick={() => {
                if (!readOnly && onChange) onChange(star);
              }}
              disabled={readOnly}
              aria-label={`${star} out of 10`}
              title={`${star}/10`}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path
                  d="M12 3.8l2.7 5.47 6.03.88-4.36 4.25 1.03 6-5.4-2.84L6.6 20.4l1.03-6L3.27 10.15l6.03-.88L12 3.8z"
                  fill={filled ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
              </svg>
            </button>
          );
        })}
      </div>
      {!readOnly && (
        <div className="star-actions">
          <span className="star-value">
            {typeof value === "number" ? `${value}/10` : "No rating"}
          </span>
          <button type="button" className="star-clear" onClick={() => onChange && onChange(null)}>
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

export default StarRating;
