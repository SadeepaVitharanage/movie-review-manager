import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/movies", label: "All Movies" },
  { to: "/watchlist", label: "Watchlist" },
  { to: "/watched", label: "Watched" },
  { to: "/favorites", label: "Favorites" },
  { to: "/stats", label: "Statistics" },
];

function AvatarMark({ avatar }) {
  const map = {
    circle: <circle cx="12" cy="12" r="7" />,
    square: <rect x="5" y="5" width="14" height="14" rx="2" />,
    diamond: <path d="M12 4l7 8-7 8-7-8z" />,
    triangle: <path d="M12 5l7 13H5z" />,
    ring: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="3" /></>,
    star: <path d="M12 4l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4L7.5 17.7l.9-5L4.8 9.2l5-.7z" />,
    moon: <path d="M14.5 4.5a7 7 0 100 15 6 6 0 010-15z" />,
    hex: <path d="M8 4.5h8l4 7.5-4 7.5H8L4 12z" />,
  };
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      {map[avatar] || map.circle}
    </svg>
  );
}

function Header({ profile, onAddMovie }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link to="/" className="brand" aria-label="Movie Watchlist home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M8 4v16M16 4v16M3 9h5M16 9h5M3 15h5M16 15h5" />
            </svg>
          </span>
          <span className="brand-name">Movie Watchlist</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            {open ? <path d="M7 7l10 10M17 7 7 17" /> : <path d="M5 7h14M5 12h14M5 17h14" />}
          </svg>
        </button>

        <nav id="main-nav" className={`main-nav ${open ? "is-open" : ""}`} aria-label="Main navigation">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="nav-actions">
            <Link to="/profile" className="profile-pill" onClick={() => setOpen(false)} aria-label="Open profile">
              <span className="profile-avatar"><AvatarMark avatar={profile.avatar} /></span>
              <span className="profile-name">{profile.displayName || "Guest"}</span>
            </Link>
            <button type="button" className="btn-primary btn-small" onClick={() => { setOpen(false); onAddMovie(); }}>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add movie
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
