import { useState } from "react";
import { ChevronDown, Check, User, Phone, Truck, MapPin, CalendarDays } from "lucide-react";
import { C, FONT_DISPLAY, FONT_BODY, FONT_MONO, GRAD_TEAL, GRAD_IGNITION } from "../data/theme";
import { STAGES } from "../data/mockData";
import { StampBadge } from "./Shared";
import ConditionReportSummary from "./ConditionReportSummary";

export default function JobCard({ job, onAdvance, onOpenReport, accent }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="relative mb-5 overflow-hidden rounded-xl" style={{ background: C.surface, border: `1px solid ${C.border}` }}>
      <div className="p-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <div style={{ fontFamily: FONT_MONO, color: C.textDim }} className="text-xs tracking-wider">JOB CARD · {job.id}</div>
            <div style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-2xl font-semibold leading-tight">{job.service.name}</div>
            <div style={{ fontFamily: FONT_BODY, color: C.textDim }} className="text-sm mt-1">{job.vehicle.make} {job.vehicle.model} · {job.vehicle.reg}</div>
          </div>
          <StampBadge stage={job.stage} accent={accent} />
        </div>

        <button onClick={() => setOpen(!open)} className="flex items-center gap-1 mt-4 text-sm font-medium" style={{ fontFamily: FONT_BODY, color: C.teal }}>
          {open ? "Hide" : "Show"} tracking <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none" }} />
        </button>

        {job.pickupAgent && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-4 p-3 rounded-lg" style={{ background: C.surfaceAlt }}>
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full flex items-center justify-center shrink-0" style={{ background: accent + "33" }}>
                <User size={14} color={accent} />
              </div>
              <span style={{ fontFamily: FONT_BODY, color: C.text }} className="text-sm font-semibold">{job.pickupAgent.name}</span>
            </div>
            <span className="flex items-center gap-1 text-xs" style={{ color: C.textDim, fontFamily: FONT_MONO }}><Phone size={12} /> {job.pickupAgent.phone}</span>
            <span className="flex items-center gap-1 text-xs" style={{ color: C.textDim, fontFamily: FONT_MONO }}><Truck size={12} /> {job.pickupAgent.vehicle}</span>
          </div>
        )}

        {job.pickupReport && <ConditionReportSummary label="Pickup condition" report={job.pickupReport} accent={accent} />}
        {job.dropReport && <ConditionReportSummary label="Drop-off condition" report={job.dropReport} accent={accent} />}

        {open && (
          <div className="mt-4">
            <div className="grid grid-cols-6 gap-0.5">
              {STAGES.map((s, i) => (
                <div key={s} className="flex flex-col items-center">
                  <div className="flex items-center w-full">
                    <div className="flex-1 h-0.5" style={{ background: i === 0 ? "transparent" : (i <= job.stage ? C.teal : C.border) }} />
                    <div
                      className="flex items-center justify-center rounded-full h-7 w-7 shrink-0 text-xs font-bold"
                      style={{
                        background: i <= job.stage ? GRAD_TEAL : C.surfaceAlt,
                        color: i <= job.stage ? C.bg : C.textDim,
                        fontFamily: FONT_MONO,
                      }}
                    >
                      {i < job.stage ? <Check size={14} /> : i + 1}
                    </div>
                    <div className="flex-1 h-0.5" style={{ background: i === STAGES.length - 1 ? "transparent" : (i < job.stage ? C.teal : C.border) }} />
                  </div>
                  <div style={{ fontFamily: FONT_BODY, color: C.textDim, fontSize: 9, lineHeight: 1.2 }} className="text-center mt-1.5 px-0.5 break-words">{s}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4" style={{ borderTop: `1px solid ${C.border}` }}>
              <div style={{ fontFamily: FONT_BODY, color: C.textDim }} className="text-sm flex flex-col gap-1">
                <span className="flex items-center gap-1"><MapPin size={14} className="shrink-0" /> {job.schedule.address}</span>
                <span className="flex items-center gap-1"><CalendarDays size={14} className="shrink-0" /> {job.schedule.date}, {job.schedule.slot}</span>
              </div>
              {job.stage < STAGES.length - 1 ? (
                <button
                  onClick={() => {
                    const next = job.stage + 1;
                    if (next === 1) onOpenReport(job.id, "pickup");
                    else if (next === STAGES.length - 1) onOpenReport(job.id, "drop");
                    else onAdvance(job.id);
                  }}
                  className="text-xs font-bold px-3 py-2 rounded uppercase tracking-wide"
                  style={{ background: GRAD_IGNITION, color: C.bg, fontFamily: FONT_BODY }}>
                  Simulate: mark "{STAGES[job.stage + 1]}"
                </button>
              ) : (
                <span className="text-xs font-bold flex items-center gap-1" style={{ color: C.teal, fontFamily: FONT_BODY }}>
                  <Check size={14} /> Delivered
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
