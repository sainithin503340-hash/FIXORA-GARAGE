// The garage app has no mock/demo data of its own — it's a real tool for
// real garage staff, so it always talks to Supabase (see lib/supabaseClient.js:
// there's no "local demo mode" fallback here like the customer app has).
//
// STAGES is kept here (not fetched from the DB) because it's a fixed part
// of the booking lifecycle, same as in the customer app and the database's
// `bookings.stage` column (0-5).

export const STAGES = ["Booked", "Picked Up", "In Service", "Quality Check", "Out for Delivery", "Delivered"];

// Top-down inspection zones for the condition report diagram. viewBox is 0 0 200 380.
// shape: "rect" -> {x,y,w,h}  |  "circle" -> {cx,cy,r}
export const ZONES = [
  { id: "front_bumper", label: "Front Bumper", shape: "rect", x: 42, y: 8, w: 116, h: 30 },
  { id: "hood", label: "Bonnet", shape: "rect", x: 42, y: 40, w: 116, h: 68 },
  { id: "windshield", label: "Windshield", shape: "rect", x: 52, y: 110, w: 96, h: 28 },
  { id: "roof", label: "Roof", shape: "rect", x: 52, y: 140, w: 96, h: 88 },
  { id: "rear_windshield", label: "Rear Windshield", shape: "rect", x: 52, y: 230, w: 96, h: 28 },
  { id: "trunk", label: "Boot", shape: "rect", x: 42, y: 260, w: 116, h: 68 },
  { id: "rear_bumper", label: "Rear Bumper", shape: "rect", x: 42, y: 330, w: 116, h: 30 },
  { id: "door_fl", label: "Front Left Door", shape: "rect", x: 20, y: 140, w: 28, h: 44 },
  { id: "door_rl", label: "Rear Left Door", shape: "rect", x: 20, y: 186, w: 28, h: 44 },
  { id: "door_fr", label: "Front Right Door", shape: "rect", x: 152, y: 140, w: 28, h: 44 },
  { id: "door_rr", label: "Rear Right Door", shape: "rect", x: 152, y: 186, w: 28, h: 44 },
  { id: "mirror_l", label: "Left Mirror", shape: "rect", x: 8, y: 128, w: 14, h: 20 },
  { id: "mirror_r", label: "Right Mirror", shape: "rect", x: 178, y: 128, w: 14, h: 20 },
  { id: "wheel_fl", label: "Front Left Tyre", shape: "circle", cx: 28, cy: 96, r: 15 },
  { id: "wheel_fr", label: "Front Right Tyre", shape: "circle", cx: 172, cy: 96, r: 15 },
  { id: "wheel_rl", label: "Rear Left Tyre", shape: "circle", cx: 28, cy: 282, r: 15 },
  { id: "wheel_rr", label: "Rear Right Tyre", shape: "circle", cx: 172, cy: 282, r: 15 },
];

export const STATUS_LEVELS = [
  { value: 0, label: "OK", color: "transparent" },
  { value: 1, label: "Minor", color: "#FFC24B" },
  { value: 2, label: "Major", color: "#FF5470" },
];

export const PHOTO_SLOTS = [
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
  { id: "left", label: "Left Side" },
  { id: "right", label: "Right Side" },
  { id: "dashboard", label: "Dashboard / Odometer" },
];

export const CHECKLIST_ITEMS = [
  { id: "spareTyre", label: "Spare tyre present" },
  { id: "toolkit", label: "Jack & toolkit present" },
  { id: "documents", label: "RC / insurance copy in car" },
  { id: "musicSystem", label: "Music system working" },
  { id: "ac", label: "AC / climate control working" },
];
