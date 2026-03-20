import type { DomainMastery } from "@/lib/types";

type RadarChartProps = {
  domains: DomainMastery[];
};

function polarPoint(angle: number, distance: number, center: number) {
  return {
    x: center + Math.cos(angle) * distance,
    y: center + Math.sin(angle) * distance
  };
}

export function RadarChart({ domains }: RadarChartProps) {
  const center = 120;
  const radius = 84;
  const levels = [0.25, 0.5, 0.75, 1];

  const polygonPoints = domains
    .map((domain, index) => {
      const angle = (Math.PI * 2 * index) / domains.length - Math.PI / 2;
      const point = polarPoint(angle, (radius * domain.value) / 100, center);
      return `${point.x},${point.y}`;
    })
    .join(" ");

  return (
    <div className="relative">
      <svg className="mx-auto h-[18rem] w-full max-w-[18rem]" viewBox="0 0 240 240" role="img" aria-label="Domain mastery chart">
        {levels.map((level) => {
          const ring = domains
            .map((_, index) => {
              const angle = (Math.PI * 2 * index) / domains.length - Math.PI / 2;
              const point = polarPoint(angle, radius * level, center);
              return `${point.x},${point.y}`;
            })
            .join(" ");

          return (
            <polygon
              key={level}
              points={ring}
              fill={level === 1 ? "rgba(79, 140, 255, 0.04)" : "none"}
              stroke="rgba(8, 17, 31, 0.08)"
              strokeWidth="1"
            />
          );
        })}

        {domains.map((domain, index) => {
          const angle = (Math.PI * 2 * index) / domains.length - Math.PI / 2;
          const axis = polarPoint(angle, radius, center);

          return (
            <line
              key={domain.slug}
              x1={center}
              y1={center}
              x2={axis.x}
              y2={axis.y}
              stroke="rgba(8, 17, 31, 0.08)"
              strokeWidth="1"
            />
          );
        })}

        <polygon
          points={polygonPoints}
          fill="rgba(45, 199, 161, 0.18)"
          stroke="#2dc7a1"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {domains.map((domain, index) => {
          const angle = (Math.PI * 2 * index) / domains.length - Math.PI / 2;
          const point = polarPoint(angle, (radius * domain.value) / 100, center);
          const labelPoint = polarPoint(angle, radius + 22, center);

          return (
            <g key={`${domain.slug}-node`}>
              <circle cx={point.x} cy={point.y} fill="#08111f" r="4.5" />
              <text
                fill="#08111f"
                fontFamily="Avenir Next Condensed, Arial Narrow, sans-serif"
                fontSize="10"
                fontWeight="700"
                textAnchor="middle"
                x={labelPoint.x}
                y={labelPoint.y}
              >
                {domain.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

