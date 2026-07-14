import { useState, useEffect } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { C, FONT_BODY, FONT_DISPLAY } from "./data/theme";
import { STAGES } from "./data/mockData";
import { isSupabaseConfigured } from "./lib/supabaseClient";
import {
  getSession, onAuthStateChange, getMyProfile, signOut,
  fetchPendingBookings, fetchAssignedBookings, fetchPickupAgents, fetchMyGarageIds,
  approveBooking, declineBooking, advanceBookingStage,
  uploadReportPhoto, uploadSignatureDataUrl, saveConditionReport,
} from "./lib/api";

import LoginScreen from "./components/LoginScreen";
import NavBar from "./components/NavBar";
import ConditionReportForm from "./components/ConditionReportForm";
import QueueTab from "./tabs/QueueTab";
import BookingsTab from "./tabs/BookingsTab";

function LoadingScreen() {
  return (
    <div style={{ background: C.bg, minHeight: "100%" }} className="w-full flex items-center justify-center">
      <Loader2 size={28} color={C.textDim} className="animate-spin" />
    </div>
  );
}

function ConfigMissingScreen() {
  return (
    <div style={{ background: C.bg, minHeight: "100%" }} className="w-full flex items-center justify-center p-6">
      <div className="max-w-sm text-center">
        <ShieldAlert size={32} color={C.textDim} className="mx-auto mb-4" />
        <h1 style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-xl font-semibold mb-2">Backend not configured</h1>
        <p style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-sm">
          This app needs a connected Supabase project — copy <code>.env.example</code> to <code>.env</code> and fill in your project's values. See <code>GARAGE_SETUP.md</code>.
        </p>
      </div>
    </div>
  );
}

function AccessDeniedScreen({ role, onSignOut }) {
  return (
    <div style={{ background: C.bg, minHeight: "100%" }} className="w-full flex items-center justify-center p-6">
      <div className="max-w-sm text-center">
        <ShieldAlert size={32} color={C.rust} className="mx-auto mb-4" />
        <h1 style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-xl font-semibold mb-2">This account isn't garage staff</h1>
        <p style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-sm mb-6">
          Your account's role is <b style={{ color: C.text }}>{role || "customer"}</b>. Garage access has to be granted by an admin through the Admin portal — it's never self-serve, on purpose.
        </p>
        <button onClick={onSignOut} className="px-4 py-2 rounded-lg text-sm font-bold" style={{ background: C.surfaceAlt, color: C.text, fontFamily: FONT_BODY }}>
          Sign out
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [authChecked, setAuthChecked] = useState(false);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [garageIds, setGarageIds] = useState([]);
  const [pickupAgentsDb, setPickupAgentsDb] = useState([]);

  const [tab, setTab] = useState("queue");
  const [pendingJobs, setPendingJobs] = useState([]);
  const [assignedJobs, setAssignedJobs] = useState([]);
  const [declineDrafts, setDeclineDrafts] = useState({});
  const [reportModal, setReportModal] = useState(null); // { jobId, type }

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    getSession().then((s) => { setSession(s); setAuthChecked(true); });
    return onAuthStateChange((s) => setSession(s));
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    if (!session) { setProfile(null); return; }
    (async () => {
      const p = await getMyProfile();
      setProfile(p);
      if (p?.role === "garage_staff") {
        const [ids, agents] = await Promise.all([fetchMyGarageIds(), fetchPickupAgents()]);
        setGarageIds(ids);
        setPickupAgentsDb(agents);
        await refreshAll();
      }
    })();
  }, [session]);

  const refreshQueue = async () => setPendingJobs(await fetchPendingBookings());
  const refreshAssigned = async () => setAssignedJobs(await fetchAssignedBookings());
  const refreshAll = async () => { await Promise.all([refreshQueue(), refreshAssigned()]); };

  const approveJob = async (id) => {
    const job = pendingJobs.find((j) => j.id === id);
    if (!job) return;
    const agent = pickupAgentsDb.length ? pickupAgentsDb[Math.floor(Math.random() * pickupAgentsDb.length)] : null;
    const garageId = garageIds[0]; // MVP: staff assigned to more than one garage claim under the first — fine for a single-garage pilot, worth revisiting once you support multi-garage staff
    try {
      await approveBooking(job.dbId, agent?.id ?? null, garageId);
      await refreshAll();
    } catch (e) {
      alert("Couldn't approve: " + e.message);
    }
  };

  const declineJob = async (id) => {
    const job = pendingJobs.find((j) => j.id === id);
    if (!job) return;
    const reason = declineDrafts[id] || "No slots available at the requested time";
    try {
      await declineBooking(job.dbId, reason);
      setDeclineDrafts((d) => ({ ...d, [id]: "" }));
      await refreshQueue();
    } catch (e) {
      alert("Couldn't decline: " + e.message);
    }
  };

  const advanceJob = async (id) => {
    const job = assignedJobs.find((j) => j.id === id);
    if (!job) return;
    const nextStage = Math.min(job.stage + 1, STAGES.length - 1);
    try {
      await advanceBookingStage(job.dbId, nextStage);
      await refreshAssigned();
    } catch (e) {
      alert("Couldn't update status: " + e.message);
    }
  };

  const openReport = (jobId, type) => setReportModal({ jobId, type });

  const submitReport = async (report) => {
    if (!reportModal) return;
    const { jobId, type } = reportModal;
    const job = assignedJobs.find((j) => j.id === jobId);
    if (!job) { setReportModal(null); return; }

    try {
      // Upload each captured photo (currently a temporary in-browser blob URL
      // from ConditionReportForm) to real storage, then save the report row.
      const photoUrls = {};
      for (const [slotId, photo] of Object.entries(report.photos || {})) {
        const blob = await (await fetch(photo.url)).blob();
        const file = new File([blob], photo.name || `${slotId}.jpg`, { type: blob.type });
        photoUrls[slotId] = await uploadReportPhoto(job.dbId, slotId, file);
      }
      const signatureUrl = report.signature ? await uploadSignatureDataUrl(job.dbId, report.signature) : null;

      await saveConditionReport(job.dbId, type, { ...report, photoUrls, signatureUrl });

      const nextStage = type === "pickup" ? 1 : STAGES.length - 1;
      await advanceBookingStage(job.dbId, nextStage);
      await refreshAssigned();
    } catch (e) {
      alert("Couldn't save the report: " + e.message);
    } finally {
      setReportModal(null);
    }
  };

  const handleSignOut = () => { signOut().catch((e) => console.error(e)); };

  if (!isSupabaseConfigured) return <ConfigMissingScreen />;
  if (!authChecked) return <LoadingScreen />;
  if (!session) return <LoginScreen />;
  if (!profile) return <LoadingScreen />;
  if (profile.role !== "garage_staff") return <AccessDeniedScreen role={profile.role} onSignOut={handleSignOut} />;

  const userLabel = profile.full_name || profile.email || profile.phone || "";

  return (
    <div style={{ background: C.bg, minHeight: "100%", fontFamily: FONT_BODY }} className="w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Work+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        input::placeholder { color: ${C.textDim}; }
      `}</style>

      <NavBar tab={tab} setTab={setTab} pendingCount={pendingJobs.length} onSignOut={handleSignOut} userLabel={userLabel} />

      <div className="max-w-5xl mx-auto px-5 py-8">
        {tab === "queue" && (
          <QueueTab pendingJobs={pendingJobs} approveJob={approveJob} declineJob={declineJob} declineDrafts={declineDrafts} setDeclineDrafts={setDeclineDrafts} />
        )}
        {tab === "bookings" && (
          <BookingsTab jobs={assignedJobs} advanceJob={advanceJob} openReport={openReport} />
        )}
      </div>

      {reportModal && (
        <ConditionReportForm
          title={reportModal.type === "pickup" ? "Pickup condition report" : "Drop-off condition report"}
          accent={C.teal}
          onSubmit={submitReport}
          onCancel={() => setReportModal(null)}
        />
      )}
    </div>
  );
}
