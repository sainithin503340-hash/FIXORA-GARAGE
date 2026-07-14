import { useState } from "react";
import { ShieldCheck, ChevronDown, Gauge, Fuel, Key, Check, X } from "lucide-react";
import { C, FONT_BODY, FONT_MONO } from "../data/theme";
import { CHECKLIST_ITEMS, PHOTO_SLOTS, STATUS_LEVELS } from "../data/mockData";
import CarZoneDiagram from "./CarZoneDiagram";

export default function ConditionReportSummary({ label, report, accent }) {
  const [open, setOpen] = useState(false);
  const photoCount = Object.keys(report.photos || {}).length;

  return (
    <div className="mt-3 rounded-lg overflow-hidden" style={{ border: `1px solid ${C.border}` }}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-3 py-2" style={{ background: C.surfaceAlt }}>
        <span className="flex items-center gap-2 text-xs font-bold text-left" style={{ color: C.text, fontFamily: FONT_BODY }}>
          <ShieldCheck size={14} color={accent} className="shrink-0" />
          {label} recorded · {report.flaggedZones.length} panel{report.flaggedZones.length !== 1 ? "s" : ""} flagged · {photoCount} photo{photoCount !== 1 ? "s" : ""}
        </span>
        <ChevronDown size={15} color={C.textDim} style={{ transform: open ? "rotate(180deg)" : "none" }} className="shrink-0" />
      </button>

      {open && (
        <div className="p-3">
          <div style={{ fontFamily: FONT_MONO, color: C.textDim }} className="text-[10px] mb-2">{report.capturedAt}</div>

          <CarZoneDiagram zones={report.zones} compact />
          {report.flaggedZones.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {report.flaggedZones.map((z) => {
                const lvl = STATUS_LEVELS[z.status];
                return (
                  <span key={z.id} className="text-xs px-2 py-1 rounded-full" style={{ background: lvl.color + "22", color: lvl.color, fontFamily: FONT_BODY }}>
                    {z.label} · {lvl.label}
                  </span>
                );
              })}
            </div>
          )}

          {report.notes && <p style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs mt-3">{report.notes}</p>}

          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs" style={{ color: C.textDim, fontFamily: FONT_MONO }}>
            {report.odometer && <span className="flex items-center gap-1"><Gauge size={12} /> {report.odometer} km</span>}
            <span className="flex items-center gap-1"><Fuel size={12} /> {report.fuel}</span>
            <span className="flex items-center gap-1"><Key size={12} /> {report.keys} key{report.keys !== 1 ? "s" : ""}</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 mt-3">
            {CHECKLIST_ITEMS.map((item) => (
              <span key={item.id} className="flex items-center gap-1.5 text-[11px]" style={{ color: report.checklist[item.id] ? C.textDim : C.rust, fontFamily: FONT_BODY }}>
                {report.checklist[item.id] ? <Check size={11} color={C.teal} /> : <X size={11} color={C.rust} />}
                {item.label}
              </span>
            ))}
          </div>

          {photoCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {PHOTO_SLOTS.filter((s) => report.photos[s.id]).map((s) => (
                <img key={s.id} src={report.photos[s.id].url} alt={s.label} className="h-14 w-14 object-cover rounded-lg" />
              ))}
            </div>
          )}

          {report.signature && (
            <div className="mt-3">
              <div className="text-[10px] uppercase tracking-wide mb-1" style={{ color: C.textDim, fontFamily: FONT_BODY }}>Agent signature</div>
              <img src={report.signature} alt="Agent signature" className="h-12 rounded" style={{ background: "white" }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
