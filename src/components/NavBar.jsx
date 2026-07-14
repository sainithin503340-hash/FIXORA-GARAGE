import { Truck, Store, ClipboardList } from "lucide-react";
import { C, FONT_DISPLAY, FONT_BODY, FONT_MONO, GRAD_TEAL } from "../data/theme";

function TabButton({ id, label, icon: Icon, badge, tab, setTab }) {
  return (
    <button
      onClick={() => setTab(id)}
      className="relative flex items-center gap-2 px-4 py-3 text-sm font-bold uppercase tracking-wide shrink-0 whitespace-nowrap"
      style={{ fontFamily: FONT_BODY, color: tab === id ? C.teal : C.textDim, borderBottom: `3px solid ${tab === id ? C.teal : "transparent"}` }}
    >
      <Icon size={16} /> {label}
      {badge > 0 && (
        <span className="absolute -top-1 -right-1 flex items-center justify-center rounded-full text-[10px] font-bold h-4 w-4" style={{ background: C.rust, color: "white", fontFamily: FONT_MONO }}>
          {badge}
        </span>
      )}
    </button>
  );
}

export default function NavBar({ tab, setTab, pendingCount, onSignOut, userLabel }) {
  return (
    <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}` }} className="sticky top-0 z-10">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-5 py-3 gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <div style={{ background: GRAD_TEAL }} className="h-8 w-8 rounded-md flex items-center justify-center shrink-0">
            <Truck size={18} color={C.bg} />
          </div>
          <span style={{ fontFamily: FONT_DISPLAY, color: C.text, letterSpacing: 0.5 }} className="text-xl sm:text-2xl font-bold whitespace-nowrap">
            <span className="sm:hidden">VAHANA</span>
            <span className="hidden sm:inline">VAHANA RAKSHA</span>
          </span>
          <span style={{ fontFamily: FONT_MONO, color: C.textDim, border: `1px solid ${C.border}` }} className="text-[10px] uppercase px-2 py-0.5 rounded-full ml-1 hidden sm:inline">
            Garage portal
          </span>
          {userLabel && <span style={{ fontFamily: FONT_BODY, color: C.textDim }} className="text-xs ml-1 hidden md:inline">{userLabel}</span>}
        </div>
        <button onClick={onSignOut} className="text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap shrink-0" style={{ background: C.surfaceAlt, color: C.textDim, fontFamily: FONT_BODY }}>
          Sign out
        </button>
      </div>
      <div className="max-w-5xl mx-auto px-5 flex overflow-x-auto" style={{ borderTop: `1px solid ${C.border}` }}>
        <TabButton id="queue" label="Request queue" icon={Store} badge={pendingCount} tab={tab} setTab={setTab} />
        <TabButton id="bookings" label="My bookings" icon={ClipboardList} tab={tab} setTab={setTab} />
      </div>
    </div>
  );
}
