const AVATARS = ["circle", "square", "diamond", "triangle", "ring", "star", "moon", "hex"];

function AvatarIcon({ id }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: "1.6" };
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      {id === "circle" && <circle cx="12" cy="12" r="7" {...common} />}
      {id === "square" && <rect x="5" y="5" width="14" height="14" rx="2" {...common} />}
      {id === "diamond" && <path d="M12 4l7 8-7 8-7-8z" {...common} />}
      {id === "triangle" && <path d="M12 5l7 13H5z" {...common} />}
      {id === "ring" && <><circle cx="12" cy="12" r="7" {...common} /><circle cx="12" cy="12" r="3" {...common} /></>}
      {id === "star" && <path d="M12 4l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4L7.5 17.7l.9-5L4.8 9.2l5-.7z" {...common} />}
      {id === "moon" && <path d="M14.5 4.5a7 7 0 100 15 6 6 0 010-15z" {...common} />}
      {id === "hex" && <path d="M8 4.5h8l4 7.5-4 7.5H8L4 12z" {...common} />}
    </svg>
  );
}

function AvatarPicker({ value, onChange }) {
  return (
    <div className="avatar-picker" role="radiogroup" aria-label="Choose avatar">
      {AVATARS.map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          className={`avatar-option ${value === id ? "is-selected" : ""}`}
          onClick={() => onChange(id)}
          aria-label={`Avatar ${id}`}
        >
          <AvatarIcon id={id} />
        </button>
      ))}
    </div>
  );
}

export default AvatarPicker;
