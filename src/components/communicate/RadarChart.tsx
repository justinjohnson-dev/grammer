"use client";

import { CommunicationDimension } from "@/types";
import { ALL_DIMENSIONS, DIMENSION_LABELS } from "@/lib/comm-frameworks";

interface RadarChartProps {
  scores: Record<CommunicationDimension, number>;
  size?: number;
}

export default function RadarChart({ scores, size = 200 }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.38;
  const labelRadius = size * 0.48;
  const n = ALL_DIMENSIONS.length;
  const angleStep = (2 * Math.PI) / n;
  const startAngle = -Math.PI / 2; // start from top

  function getPoint(index: number, r: number): [number, number] {
    const angle = startAngle + index * angleStep;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  }

  // Grid rings
  const rings = [0.25, 0.5, 0.75, 1.0];

  // Data polygon
  const dataPoints = ALL_DIMENSIONS.map((dim, i) => {
    const value = (scores[dim] || 0) / 100;
    return getPoint(i, radius * value);
  });
  const dataPath = dataPoints.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ") + " Z";

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      {/* Grid rings */}
      {rings.map(r => {
        const ringPoints = ALL_DIMENSIONS.map((_, i) => getPoint(i, radius * r));
        const ringPath = ringPoints.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ") + " Z";
        return <path key={r} d={ringPath} fill="none" stroke="#e5e7eb" strokeWidth="1" />;
      })}

      {/* Axis lines */}
      {ALL_DIMENSIONS.map((_, i) => {
        const [x, y] = getPoint(i, radius);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#e5e7eb" strokeWidth="1" />;
      })}

      {/* Data fill */}
      <path d={dataPath} fill="rgba(99, 102, 241, 0.2)" stroke="rgb(99, 102, 241)" strokeWidth="2" />

      {/* Data points */}
      {dataPoints.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill="rgb(99, 102, 241)" />
      ))}

      {/* Labels */}
      {ALL_DIMENSIONS.map((dim, i) => {
        const [x, y] = getPoint(i, labelRadius);
        return (
          <text
            key={dim}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[9px] fill-gray-500 font-medium"
          >
            {DIMENSION_LABELS[dim]}
          </text>
        );
      })}
    </svg>
  );
}
