import { supabase } from "./supabaseClient";

// ---------------------------------------------------------------------------
// AUTH — identical to the customer app's auth. Garage staff sign in exactly
// the same way (Google / email+password / phone OTP) — the only difference
// is their `profiles.role`, which only an Admin can set. See GARAGE_SETUP.md.
// ---------------------------------------------------------------------------

export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin },
  });
  if (error) throw error;
}

export async function sendOtp(phone) {
  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) throw error;
}

export async function verifyOtp(phone, token) {
  const { data, error } = await supabase.auth.verifyOtp({ phone, token, type: "sms" });
  if (error) throw error;
  return data.session;
}

export async function signUpWithEmail(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

export async function resetPasswordForEmail(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
  if (error) throw error;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

export async function getMyProfile() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (error) throw error;
  return data;
}

// ---------------------------------------------------------------------------
// BOOKINGS
// ---------------------------------------------------------------------------

function mapBookingToJob(row) {
  return {
    id: row.display_id,
    dbId: row.id,
    status: row.status,
    stage: row.stage,
    service: {
      id: row.service_id,
      name: row.service_name,
      price: row.service_price_label,
      instant: row.is_instant,
      emergency: row.is_emergency,
    },
    vehicle: row.vehicles
      ? { make: row.vehicles.make, model: row.vehicles.model, reg: row.vehicles.reg_no, year: row.vehicles.year }
      : { make: "", model: "", reg: "", year: "" },
    schedule: { date: row.slot_date, slot: row.slot_label, address: row.address },
    declineReason: row.decline_reason,
    pickupAgent: row.pickup_agents
      ? { name: row.pickup_agents.name, phone: row.pickup_agents.phone, vehicle: row.pickup_agents.vehicle_desc }
      : null,
    pickupReport: row.condition_reports?.find((r) => r.report_type === "pickup") ?? null,
    dropReport: row.condition_reports?.find((r) => r.report_type === "drop") ?? null,
  };
}

// Requests waiting on this garage's decision. Any pending request is
// visible platform-wide until claimed — see the RLS comment in schema.sql.
export async function fetchPendingBookings() {
  const { data, error } = await supabase
    .from("bookings")
    .select("*, vehicles(*)")
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data.map(mapBookingToJob);
}

// Active bookings assigned to garages this staff member belongs to — this
// is the "My Bookings" tab: track progress, advance stage, capture
// condition reports.
export async function fetchAssignedBookings() {
  const { data: { user } } = await supabase.auth.getUser();
  const { data: assignments } = await supabase.from("garage_staff").select("garage_id").eq("profile_id", user.id);
  const garageIds = (assignments || []).map((a) => a.garage_id);
  if (garageIds.length === 0) return [];

  const { data, error } = await supabase
    .from("bookings")
    .select("*, vehicles(*), pickup_agents(*), condition_reports(*)")
    .in("garage_id", garageIds)
    .eq("status", "active")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(mapBookingToJob);
}

export async function fetchPickupAgents() {
  const { data, error } = await supabase.from("pickup_agents").select("*");
  if (error) throw error;
  return data;
}

// Approving also claims the booking for this staff member's garage — that's
// what `garage_id` gets set to here.
export async function approveBooking(bookingId, pickupAgentId, garageId) {
  const { error } = await supabase
    .from("bookings")
    .update({ status: "active", pickup_agent_id: pickupAgentId, garage_id: garageId })
    .eq("id", bookingId);
  if (error) throw error;
}

export async function declineBooking(bookingId, reason) {
  const { error } = await supabase.from("bookings").update({ status: "declined", decline_reason: reason }).eq("id", bookingId);
  if (error) throw error;
}

export async function advanceBookingStage(bookingId, nextStage) {
  const { error } = await supabase.from("bookings").update({ stage: nextStage }).eq("id", bookingId);
  if (error) throw error;
}

// The garage_id(s) this staff member is assigned to — needed to know which
// garage to claim a booking for on approval.
export async function fetchMyGarageIds() {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase.from("garage_staff").select("garage_id").eq("profile_id", user.id);
  if (error) throw error;
  return (data || []).map((r) => r.garage_id);
}

// ---------------------------------------------------------------------------
// CONDITION REPORTS
// ---------------------------------------------------------------------------

export async function uploadReportPhoto(bookingId, slotId, file) {
  const path = `${bookingId}/${slotId}-${Date.now()}.jpg`;
  const { error } = await supabase.storage.from("condition-reports").upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from("condition-reports").getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadSignatureDataUrl(bookingId, dataUrl) {
  const blob = await (await fetch(dataUrl)).blob();
  const path = `${bookingId}/signature-${Date.now()}.png`;
  const { error } = await supabase.storage.from("condition-reports").upload(path, blob);
  if (error) throw error;
  const { data } = supabase.storage.from("condition-reports").getPublicUrl(path);
  return data.publicUrl;
}

export async function saveConditionReport(bookingId, reportType, report) {
  const { error } = await supabase.from("condition_reports").insert({
    booking_id: bookingId,
    report_type: reportType,
    zones: report.zones,
    checklist: report.checklist,
    keys_handed_over: report.keys,
    odometer: report.odometer ? Number(report.odometer) : null,
    fuel_level: report.fuel,
    notes: report.notes,
    photo_urls: report.photoUrls || {},
    signature_url: report.signatureUrl || null,
  });
  if (error) throw error;
}
