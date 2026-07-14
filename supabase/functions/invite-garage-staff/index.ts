// supabase/functions/invite-garage-staff/index.ts
//
// Why this has to be a server-side function and not a client-side call:
// creating an auth user and assigning a privileged role (garage_staff)
// requires the SERVICE ROLE key, which bypasses Row Level Security
// entirely. That key must never ship in frontend code — anyone could open
// devtools and grant themselves admin. Edge Functions run on Supabase's
// servers, so the key stays server-side, and the browser only ever talks
// to this function over HTTPS with the caller's normal (limited) session.
//
// Deploy with:
//   supabase functions deploy invite-garage-staff
//
// Requires these secrets to be set (Supabase automatically provides the
// first two; you don't need to set them yourself):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (req) => {
  try {
    const { email, garageId } = await req.json();
    if (!email || !garageId) {
      return new Response(JSON.stringify({ error: "email and garageId are required" }), { status: 400 });
    }

    // Client scoped to the CALLER's own session (their JWT from the
    // Authorization header) — used only to check "is this person an admin?"
    // This respects RLS, so it can only ever read the caller's own profile.
    const callerClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: req.headers.get("Authorization")! } } }
    );

    const { data: { user: caller } } = await callerClient.auth.getUser();
    if (!caller) {
      return new Response(JSON.stringify({ error: "Not signed in" }), { status: 401 });
    }

    const { data: callerProfile } = await callerClient.from("profiles").select("role").eq("id", caller.id).single();
    if (callerProfile?.role !== "admin") {
      return new Response(JSON.stringify({ error: "Only admins can invite garage staff" }), { status: 403 });
    }

    // Admin client — service_role key, bypasses RLS. Only reachable from
    // here, never from the browser.
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Creates the auth user (if they don't already exist) and emails them
    // an invite link to set their password.
    const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email);
    if (inviteError) {
      return new Response(JSON.stringify({ error: inviteError.message }), { status: 400 });
    }

    const newUserId = invited.user.id;

    // The handle_new_user trigger already created a `profiles` row with the
    // default 'customer' role — promote it to garage_staff.
    const { error: profileError } = await adminClient
      .from("profiles")
      .update({ role: "garage_staff" })
      .eq("id", newUserId);
    if (profileError) {
      return new Response(JSON.stringify({ error: profileError.message }), { status: 400 });
    }

    const { error: assignError } = await adminClient
      .from("garage_staff")
      .insert({ profile_id: newUserId, garage_id: garageId });
    if (assignError) {
      return new Response(JSON.stringify({ error: assignError.message }), { status: 400 });
    }

    return new Response(JSON.stringify({ success: true, userId: newUserId }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500 });
  }
});
