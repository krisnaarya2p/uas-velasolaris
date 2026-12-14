import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sun,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/StoreContext";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function AuthModal({ initialMode = "login", onClose }) {
  const { sendRegisterOtp, registerUser, loginUser, loginWithGoogle } =
    useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(initialMode); // "login" | "register"
  const [registerStep, setRegisterStep] = useState("form"); // "form" | "otp"
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    password_confirmation: "",
  });
  const [otpCode, setOtpCode] = useState("");
  const [otpDeliveryMode, setOtpDeliveryMode] = useState("email");
  const [otpNotice, setOtpNotice] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendingOtp, setResendingOtp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [completingSpin, setCompletingSpin] = useState(false);
  const [googleStatus, setGoogleStatus] = useState(
    GOOGLE_CLIENT_ID ? "loading" : "missing_key"
  );
  const [error, setError] = useState("");

  const googleBtnRef = useRef(null);
  const googleCallbackRef = useRef(null);
  const closeTimerRef = useRef(null);

  const finishWithSpin = useCallback(
    (user = null) => {
      setCompletingSpin(true);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        onClose?.();
        if (user?.role === "admin") {
          navigate("/admin", { replace: true });
        }
      }, 600);
    },
    [onClose, navigate]
  );

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    googleCallbackRef.current = async (response) => {
      if (!response?.credential) {
        setError("Token autentikasi Google tidak diterima. Silakan coba lagi.");
        return;
      }

      setError("");
      setGoogleSubmitting(true);
      const res = await loginWithGoogle(response.credential);
      setGoogleSubmitting(false);

      if (!res.ok) {
        setError(res.message || "Gagal masuk dengan akun Google.");
        return;
      }

      finishWithSpin(res.user);
    };
  }, [loginWithGoogle, finishWithSpin]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;
    if (mode === "register" && registerStep !== "form") return undefined;

    let cancelled = false;
    let attempts = 0;
    let timerId = null;

    const tryRenderGoogleButton = () => {
      if (cancelled) return;

      const googleId = window.google?.accounts?.id;
      const container = googleBtnRef.current;

      if (googleId && container) {
        googleId.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (resp) => googleCallbackRef.current?.(resp),
          auto_select: false,
        });

        container.innerHTML = "";
        const buttonWidth = Math.max(
          260,
          Math.min(390, container.offsetWidth || 360)
        );
        googleId.renderButton(container, {
          theme: "outline",
          size: "large",
          type: "standard",
          shape: "rectangular",
          text: mode === "register" ? "signup_with" : "signin_with",
          logo_alignment: "center",
          width: buttonWidth,
          locale: "id",
        });

        setGoogleStatus("ready");
        return;
      }

      attempts += 1;
      if (attempts < 30) {
        timerId = setTimeout(tryRenderGoogleButton, 150);
      } else {
        setGoogleStatus("unavailable");
      }
    };

    timerId = setTimeout(tryRenderGoogleButton, 0);

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [mode, registerStep]);

  const handleChange = (e) => {
    setError("");
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setRegisterStep("form");
    setOtpCode("");
    setOtpNotice("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || googleSubmitting || completingSpin) return;
    setError("");

    if (mode === "login") {
      setSubmitting(true);
      const res = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });
      setSubmitting(false);
      if (!res.ok) return setError(res.message);

      finishWithSpin(res.user);
      return;
    }

    if (registerStep === "form") {
      const cleanName = form.name.trim();
      const cleanEmail = form.email.trim().toLowerCase();

      if (!cleanName || !cleanEmail || form.password.length < 8) {
        return setError(
          "Lengkapi nama, email valid, dan password minimal 8 karakter."
        );
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
        return setError(
          "Format email tidak valid. Gunakan alamat Gmail/email aktif Anda."
        );
      }
      if (form.password !== form.password_confirmation) {
        return setError("Konfirmasi password tidak cocok.");
      }

      setSubmitting(true);
      const res = await sendRegisterOtp({
        name: cleanName,
        email: cleanEmail,
        phone: form.phone.trim(),
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      setSubmitting(false);

      if (!res.ok) return setError(res.message);

      setOtpDeliveryMode(res.deliveryMode || "email");
      setOtpNotice(res.message);
      setOtpCode("");
      setResendCooldown(45);
      setRegisterStep("otp");
      return;
    }

    const cleanOtp = otpCode.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      return setError("Masukkan 6 digit kode verifikasi yang dikirim ke email Anda.");
    }

    setSubmitting(true);
    const res = await registerUser({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
      password_confirmation: form.password_confirmation,
      otp_code: cleanOtp,
    });
    setSubmitting(false);

    if (!res.ok) return setError(res.message);
    finishWithSpin(res.user);
  };

  const handleResendOtp = async () => {
    if (resendingOtp || resendCooldown > 0 || submitting) return;
    setError("");
    setResendingOtp(true);
    const res = await sendRegisterOtp({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
      password_confirmation: form.password_confirmation,
    });
    setResendingOtp(false);

    if (!res.ok) {
      setError(res.message);
      return;
    }

    setOtpDeliveryMode(res.deliveryMode || "email");
    setOtpNotice(res.message);
    setResendCooldown(45);
  };

  const busy = submitting || googleSubmitting || completingSpin;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
      {busy && (
        <div
          aria-live="polite"
          aria-label="Memproses autentikasi"
          className="flex items-center justify-center"
        >
          <div className="relative flex h-14 w-14 items-center justify-center">
            <span className="h-14 w-14 animate-spin rounded-full border-4 border-white/25 border-t-amber-400" />
            <span className="absolute h-8 w-8 animate-spin rounded-full border-2 border-transparent border-b-white [animation-direction:reverse] [animation-duration:750ms]" />
          </div>
        </div>
      )}

      <div
        className={`animate-modal-pop relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl ${
          busy ? "hidden" : ""
        }`}
      >

        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
              <Sun className="h-3 w-3 text-amber-600" />
              Akun VelaSolaris
            </span>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              {mode === "login"
                ? "Masuk ke Akun Anda"
                : registerStep === "otp"
                  ? "Verifikasi Email Anda"
                  : "Daftar Akun VelaSolaris"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {mode === "login"
                ? "Gunakan email & password terdaftar atau masuk cepat lewat Google."
                : registerStep === "otp"
                  ? "Masukkan 6 digit kode verifikasi agar alamat email terkonfirmasi."
                  : "Daftar instan pakai Google atau isi alamat Gmail/email aktif Anda."}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => onClose?.()}
            aria-label="Tutup modal autentikasi"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => handleSwitchMode("login")}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === "login"
                ? "bg-amber-500 text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleSwitchMode("register")}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === "register"
                ? "bg-amber-500 text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Daftar
          </button>
        </div>

        {mode === "login" ? (
          <>
            <form
              key="login"
              onSubmit={handleSubmit}
              className="animate-tab-enter mt-4 space-y-3"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="nama@gmail.com"
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Masukkan password"
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-10 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Sembunyikan password" : "Lihat password"
                    }
                    className="absolute right-2.5 top-2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="animate-tab-enter rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>Masuk ke VelaSolaris</span>
              </button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-medium text-slate-400">
                atau lanjutkan dengan
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="space-y-2">
              <div
                ref={googleBtnRef}
                className="flex min-h-[44px] w-full items-center justify-center overflow-hidden transition-transform duration-200 hover:scale-[1.01]"
              />

              {googleStatus === "loading" && !busy && (
                <p className="text-center text-[11px] text-slate-400">
                  Memuat opsi masuk dengan Google...
                </p>
              )}

              {googleStatus === "unavailable" && (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-[11px] text-amber-800">
                  Tombol Google Sign-In gagal dimuat. Periksa koneksi internet
                  atau muat ulang halaman.
                </p>
              )}

              {googleStatus === "missing_key" && (
                <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-[11px] text-slate-500">
                  Google Sign-In belum dikonfigurasi (`VITE_GOOGLE_CLIENT_ID`).
                </p>
              )}

              <p className="text-center text-[11px] text-slate-500">
                Belum punya akun? Akun Gmail Google Anda otomatis terdaftar saat
                masuk.
              </p>
            </div>
          </>
        ) : registerStep === "form" ? (
          <div
            key="register-form"
            className="animate-tab-enter mt-4 space-y-3"
          >
            {/* Tombol Google di atas layaknya e-commerce modern */}
            <div className="space-y-2">
              <div
                ref={googleBtnRef}
                className="flex min-h-[44px] w-full items-center justify-center overflow-hidden transition-transform duration-200 hover:scale-[1.01]"
              />

              {googleStatus === "loading" && !busy && (
                <p className="text-center text-[11px] text-slate-400">
                  Memuat opsi daftar dengan Google...
                </p>
              )}

              {googleStatus === "unavailable" && (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-[11px] text-amber-800">
                  Tombol Google Sign-In gagal dimuat. Periksa koneksi internet
                  atau muat ulang halaman.
                </p>
              )}

              {googleStatus === "missing_key" && (
                <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-[11px] text-slate-500">
                  Google Sign-In belum dikonfigurasi (`VITE_GOOGLE_CLIENT_ID`).
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 py-1">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-medium text-slate-400">
                atau daftar dengan email
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Krisna Putra"
                      className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    No. WhatsApp{" "}
                    <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="08xxxxxxxxxx"
                      className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Aktif (Gmail / Email Asli)
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Contoh: nama@gmail.com"
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Kode verifikasi OTP 6 digit akan dikirim ke alamat ini untuk
                  memastikan email valid &amp; aktif.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      required
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Min. 8 karakter"
                      className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-10 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Sembunyikan password" : "Lihat password"
                      }
                      className="absolute right-2.5 top-2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Konfirmasi Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="password_confirmation"
                      required
                      value={form.password_confirmation}
                      onChange={handleChange}
                      placeholder="Ulangi password"
                      className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-10 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Sembunyikan konfirmasi password"
                          : "Lihat konfirmasi password"
                      }
                      className="absolute right-2.5 top-2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {error && (
                <p className="animate-tab-enter rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>Daftar &amp; Kirim Kode Verifikasi</span>
              </button>
            </form>
          </div>
        ) : (
          <form
            key="register-otp"
            onSubmit={handleSubmit}
            className="animate-tab-enter mt-4 space-y-4"
          >
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-bold text-slate-900">
                    Masukkan Kode OTP 6 Digit
                  </p>
                  <p className="break-words text-[11px] leading-relaxed text-slate-600">
                    Dikirim ke{" "}
                    <strong className="text-slate-900">{form.email}</strong>
                  </p>
                </div>
              </div>

              {otpNotice && (
                <p
                  className={`mt-3 rounded-lg px-3 py-2 text-[11px] leading-relaxed ${
                    otpDeliveryMode === "log"
                      ? "border border-amber-300 bg-white text-amber-900"
                      : "border border-emerald-200 bg-emerald-50 text-emerald-900"
                  }`}
                >
                  {otpNotice}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Kode Verifikasi (6 Digit)
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => {
                  setError("");
                  setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                }}
                placeholder="• • • • • •"
                className="w-full rounded-xl border border-slate-300 py-3 text-center font-mono text-2xl font-bold tracking-[0.5em] text-slate-900 transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            {error && (
              <p className="animate-tab-enter rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || otpCode.length !== 6}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Verifikasi &amp; Buat Akun</span>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setRegisterStep("form");
                  setError("");
                }}
                className="inline-flex items-center gap-1 font-medium text-slate-600 transition hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Ubah email / data</span>
              </button>

              <button
                type="button"
                disabled={resendCooldown > 0 || resendingOtp}
                onClick={handleResendOtp}
                className="inline-flex items-center gap-1 font-semibold text-amber-700 transition hover:text-amber-800 disabled:cursor-not-allowed disabled:text-slate-400"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${resendingOtp ? "animate-spin" : ""}`}
                />
                <span>
                  {resendingOtp
                    ? "Mengirim ulang..."
                    : resendCooldown > 0
                      ? `Kirim ulang (${resendCooldown}d)`
                      : "Kirim ulang kode"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
