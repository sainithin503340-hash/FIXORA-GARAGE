import { useState, useEffect } from "react";
import { Truck, Phone, Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, Loader2, Check } from "lucide-react";
import { C, FONT_DISPLAY, FONT_BODY, FONT_MONO, GRAD_IGNITION } from "../data/theme";
import { signInWithGoogle, sendOtp, verifyOtp, signInWithEmail, signUpWithEmail, resetPasswordForEmail } from "../lib/api";
import CarArt from "./CarArt";
import BikeArt from "./BikeArt";

const TIPS = [
  { quote: "A well-maintained vehicle isn't an expense — it's insurance against a bad day.", art: "car" },
  { quote: "Check your tyre pressure monthly. It's the cheapest way to add life to your tyres.", art: "bike" },
  { quote: "Regular oil changes can add years to your engine's life — don't wait for the warning light.", art: "car" },
  { quote: "Your bike's chain wants lube every 500 km. It'll thank you with a smoother, quieter ride.", art: "bike" },
  { quote: "A clean car isn't just about looks — it protects the paint from rust and road grime.", art: "car" },
  { quote: "Brake pads don't warn you until it's too late. Get them checked every 10,000 km.", art: "bike" },
];

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.87 2.7-6.62z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.83.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.95v2.33A9 9 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.16.28-1.7V4.97H.95A9 9 0 0 0 0 9c0 1.45.35 2.83.95 4.03l3-2.33z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .95 4.97l3 2.33C4.66 5.17 6.65 3.58 9 3.58z" />
    </svg>
  );
}

// Left-hand decorative panel — rotates through car/bike art + a care tip
// every few seconds. Purely visual, no auth logic lives here.
function ShowcasePanel({ compact }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % TIPS.length), 5000);
    return () => clearInterval(id);
  }, []);

  const tip = TIPS[index];

  if (compact) {
    return (
      <div className="lg:hidden mb-6 p-4 rounded-2xl overflow-hidden relative" style={{ background: `linear-gradient(160deg, ${C.surface}, ${C.bg})`, border: `1px solid ${C.border}` }}>
        <div className="w-32 mx-auto mb-2 opacity-90">
          {tip.art === "car" ? <CarArt /> : <BikeArt />}
        </div>
        <p style={{ color: C.text, fontFamily: FONT_BODY }} className="text-xs text-center leading-relaxed">"{tip.quote}"</p>
      </div>
    );
  }

  return (
    <div className="hidden lg:flex w-1/2 flex-col items-center justify-center p-12 relative overflow-hidden" style={{ background: `linear-gradient(160deg, ${C.surface}, ${C.bg})` }}>
      <div className="absolute inset-0 opacity-40" style={{ background: `radial-gradient(circle at 50% 40%, ${tip.art === "car" ? C.amberA : C.teal}22, transparent 60%)` }} />
      <div className="relative z-10 flex items-center gap-2 mb-10 self-start">
        <div style={{ background: GRAD_IGNITION }} className="h-8 w-8 rounded-md flex items-center justify-center">
          <Truck size={16} color={C.bg} />
        </div>
        <span style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-xl font-bold">VAHANA RAKSHA</span>
      </div>

      <div className="relative z-10 w-full max-w-sm">
        {tip.art === "car" ? <CarArt /> : <BikeArt />}
      </div>

      <div className="relative z-10 max-w-sm mt-8 text-center">
        <p style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-2xl leading-snug font-medium">"{tip.quote}"</p>
        <div className="flex items-center justify-center gap-1.5 mt-6">
          {TIPS.map((_, i) => (
            <span key={i} className="h-1.5 rounded-full transition-all" style={{ width: i === index ? 20 : 6, background: i === index ? C.amberB : C.border }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LoginScreen() {
  const [view, setView] = useState("options"); // options | phone | phone-otp | email
  const [emailMode, setEmailMode] = useState("signin"); // signin | signup | forgot

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const resetMessages = () => { setError(""); setMessage(""); };

  const handleGoogle = async () => {
    resetMessages(); setLoading(true);
    try {
      await signInWithGoogle(); // redirects the browser — no further code runs here
    } catch (e) {
      setError(e.message || "Couldn't start Google sign-in.");
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!phone) return;
    resetMessages(); setLoading(true);
    try {
      await sendOtp(phone);
      setView("phone-otp");
    } catch (e) {
      setError(e.message || "Couldn't send the code. Check the number and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) return;
    resetMessages(); setLoading(true);
    try {
      await verifyOtp(phone, otp); // onAuthStateChange in App.jsx picks up the new session
    } catch (e) {
      setError(e.message || "That code didn't work — check it and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async () => {
    if (!email || (emailMode !== "forgot" && !password)) return;
    resetMessages(); setLoading(true);
    try {
      if (emailMode === "signin") {
        await signInWithEmail(email, password); // onAuthStateChange picks up the session
      } else if (emailMode === "signup") {
        await signUpWithEmail(email, password);
        setMessage("Account created — check your email to confirm, then sign in.");
        setEmailMode("signin");
      } else if (emailMode === "forgot") {
        await resetPasswordForEmail(email);
        setMessage("Password reset link sent — check your email.");
      }
    } catch (e) {
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const backToOptions = () => { setView("options"); resetMessages(); };

  return (
    <div style={{ background: C.bg, minHeight: "100%" }} className="w-full flex">
      <ShowcasePanel />

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6" style={{ fontFamily: FONT_BODY }}>
        <div className="max-w-sm w-full">
          <ShowcasePanel compact />

          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div style={{ background: GRAD_IGNITION }} className="h-9 w-9 rounded-md flex items-center justify-center">
              <Truck size={20} color={C.bg} />
            </div>
            <span style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-2xl font-bold">VAHANA RAKSHA</span>
          </div>

          <div className="p-6 rounded-2xl" style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <h1 style={{ fontFamily: FONT_DISPLAY, color: C.text }} className="text-xl font-semibold text-center mb-1">
              {view === "email" && emailMode === "signup" ? "Create your account"
                : view === "email" && emailMode === "forgot" ? "Reset your password"
                : "Sign in"}
            </h1>
            <p style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs text-center mb-6">Your bookings, tracking, and reports — all in one place.</p>

            {error && (
              <div className="mb-4 px-3 py-2 rounded-lg text-xs" style={{ background: "#3A1F22", color: "#FF8A9A", fontFamily: FONT_BODY }}>
                {error}
              </div>
            )}
            {message && (
              <div className="mb-4 px-3 py-2 rounded-lg text-xs flex items-start gap-2" style={{ background: "#173A2E", color: "#7FE0B8", fontFamily: FONT_BODY }}>
                <Check size={14} className="shrink-0 mt-0.5" /> {message}
              </div>
            )}

            {/* ---- top-level options ---- */}
            {view === "options" && (
              <>
                <button onClick={handleGoogle} disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 py-3 rounded-lg text-sm font-semibold"
                  style={{ background: "white", color: "#1F1F1F" }}>
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <GoogleMark />}
                  Continue with Google
                </button>

                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px" style={{ background: C.border }} />
                  <span style={{ color: C.textDim, fontFamily: FONT_MONO }} className="text-[10px] uppercase">or</span>
                  <div className="flex-1 h-px" style={{ background: C.border }} />
                </div>

                <div className="flex flex-col gap-2.5">
                  <button onClick={() => { setView("email"); setEmailMode("signin"); resetMessages(); }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold"
                    style={{ background: C.surfaceAlt, color: C.text, border: `1px solid ${C.border}` }}>
                    <Mail size={16} /> Continue with email
                  </button>
                  <button onClick={() => { setView("phone"); resetMessages(); }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold"
                    style={{ background: C.surfaceAlt, color: C.text, border: `1px solid ${C.border}` }}>
                    <Phone size={16} /> Continue with phone number
                  </button>
                </div>
              </>
            )}

            {/* ---- phone: enter number ---- */}
            {view === "phone" && (
              <div>
                <label style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs mb-1.5 block">Phone number</label>
                <input
                  type="tel" placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-3 rounded-lg text-sm mb-4" style={{ border: `1px solid ${C.border}`, background: C.surfaceAlt, color: C.text }}
                />
                <button onClick={handleSendOtp} disabled={!phone || loading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold"
                  style={{ background: phone ? GRAD_IGNITION : C.surfaceAlt, color: phone ? C.bg : C.textDim }}>
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <>Send code <ArrowRight size={15} /></>}
                </button>
                <button onClick={backToOptions} className="w-full flex items-center justify-center gap-1 text-xs mt-4" style={{ color: C.textDim, fontFamily: FONT_BODY }}>
                  <ArrowLeft size={12} /> Back to sign-in options
                </button>
              </div>
            )}

            {/* ---- phone: enter OTP ---- */}
            {view === "phone-otp" && (
              <div>
                <label style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs mb-1.5 block">Enter the code sent to {phone}</label>
                <input
                  type="text" inputMode="numeric" placeholder="123456" value={otp} onChange={(e) => setOtp(e.target.value)}
                  className="w-full p-3 rounded-lg text-sm mb-4 tracking-[0.3em] text-center" style={{ border: `1px solid ${C.border}`, background: C.surfaceAlt, color: C.text, fontFamily: FONT_MONO }}
                />
                <button onClick={handleVerifyOtp} disabled={!otp || loading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold"
                  style={{ background: otp ? GRAD_IGNITION : C.surfaceAlt, color: otp ? C.bg : C.textDim }}>
                  {loading ? <Loader2 size={16} className="animate-spin" /> : "Verify & sign in"}
                </button>
                <button onClick={() => setView("phone")} className="w-full flex items-center justify-center gap-1 text-xs mt-4" style={{ color: C.textDim, fontFamily: FONT_BODY }}>
                  <ArrowLeft size={12} /> Use a different number
                </button>
              </div>
            )}

            {/* ---- email + password ---- */}
            {view === "email" && (
              <div>
                <label style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs mb-1.5 block">Email</label>
                <div className="relative mb-4">
                  <Mail size={15} color={C.textDim} className="absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 pl-9 rounded-lg text-sm" style={{ border: `1px solid ${C.border}`, background: C.surfaceAlt, color: C.text }}
                  />
                </div>

                {emailMode !== "forgot" && (
                  <>
                    <div className="flex items-center justify-between mb-1.5">
                      <label style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs">Password</label>
                      {emailMode === "signin" && (
                        <button onClick={() => { setEmailMode("forgot"); resetMessages(); }} style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs underline">
                          Forgot?
                        </button>
                      )}
                    </div>
                    <div className="relative mb-4">
                      <Lock size={15} color={C.textDim} className="absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)}
                        className="w-full p-3 pl-9 pr-9 rounded-lg text-sm" style={{ border: `1px solid ${C.border}`, background: C.surfaceAlt, color: C.text }}
                      />
                      <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
                        {showPassword ? <EyeOff size={15} color={C.textDim} /> : <Eye size={15} color={C.textDim} />}
                      </button>
                    </div>
                  </>
                )}

                <button onClick={handleEmailSubmit} disabled={!email || (emailMode !== "forgot" && !password) || loading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold"
                  style={{ background: email ? GRAD_IGNITION : C.surfaceAlt, color: email ? C.bg : C.textDim }}>
                  {loading ? <Loader2 size={16} className="animate-spin" /> : (
                    emailMode === "signin" ? <>Sign in <ArrowRight size={15} /></>
                      : emailMode === "signup" ? <>Create account <ArrowRight size={15} /></>
                      : <>Send reset link <ArrowRight size={15} /></>
                  )}
                </button>

                <div className="text-center mt-4">
                  {emailMode === "signin" && (
                    <button onClick={() => { setEmailMode("signup"); resetMessages(); }} style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs">
                      New here? <span style={{ color: C.text, fontWeight: 600 }}>Create an account</span>
                    </button>
                  )}
                  {emailMode === "signup" && (
                    <button onClick={() => { setEmailMode("signin"); resetMessages(); }} style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs">
                      Already have an account? <span style={{ color: C.text, fontWeight: 600 }}>Sign in</span>
                    </button>
                  )}
                  {emailMode === "forgot" && (
                    <button onClick={() => { setEmailMode("signin"); resetMessages(); }} style={{ color: C.textDim, fontFamily: FONT_BODY }} className="text-xs">
                      Back to sign in
                    </button>
                  )}
                </div>

                <button onClick={backToOptions} className="w-full flex items-center justify-center gap-1 text-xs mt-3 pt-3" style={{ color: C.textDim, fontFamily: FONT_BODY, borderTop: `1px solid ${C.border}` }}>
                  <ArrowLeft size={12} /> Back to sign-in options
                </button>
              </div>
            )}
          </div>

          <p style={{ color: C.textDim, fontFamily: FONT_MONO }} className="text-[10px] text-center mt-6">
            By continuing you agree to Vahana Raksha's Terms & Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
