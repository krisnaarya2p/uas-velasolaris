import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  X,
} from "lucide-react";
import {
  useAuth,
  useCartOrder,
  useEngagement,
} from "../context/StoreContext";
import UserAvatar from "../components/UserAvatar";
import { ADMIN_NAV_ITEMS } from "../utils/adminNav";
import logoVela from "../assets/logo-velasolaris.png";

function AdminShell({ currentUser, logoutUser }) {
  const location = useLocation();
  const { orders } = useCartOrder();
  const { consultations } = useEngagement();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const pendingOrders = orders.filter((o) => o.raw_status === "pending").length;
  const pendingConsultations = consultations.filter(
    (c) => c.raw_status === "pending"
  ).length;
  const badgeCounts = {
    pendingOrders,
    pendingConsultations,
  };

  const activeItem =
    ADMIN_NAV_ITEMS.find((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to)
    ) || ADMIN_NAV_ITEMS[0];

  const closeMobileDrawer = () => setMobileDrawerOpen(false);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 md:flex">
      {mobileDrawerOpen && (
        <div
          role="presentation"
          onClick={closeMobileDrawer}
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Admin (Desktop Collapsible & Mobile Slide-over Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col justify-between border-r border-slate-800 bg-slate-900 text-slate-100 transition-all duration-250 ease-out md:sticky md:top-0 md:h-screen md:shrink-0 md:translate-x-0 ${
          mobileDrawerOpen ? "translate-x-0" : "-translate-x-full"
        } ${sidebarCollapsed ? "w-64 md:w-[76px]" : "w-64"}`}
      >
        <div>
          <div
            className={`flex items-center border-b border-slate-800 px-4 py-4 ${
              sidebarCollapsed ? "md:justify-center" : "justify-between"
            }`}
          >
            <Link
              to="/admin"
              onClick={closeMobileDrawer}
              className="group flex items-center gap-2.5 font-bold"
              title="Dashboard Admin VelaSolaris"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg transition-transform duration-200 group-hover:scale-105">
                <img
                  src={logoVela}
                  alt="Logo VelaSolaris"
                  className="h-full w-full translate-y-[18%] scale-[2] object-contain"
                />
              </span>
              {!sidebarCollapsed && (
                <div>
                  <span className="block text-sm leading-none">
                    VelaSolaris
                  </span>
                  <span className="text-[11px] font-medium text-amber-400">
                    Admin Panel
                  </span>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={closeMobileDrawer}
              aria-label="Tutup menu admin"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white md:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1 p-3">
            {ADMIN_NAV_ITEMS.map(({ to, label, icon: Icon, end, badgeKey }) => {
              const badgeCount = badgeKey ? badgeCounts[badgeKey] || 0 : 0;

              return (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={closeMobileDrawer}
                  title={sidebarCollapsed ? label : undefined}
                  className={({ isActive }) =>
                    `group relative flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                      sidebarCollapsed
                        ? "md:justify-center md:px-0"
                        : "justify-between gap-2.5"
                    } ${
                      isActive
                        ? "bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20"
                        : "text-slate-300 hover:translate-x-0.5 hover:bg-slate-800 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                        <span
                          className={`truncate ${
                            sidebarCollapsed ? "md:hidden" : ""
                          }`}
                        >
                          {label}
                        </span>
                      </span>

                      {badgeCount > 0 && (
                        <>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums ${
                              sidebarCollapsed ? "md:hidden" : ""
                            } ${
                              isActive
                                ? "bg-slate-950 text-amber-400"
                                : "bg-amber-500/20 text-amber-300"
                            }`}
                          >
                            {badgeCount > 99 ? "99+" : badgeCount}
                          </span>
                          {sidebarCollapsed && (
                            <span className="hidden h-2 w-2 rounded-full bg-amber-400 md:absolute md:right-2 md:top-2 md:block" />
                          )}
                        </>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-800 p-3">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-800/70 px-3 py-2">
              <UserAvatar user={currentUser} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  {currentUser.name}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  {currentUser.email}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={logoutUser}
            title={sidebarCollapsed ? "Keluar Admin" : undefined}
            className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-slate-800 hover:text-rose-200 ${
              sidebarCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={sidebarCollapsed ? "md:hidden" : ""}>
              Keluar Admin
            </span>
          </button>

          <Link
            to="/"
            onClick={closeMobileDrawer}
            title={sidebarCollapsed ? "Kembali ke Toko" : undefined}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white ${
              sidebarCollapsed ? "md:justify-center md:px-0" : ""
            }`}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className={sidebarCollapsed ? "md:hidden" : ""}>
              Kembali ke Toko
            </span>
          </Link>
        </div>
      </aside>

      {/* Kolom Konten Utama + Navbar Atas Admin Interaktif */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 md:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Buka navigasi admin"
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={
                  sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"
                }
                title={
                  sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"
                }
                className="hidden items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 md:inline-flex"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <span>Admin Panel</span>
                  <span>/</span>
                  <span className="truncate font-semibold text-amber-700">
                    {activeItem.label}
                  </span>
                </div>
                <p className="hidden truncate text-xs text-slate-500 sm:block">
                  {activeItem.desc}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {pendingOrders > 0 && (
                <Link
                  to="/admin/orders"
                  className="group inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-100"
                  title="Pesanan menunggu konfirmasi"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-600" />
                  </span>
                  <ShoppingBag className="h-3.5 w-3.5 text-amber-700" />
                  <span className="tabular-nums">{pendingOrders}</span>
                  <span className="hidden lg:inline">Pesanan Baru</span>
                </Link>
              )}

              {pendingConsultations > 0 && (
                <Link
                  to="/admin/consultations"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800 transition hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-100"
                  title="Konsultasi pelanggan baru"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-sky-600" />
                  <span className="tabular-nums">{pendingConsultations}</span>
                  <span className="hidden lg:inline">Konsultasi</span>
                </Link>
              )}

              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 sm:inline-flex"
              >
                <Store className="h-3.5 w-3.5 text-slate-500" />
                <span>Lihat Toko</span>
              </Link>

              <div
                className="relative"
                onMouseEnter={() => setProfileMenuOpen(true)}
                onMouseLeave={() => setProfileMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-expanded={profileMenuOpen}
                  className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-xs font-semibold transition duration-200 ${
                    profileMenuOpen
                      ? "border-slate-900 bg-slate-900 text-white shadow-md"
                      : "border-slate-300 bg-white text-slate-900 shadow-xs hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <UserAvatar
                    user={currentUser}
                    size="sm"
                    ringClass={
                      profileMenuOpen
                        ? "ring-2 ring-white/25"
                        : "ring-1 ring-slate-200"
                    }
                  />
                  <span className="hidden max-w-[120px] truncate sm:inline">
                    {currentUser.name}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      profileMenuOpen
                        ? "rotate-180 text-slate-300"
                        : "text-slate-500"
                    }`}
                  />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 top-full z-40 w-64 pt-2">
                    <div className="animate-modal-pop overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl ring-1 ring-slate-900/5">
                      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-4 py-3 text-white">
                        <p className="truncate text-sm font-bold text-white">
                          {currentUser.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-300">
                          {currentUser.email}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          Administrator VelaSolaris
                        </span>
                      </div>

                      <div className="space-y-0.5 p-2 text-xs font-medium text-slate-700">
                        <Link
                          to="/profile"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition hover:bg-amber-50 hover:text-slate-950"
                        >
                          <User className="h-4 w-4 text-amber-600" />
                          <span>Biodata &amp; Profil</span>
                        </Link>
                        <Link
                          to="/"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition hover:bg-amber-50 hover:text-slate-950"
                        >
                          <Store className="h-4 w-4 text-slate-500" />
                          <span>Lihat Etalase Toko</span>
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 p-2">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            logoutUser();
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                        >
                          <span>Keluar Admin</span>
                          <LogOut className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function AdminLayout() {
  const {
    currentUser,
    authLoading,
    loginAdmin,
    loginAdminWithGoogle,
    logoutUser,
  } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [googleStatus, setGoogleStatus] = useState(
    GOOGLE_CLIENT_ID ? "loading" : "missing_key"
  );
  const [error, setError] = useState("");
  const googleAdminBtnRef = useRef(null);
  const googleAdminCallbackRef = useRef(null);

  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    googleAdminCallbackRef.current = async (response) => {
      if (!response?.credential) {
        setError("Token autentikasi Google tidak diterima. Silakan coba lagi.");
        return;
      }

      setError("");
      setGoogleSubmitting(true);
      const res = await loginAdminWithGoogle(response.credential);
      setGoogleSubmitting(false);

      if (!res.ok) {
        setError(res.message || "Gagal masuk Admin dengan Google.");
      }
    };
  }, [loginAdminWithGoogle]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || authLoading || isAdmin) return undefined;

    let cancelled = false;
    let attempts = 0;
    let timerId = null;

    const tryRenderGoogleAdminButton = () => {
      if (cancelled) return;

      const googleId = window.google?.accounts?.id;
      const container = googleAdminBtnRef.current;

      if (googleId && container) {
        googleId.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (resp) => googleAdminCallbackRef.current?.(resp),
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
          text: "signin_with",
          logo_alignment: "center",
          width: buttonWidth,
          locale: "id",
        });

        setGoogleStatus("ready");
        return;
      }

      attempts += 1;
      if (attempts < 30) {
        timerId = setTimeout(tryRenderGoogleAdminButton, 150);
      } else {
        setGoogleStatus("unavailable");
      }
    };

    timerId = setTimeout(tryRenderGoogleAdminButton, 0);

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [authLoading, isAdmin]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    const res = await loginAdmin({
      email: email.trim(),
      password,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setPassword("");
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-sm font-medium text-slate-600">
        Memverifikasi sesi admin...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 text-slate-900">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Login Admin VelaSolaris
              </h1>
              <p className="text-xs text-slate-500">
                Masuk dengan akun administrator untuk mengelola katalog & pesanan.
              </p>
            </div>
          </div>

          {currentUser && (
            <div className="mt-5 space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <p>
                Saat ini Anda masuk sebagai{" "}
                <strong>{currentUser.name}</strong> ({currentUser.role}).
                Gunakan akun Admin untuk mengakses panel ini.
              </p>
              <button
                type="button"
                onClick={logoutUser}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-800 transition hover:bg-amber-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar dari Akun Customer
              </button>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email Admin
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setError("");
                    setEmail(e.target.value);
                  }}
                  placeholder="Masukkan email admin"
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
                  required
                  value={password}
                  onChange={(e) => {
                    setError("");
                    setPassword(e.target.value);
                  }}
                  placeholder="Masukkan password admin"
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-10 text-sm transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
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
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || googleSubmitting}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Memverifikasi..." : "Masuk ke Admin Panel"}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[11px] font-medium text-slate-400">
              atau masuk lewat Google Admin
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="space-y-2">
            <div
              ref={googleAdminBtnRef}
              className={`flex min-h-[44px] w-full items-center justify-center overflow-hidden ${
                googleSubmitting ? "pointer-events-none opacity-60" : ""
              }`}
            />

            {googleStatus === "loading" && !googleSubmitting && (
              <p className="text-center text-[11px] text-slate-400">
                Memuat opsi login Google Admin...
              </p>
            )}

            {googleStatus === "unavailable" && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-[11px] text-amber-800">
                Tombol Google Sign-In gagal dimuat. Periksa koneksi internet
                atau muat ulang halaman.
              </p>
            )}

            <p className="text-center text-[11px] text-slate-500">
              Hanya akun Google berstatus Admin yang dapat mengakses panel ini.
            </p>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Toko
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <AdminShell currentUser={currentUser} logoutUser={logoutUser} />;
}
