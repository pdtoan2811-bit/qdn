/**
 * Tiny dependency-free sparkline for embedding a trendline inside table rows.
 * Renders an inline SVG line + soft area fill, colored by trend direction.
 */
export default function Sparkline({
  data,
  width = 96,
  height = 28,
}: {
  data: number[];
  width?: number;
  height?: number;
}) {
  if (data.length < 2) return null;

  const pad = 2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;

  const x = (i: number) => pad + (i / (data.length - 1)) * (width - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);

  const points = data.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const areaPoints = `${x(0)},${height - pad} ${points} ${x(data.length - 1)},${height - pad}`;

  const up = data[data.length - 1] >= data[0];
  const stroke = up ? "var(--p-color-text-success)" : "var(--p-color-text-critical)";
  const fill = up ? "var(--p-color-bg-fill-success-secondary)" : "var(--p-color-bg-fill-critical-secondary)";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Trend ${up ? "up" : "down"}`}
      style={{ display: "block" }}
    >
      <polygon points={areaPoints} fill={fill} opacity={0.5} />
      <polyline points={points} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r={2} fill={stroke} />
    </svg>
  );
}
