function polar(cx, cy, r, angle) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx, cy, r, start, end) {
  const s = polar(cx, cy, r, end);
  const e = polar(cx, cy, r, start);
  const large = end - start > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
}

const COLORS = ["#3f6478", "#8aa3b1", "#d4dde2"];

function DonutChart({ segments }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) {
    return <div className="chart-empty">No data yet.</div>;
  }
  let angle = 0;
  const arcs = segments.map((seg, i) => {
    const sweep = (seg.value / total) * 360;
    const start = angle;
    const end = angle + sweep - (sweep === 360 ? 0.01 : 0);
    angle += sweep;
    return { ...seg, start, end, color: COLORS[i % COLORS.length] };
  });

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 120 120" className="donut-chart" aria-label="Status distribution chart">
        <circle cx="60" cy="60" r="42" fill="none" stroke="#eef1f3" strokeWidth="14" />
        {arcs.filter((a) => a.value > 0).map((arc) => (
          <path key={arc.label} d={describeArc(60, 60, 42, arc.start, arc.end)} fill="none" stroke={arc.color} strokeWidth="14" strokeLinecap="butt" />
        ))}
        <text x="60" y="57" textAnchor="middle" className="donut-total">{total}</text>
        <text x="60" y="71" textAnchor="middle" className="donut-label">total</text>
      </svg>
      <ul className="donut-legend">
        {segments.map((seg, i) => (
          <li key={seg.label}>
            <span className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="legend-name">{seg.label}</span>
            <span className="legend-value">{seg.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default DonutChart;
