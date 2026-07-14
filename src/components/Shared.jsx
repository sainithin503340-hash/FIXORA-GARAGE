import { C, FONT_MONO, FONT_BODY } from "../data/theme";
import { STAGES } from "../data/mockData";

export function StampBadge({ stage, accent }) {
  const done = stage === STAGES.length - 1;
  const color = done ? C.teal : accent;
  return (
    <div
      style={{ fontFamily: FONT_MONO, color, border: `2px solid ${color}`, transform: "rotate(-6deg)" }}
      className="inline-block px-3 py-1 text-xs font-bold tracking-widest uppercase rounded"
    >
      {STAGES[stage]}
    </div>
  );
}

export function EmptyState({ icon: Icon, text }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 rounded-xl" style={{ background: C.surface, border: `1px dashed ${C.border}` }}>
      <Icon size={32} color={C.textDim} />
      <p className="mt-3 text-sm" style={{ color: C.textDim, fontFamily: FONT_BODY }}>{text}</p>
    </div>
  );
}
