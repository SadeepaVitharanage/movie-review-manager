import { useEffect, useMemo, useState } from "react";
import AvatarPicker from "../components/AvatarPicker";
import BadgeCard from "../components/BadgeCard";
import { getStats } from "../api/movieApi";
import { getBadges } from "../utils/movieStats";

const GENRES = ["", "Action", "Adventure", "Animation", "Comedy", "Drama", "Fantasy", "Horror", "Romance", "Sci-Fi", "Thriller", "Other"];
const ACCENTS = [
  { id: "slate", label: "Slate" },
  { id: "blue", label: "Blue" },
  { id: "green", label: "Green" },
];

function ProfilePage({ ctx }) {
  const { movies, profile, updateProfile, resetProfile, showToast } = ctx;
  const [draft, setDraft] = useState(profile);
  const [stats, setStats] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => { document.title = "Profile | Movie Watchlist"; }, []);
  useEffect(() => { setDraft(profile); }, [profile]);

  useEffect(() => {
    let active = true;
    getStats().then((d) => { if (active) setStats(d); }).catch(() => { if (active) setStats(null); });
    return () => { active = false; };
  }, [movies]);

  const badges = useMemo(() => getBadges(stats, movies), [stats, movies]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setDraft((p) => ({ ...p, [name]: value }));
  };

  const save = (e) => {
    e.preventDefault();
    updateProfile({
      displayName: draft.displayName.trim().slice(0, 24) || "Guest",
      bio: draft.bio.slice(0, 120),
      favoriteGenre: draft.favoriteGenre,
      favoriteMovie: draft.favoriteMovie.slice(0, 60),
      accent: draft.accent,
      avatar: draft.avatar,
    });
    showToast("Profile saved.");
  };

  const doReset = () => {
    resetProfile();
    setConfirmReset(false);
    showToast("Profile reset.");
  };

  return (
    <div className="page">
      <div className="page-header-row">
        <div>
          <p className="eyebrow">Personal</p>
          <h1 className="page-title">Profile</h1>
          <p className="page-subtitle">Customize your watchlist profile. Saved in this browser only.</p>
        </div>
      </div>

      <div className="profile-layout">
        <form className="panel profile-form" onSubmit={save}>
          <div className="panel-head">
            <h2 className="panel-title">Details</h2>
          </div>

          <div className="form-field">
            <span>Avatar</span>
            <AvatarPicker value={draft.avatar} onChange={(avatar) => setDraft((p) => ({ ...p, avatar }))} />
          </div>

          <label className="form-field">
            <span>Display name</span>
            <input className="input" name="displayName" value={draft.displayName} onChange={onChange} maxLength={24} placeholder="Your name" />
            <span className="char-counter">{draft.displayName.length}/24</span>
          </label>

          <label className="form-field">
            <span>Bio</span>
            <textarea className="input input-textarea" name="bio" value={draft.bio} onChange={onChange} maxLength={120} rows={3} placeholder="A short bio" />
            <span className="char-counter">{draft.bio.length}/120</span>
          </label>

          <div className="form-row">
            <label className="form-field">
              <span>Favorite genre</span>
              <select className="input" name="favoriteGenre" value={draft.favoriteGenre} onChange={onChange}>
                {GENRES.map((g) => <option key={g} value={g}>{g || "Select genre"}</option>)}
              </select>
            </label>

            <label className="form-field">
              <span>Favorite movie</span>
              <input className="input" name="favoriteMovie" value={draft.favoriteMovie} onChange={onChange} maxLength={60} placeholder="Movie title" />
            </label>
          </div>

          <div className="form-field">
            <span>Accent color</span>
            <div className="accent-picker">
              {ACCENTS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`accent-option accent-${a.id} ${draft.accent === a.id ? "is-selected" : ""}`}
                  onClick={() => { setDraft((p) => ({ ...p, accent: a.id })); updateProfile({ accent: a.id }); }}
                  aria-pressed={draft.accent === a.id}
                >
                  <span className="accent-swatch" aria-hidden="true" />
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => setConfirmReset(true)}>Reset profile</button>
            <button type="submit" className="btn-primary">Save profile</button>
          </div>

          {confirmReset && (
            <div className="delete-confirm">
              <p>Reset profile to defaults?</p>
              <div className="delete-confirm-actions">
                <button type="button" className="btn-primary btn-small" onClick={doReset}>Reset</button>
                <button type="button" className="btn-secondary btn-small" onClick={() => setConfirmReset(false)}>Cancel</button>
              </div>
            </div>
          )}
        </form>

        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Badges</h2>
          </div>
          <div className="badge-grid">
            {badges.map((badge) => <BadgeCard key={badge.id} badge={badge} />)}
          </div>
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
