import { ThumbsUp, ThumbsDown, Store, CalendarDays, Clock, MapPin } from "lucide-react";
import { C, FONT_DISPLAY, FONT_BODY, FONT_MONO, GRAD_TEAL } from "../data/theme";
import { EmptyState } from "../components/Shared";

export default function QueueTab({ pendingJobs, approveJob, declineJob, declineDrafts, setDeclineDrafts }) {
  return (
    <div>
      <h2 style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-3xl font-semibold mb-1">Request queue</h2>
      <p className="text-sm mb-6" style={{ color: C.textDim }}>Approve a slot to claim it for your garage and assign a pickup executive, or decline with a reason.</p>

      {pendingJobs.length === 0 ? (
        <EmptyState icon={Store} text="No pending requests right now." />
      ) : (
        pendingJobs.map((j) => (
          <div key={j.id} className="mb-5 p-5 rounded-xl" style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div style={{ fontFamily: FONT_MONO, color: C.textDim }} className="text-xs">{j.id}</div>
                <div style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-xl font-semibold">{j.service.name}</div>
                <div style={{ fontFamily: FONT_BODY, color: C.textDim }} className="text-sm mt-1">{j.vehicle.make} {j.vehicle.model} · {j.vehicle.reg}</div>
              </div>
              <div style={{ fontFamily: FONT_BODY, color: C.text }} className="text-sm text-right">
                <div className="flex items-center gap-1 justify-end"><CalendarDays size={13} /> {j.schedule.date}</div>
                <div className="flex items-center gap-1 justify-end mt-1"><Clock size={13} /> {j.schedule.slot}</div>
                <div className="flex items-center gap-1 justify-end mt-1" style={{ color: C.textDim }}><MapPin size={13} /> {j.schedule.address}</div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4" style={{ borderTop: `1px solid ${C.border}` }}>
              <button onClick={() => approveJob(j.id)} className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold" style={{ background: GRAD_TEAL, color: C.bg }}>
                <ThumbsUp size={14} /> Approve & claim
              </button>
              <input placeholder="Reason if declining (optional)" value={declineDrafts[j.id] || ""}
                onChange={(e) => setDeclineDrafts({ ...declineDrafts, [j.id]: e.target.value })}
                className="flex-1 min-w-[160px] px-3 py-2 rounded-lg text-xs" style={{ border: `1px solid ${C.border}`, background: C.surfaceAlt, color: C.text }} />
              <button onClick={() => declineJob(j.id)} className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold" style={{ background: C.surfaceAlt, color: C.rust }}>
                <ThumbsDown size={14} /> Decline
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
