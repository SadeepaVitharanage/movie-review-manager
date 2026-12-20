import { useEffect } from "react";
import { Link } from "react-router-dom";

function NotFoundPage() {
  useEffect(() => { document.title = "Not Found | Movie Watchlist"; }, []);
  return (
    <div className="page">
      <div className="state-card">
        <div className="state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="12" cy="12" r="8" />
            <path d="M9 9h.01M15 9h.01M9 15c1.5-1 4.5-1 6 0" />
          </svg>
        </div>
        <h2>Page not found</h2>
        <p>The page you are looking for does not exist.</p>
        <Link to="/" className="btn-primary">Back home</Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
