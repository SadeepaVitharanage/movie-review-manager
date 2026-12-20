import { useCountUp } from "../hooks/useCountUp";

function StatCard({ label, value, suffix = "" }) {
  const animated = useCountUp(typeof value === "number" ? value : 0);
  const display = typeof value === "number" ? animated : value;
  return (
    <div className="stat-card">
      <p className="stat-value">{display}{suffix}</p>
      <p className="stat-label">{label}</p>
    </div>
  );
}

export default StatCard;
