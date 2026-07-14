import { C, FONT_BODY } from "../data/theme";
import { ZONES, STATUS_LEVELS } from "../data/mockData";

// zones: { [zoneId]: 0 | 1 | 2 }
// onToggle(zoneId): cycles that zone's status — omit for read-only mode.
export default function CarZoneDiagram({ zones, onToggle, compact }) {
  const height = compact ? 220 : 340;
  return (
    <div>
      <svg viewBox="0 0 200 380" style={{ height, margin: "0 auto", display: "block" }} className="max-w-full">
        {/* faint body outline for orientation */}
        <path
          d="M45,10 C25,10 15,30 15,55 L15,335 C15,360 25,370 45,370 L155,370
             C175,370 185,360 185,335 L185,55 C185,30 175,10 155,10 Z"
          fill="none" stroke={C.border} strokeWidth="1.5"
        />
        {ZONES.map((z) => {
          const status = zones[z.id] || 0;
          const level = STATUS_LEVELS[status];
          const commonProps = {
            key: z.id,
            onClick: onToggle ? () => onToggle(z.id) : undefined,
            style: { cursor: onToggle ? "pointer" : "default" },
            stroke: status === 0 ? C.textDim : level.color,
            strokeWidth: 1.5,
            fill: status === 0 ? "transparent" : level.color,
            fillOpacity: status === 0 ? 0 : 0.35,
          };
          if (z.shape === "circle") {
            return <circle {...commonProps} cx={z.cx} cy={z.cy} r={z.r} />;
          }
          return <rect {...commonProps} x={z.x} y={z.y} width={z.w} height={z.h} rx={4} />;
        })}
      </svg>
      {onToggle && (
        <div className="flex items-center justify-center gap-4 mt-2">
          {STATUS_LEVELS.map((lvl) => (
            <span key={lvl.value} className="flex items-center gap-1.5 text-[10px]" style={{ color: C.textDim, fontFamily: FONT_BODY }}>
              <span
                className="h-2.5 w-2.5 rounded-full inline-block"
                style={{ background: lvl.value === 0 ? "transparent" : lvl.color, border: `1.5px solid ${lvl.value === 0 ? C.textDim : lvl.color}` }}
              />
              {lvl.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
