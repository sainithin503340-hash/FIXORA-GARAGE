import { useState } from "react";
import { Camera, Gauge, Fuel, X, XCircle, ShieldCheck, ChevronRight, ChevronLeft, Check } from "lucide-react";
import { C, FONT_DISPLAY, FONT_BODY, FONT_MONO } from "../data/theme";
import { ZONES, STATUS_LEVELS, PHOTO_SLOTS, CHECKLIST_ITEMS } from "../data/mockData";
import CarZoneDiagram from "./CarZoneDiagram";
import SignaturePad from "./SignaturePad";

const STEP_LABELS = ["Exterior", "Checklist", "Photos", "Sign-off"];

export default function ConditionReportForm({ title, accent, onSubmit, onCancel }) {
  const [formStep, setFormStep] = useState(1);
  const [zones, setZones] = useState({});
  const [checklist, setChecklist] = useState(
    Object.fromEntries(CHECKLIST_ITEMS.map((c) => [c.id, true]))
  );
  const [keys, setKeys] = useState(2);
  const [odometer, setOdometer] = useState("");
  const [fuel, setFuel] = useState("Half");
  const [photos, setPhotos] = useState({});
  const [notes, setNotes] = useState("");
  const [signature, setSignature] = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  const toggleZone = (id) => setZones((z) => ({ ...z, [id]: ((z[id] || 0) + 1) % STATUS_LEVELS.length }));
  const toggleChecklist = (id) => setChecklist((c) => ({ ...c, [id]: !c[id] }));
  const uploadPhoto = (slotId, file) => {
    if (!file) return;
    setPhotos((p) => ({ ...p, [slotId]: { name: file.name, url: URL.createObjectURL(file) } }));
  };
  const removePhoto = (slotId) => setPhotos((p) => { const n = { ...p }; delete n[slotId]; return n; });

  const flaggedZones = ZONES.filter((z) => zones[z.id] > 0);

  const canNext = () => {
    if (formStep === 2) return odometer !== "";
    return true;
  };
  const canSubmit = confirmed && !!signature;

  const submit = () => {
    onSubmit({
      zones, flaggedZones: flaggedZones.map((z) => ({ id: z.id, label: z.label, status: zones[z.id] })),
      checklist, keys, odometer, fuel, photos, notes, signature,
      capturedAt: new Date().toLocaleString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="w-full sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5 sm:p-6" style={{ background: C.surface, border: `1px solid ${C.border}` }}>
        <div className="flex items-center justify-between mb-1">
          <h3 style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-xl font-semibold">{title}</h3>
          <button onClick={onCancel}><X size={20} color={C.textDim} /></button>
        </div>
        <p style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs mb-4">
          This gets timestamped and shown to the customer — record it accurately before driving off.
        </p>

        {/* step progress */}
        <div className="flex items-center gap-2 mb-6">
          {STEP_LABELS.map((label, i) => {
            const n = i + 1;
            return (
              <div key={label} className="flex items-center gap-2 flex-1">
                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{
                    fontFamily: FONT_MONO,
                    background: formStep >= n ? accent : C.surfaceAlt,
                    color: formStep >= n ? C.bg : C.textDim,
                  }}
                >
                  {formStep > n ? <Check size={13} /> : n}
                </div>
                <span className="text-[10px] uppercase tracking-wide hidden sm:inline" style={{ color: formStep === n ? C.text : C.textDim, fontFamily: FONT_BODY }}>{label}</span>
                {n < STEP_LABELS.length && <div className="flex-1 h-0.5" style={{ background: formStep > n ? accent : C.border }} />}
              </div>
            );
          })}
        </div>

        {/* ---- step 1: exterior zones ---- */}
        {formStep === 1 && (
          <div>
            <div className="mb-1 text-xs uppercase tracking-wide" style={{ color: C.textDim, fontFamily: FONT_BODY }}>
              Tap each panel to mark its condition
            </div>
            <CarZoneDiagram zones={zones} onToggle={toggleZone} />
            {flaggedZones.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {flaggedZones.map((z) => {
                  const lvl = STATUS_LEVELS[zones[z.id]];
                  return (
                    <span key={z.id} className="text-xs px-2 py-1 rounded-full" style={{ background: lvl.color + "22", color: lvl.color, fontFamily: FONT_BODY }}>
                      {z.label} · {lvl.label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ---- step 2: checklist + readings ---- */}
        {formStep === 2 && (
          <div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="flex items-center gap-2 p-3 rounded-lg" style={{ border: `1px solid ${C.border}` }}>
                <Gauge size={16} color={C.textDim} className="shrink-0" />
                <input type="number" placeholder="Odometer (km)" value={odometer} onChange={(e) => setOdometer(e.target.value)} className="flex-1 outline-none bg-transparent text-sm w-full" />
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg" style={{ border: `1px solid ${C.border}` }}>
                <Fuel size={16} color={C.textDim} className="shrink-0" />
                <select value={fuel} onChange={(e) => setFuel(e.target.value)} className="flex-1 outline-none bg-transparent text-sm w-full">
                  {["Empty", "Quarter", "Half", "Three-quarter", "Full"].map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>

            <div className="mb-1 text-xs uppercase tracking-wide" style={{ color: C.textDim, fontFamily: FONT_BODY }}>Handover checklist</div>
            <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${C.border}` }}>
              {CHECKLIST_ITEMS.map((item, i) => (
                <label key={item.id} className="flex items-center justify-between px-3 py-2.5 cursor-pointer"
                  style={{ borderTop: i === 0 ? "none" : `1px solid ${C.border}` }}>
                  <span style={{ color: C.text, fontFamily: FONT_BODY }} className="text-sm">{item.label}</span>
                  <input type="checkbox" checked={checklist[item.id]} onChange={() => toggleChecklist(item.id)} className="h-4 w-4" />
                </label>
              ))}
              <div className="flex items-center justify-between px-3 py-2.5" style={{ borderTop: `1px solid ${C.border}` }}>
                <span style={{ color: C.text, fontFamily: FONT_BODY }} className="text-sm">Keys handed over</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setKeys(Math.max(0, keys - 1))} className="h-6 w-6 rounded flex items-center justify-center" style={{ background: C.surfaceAlt }}>–</button>
                  <span style={{ fontFamily: FONT_MONO, color: C.text }} className="w-4 text-center text-sm">{keys}</span>
                  <button onClick={() => setKeys(keys + 1)} className="h-6 w-6 rounded flex items-center justify-center" style={{ background: C.surfaceAlt }}>+</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---- step 3: photos ---- */}
        {formStep === 3 && (
          <div>
            <div className="mb-1 text-xs uppercase tracking-wide" style={{ color: C.textDim, fontFamily: FONT_BODY }}>Capture photos from each angle</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
              {PHOTO_SLOTS.map((slot) => (
                <label key={slot.id} className="relative aspect-square rounded-lg flex flex-col items-center justify-center gap-1 cursor-pointer overflow-hidden"
                  style={{ background: C.surfaceAlt, border: `1px dashed ${C.border}` }}>
                  {photos[slot.id] ? (
                    <>
                      <img src={photos[slot.id].url} alt={slot.label} className="absolute inset-0 w-full h-full object-cover" />
                      <button onClick={(e) => { e.preventDefault(); removePhoto(slot.id); }} className="absolute top-1 right-1 rounded-full" style={{ background: C.bg }}>
                        <XCircle size={16} color={C.rust} />
                      </button>
                      <span className="absolute bottom-0 inset-x-0 text-center text-[9px] py-0.5" style={{ background: "rgba(0,0,0,0.6)", color: "white", fontFamily: FONT_BODY }}>{slot.label}</span>
                    </>
                  ) : (
                    <>
                      <Camera size={20} color={C.textDim} />
                      <span className="text-[10px] text-center px-1" style={{ color: C.textDim, fontFamily: FONT_BODY }}>{slot.label}</span>
                    </>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadPhoto(slot.id, e.target.files?.[0])} />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* ---- step 4: notes + signature ---- */}
        {formStep === 4 && (
          <div>
            <textarea placeholder="Any additional notes…" value={notes} onChange={(e) => setNotes(e.target.value)}
              rows={3} className="w-full p-3 rounded-lg text-sm outline-none mb-4" style={{ border: `1px solid ${C.border}`, background: "transparent", color: C.text }} />

            <div className="mb-1 text-xs uppercase tracking-wide" style={{ color: C.textDim, fontFamily: FONT_BODY }}>Agent signature</div>
            <SignaturePad onReady={setSignature} />

            <label className="flex items-start gap-2 mt-4 cursor-pointer">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="h-4 w-4 mt-0.5" />
              <span style={{ color: C.text, fontFamily: FONT_BODY }} className="text-xs">
                I confirm this report accurately reflects the vehicle's condition at this time.
              </span>
            </label>
          </div>
        )}

        {/* nav buttons */}
        <div className="flex gap-3 mt-6">
          {formStep > 1 && (
            <button onClick={() => setFormStep(formStep - 1)} className="px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1" style={{ color: C.textDim }}>
              <ChevronLeft size={15} /> Back
            </button>
          )}
          {formStep === 1 && (
            <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-bold" style={{ color: C.textDim }}>Cancel</button>
          )}
          {formStep < 4 ? (
            <button disabled={!canNext()} onClick={() => setFormStep(formStep + 1)}
              className="flex-1 px-5 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-1"
              style={{ background: canNext() ? accent : C.surfaceAlt, color: canNext() ? C.bg : C.textDim }}>
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button disabled={!canSubmit} onClick={submit}
              className="flex-1 px-5 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2"
              style={{ background: canSubmit ? accent : C.surfaceAlt, color: canSubmit ? C.bg : C.textDim }}>
              <ShieldCheck size={16} /> Submit report
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
