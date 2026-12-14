import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  PackageCheck,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "../../context/StoreContext";
import UserAvatar from "../../components/UserAvatar";

export default function ProfilePage() {
  const { currentUser, updateProfile, logoutUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get("tab") === "alamat" ? "alamat" : "biodata";

  const [bioInputs, setBioInputs] = useState({});
  const [addrInputs, setAddrInputs] = useState({});
  const [bioSaving, setBioSaving] = useState(false);
  const [addrSaving, setAddrSaving] = useState(false);
  const [feedback, setFeedback] = useState(null); // { scope, type, text }

  const handleTabChange = (tab) => {
    setFeedback(null);
    if (tab === "alamat") {
      setSearchParams({ tab: "alamat" }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <User className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Masuk ke Akun VelaSolaris
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Silakan masuk atau daftar lewat tombol <strong>Masuk / Daftar</strong>{" "}
          di pojok kanan atas untuk mengatur biodata dan alamat pemasangan Anda.
        </p>
        <Link
          to="/"
          className="mt-5 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const nameValue = bioInputs.name ?? currentUser.name ?? "";
  const phoneValue = bioInputs.phone ?? currentUser.phone ?? "";

  const addressValue = addrInputs.address ?? currentUser.address ?? "";
  const cityValue = addrInputs.city ?? currentUser.city ?? "";
  const provinceValue = addrInputs.province ?? currentUser.province ?? "";
  const postalCodeValue = addrInputs.postal_code ?? currentUser.postal_code ?? "";

  const savedFullAddress = [
    currentUser.address,
    currentUser.city,
    currentUser.province,
    currentUser.postal_code,
  ]
    .filter(Boolean)
    .join(", ");

  const handleBiodataSubmit = async (e) => {
    e.preventDefault();
    if (bioSaving) return;
    setFeedback(null);

    if (!nameValue.trim()) {
      setFeedback({
        scope: "biodata",
        type: "error",
        text: "Nama lengkap wajib diisi.",
      });
      return;
    }

    setBioSaving(true);
    const res = await updateProfile({
      name: nameValue.trim(),
      phone: phoneValue.trim(),
    });
    setBioSaving(false);

    if (!res.ok) {
      setFeedback({
        scope: "biodata",
        type: "error",
        text: res.message || "Gagal memperbarui biodata.",
      });
      return;
    }

    setBioInputs({});
    setFeedback({
      scope: "biodata",
      type: "success",
      text: "Biodata berhasil disimpan.",
    });
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (addrSaving) return;
    setFeedback(null);

    setAddrSaving(true);
    const res = await updateProfile({
      address: addressValue.trim(),
      city: cityValue.trim(),
      province: provinceValue.trim(),
      postal_code: postalCodeValue.trim(),
    });
    setAddrSaving(false);

    if (!res.ok) {
      setFeedback({
        scope: "alamat",
        type: "error",
        text: res.message || "Gagal memperbarui alamat.",
      });
      return;
    }

    setAddrInputs({});
    setFeedback({
      scope: "alamat",
      type: "success",
      text: "Alamat utama berhasil disimpan dan siap dipakai saat checkout.",
    });
  };

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Profil &amp; Pengaturan Akun
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Kelola biodata diri serta alamat pemasangan utama agar proses checkout
          dan konsultasi lebih cepat.
        </p>
      </div>

      <div className="grid items-start gap-7 lg:grid-cols-12">
        {/* Kiri: Ringkasan Akun */}
        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4">
          <div className="flex flex-col items-center text-center">
            <UserAvatar
              user={currentUser}
              size="xl"
              ringClass="ring-4 ring-slate-100"
            />
            <h2 className="mt-3.5 text-lg font-bold text-slate-900">
              {currentUser.name}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>{currentUser.email}</span>
            </p>

            <span
              className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                currentUser.google_id
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {currentUser.role === "admin"
                ? "Admin VelaSolaris"
                : currentUser.google_id
                  ? "Terhubung dengan Google"
                  : "Akun Pelanggan"}
            </span>
          </div>

          <div className="space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  No. WhatsApp / Telepon
                </p>
                <p className="font-medium text-slate-800">
                  {currentUser.phone || "Belum diisi"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Alamat Tersimpan
                </p>
                <p className="leading-relaxed text-slate-700">
                  {savedFullAddress || "Belum ada alamat tersimpan"}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-slate-100 pt-4 text-xs font-semibold">
            <Link
              to="/orders"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <PackageCheck className="h-4 w-4 text-amber-600" />
              <span>Riwayat Pesanan</span>
            </Link>
            <Link
              to="/orders?tab=konsultasi"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <MessageSquare className="h-4 w-4 text-amber-600" />
              <span>Riwayat Konsultasi</span>
            </Link>
            <button
              type="button"
              onClick={logoutUser}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar dari Akun</span>
            </button>
          </div>
        </aside>

        {/* Kanan: Tab Biodata & Alamat */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
          <div className="flex border-b border-slate-200 px-3 sm:px-6">
            <button
              type="button"
              onClick={() => handleTabChange("biodata")}
              className={`relative px-4 py-3.5 text-sm font-semibold transition ${
                activeTab === "biodata"
                  ? "text-amber-700 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-amber-500"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Biodata Diri
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("alamat")}
              className={`relative px-4 py-3.5 text-sm font-semibold transition ${
                activeTab === "alamat"
                  ? "text-amber-700 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-amber-500"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Alamat Pemasangan
            </button>
          </div>

          {activeTab === "biodata" ? (
            <form
              key="tab-biodata"
              onSubmit={handleBiodataSubmit}
              className="animate-tab-enter space-y-5 p-6"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Ubah Biodata Diri
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Data ini digunakan untuk mengisi profil pemesanan dan
                  konsultasi PLTS Anda.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    required
                    value={nameValue}
                    onChange={(e) =>
                      setBioInputs((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="Nama lengkap Anda"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-phone"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    No. WhatsApp / Telepon
                  </label>
                  <input
                    id="profile-phone"
                    type="text"
                    value={phoneValue}
                    onChange={(e) =>
                      setBioInputs((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    placeholder="08xxxxxxxxxx"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Email Terdaftar
                </label>
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  value={currentUser.email || ""}
                  className="mt-1 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Email akun bersifat tetap sebagai identitas login dan riwayat
                  pesanan.
                </p>
              </div>

              {feedback?.scope === "biodata" && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                    feedback.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-700"
                  }`}
                >
                  {feedback.type === "success" && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={bioSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{bioSaving ? "Menyimpan..." : "Simpan Biodata"}</span>
              </button>
            </form>
          ) : (
            <form
              key="tab-alamat"
              onSubmit={handleAddressSubmit}
              className="animate-tab-enter space-y-5 p-6"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Alamat Pemasangan Utama
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Simpan alamat rumah, villa, atau lokasi usaha agar otomatis
                  terisi ketika Anda checkout.
                </p>
              </div>

              {savedFullAddress && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-slate-950">
                      Alamat Utama
                    </span>
                    <span className="font-bold text-slate-900">
                      {currentUser.name}
                    </span>
                    {currentUser.phone && (
                      <span className="text-slate-500">
                        • {currentUser.phone}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 leading-relaxed text-slate-700">
                    {savedFullAddress}
                  </p>
                </div>
              )}

              <div>
                <label
                  htmlFor="profile-address"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Alamat Lengkap (Jalan, Nomor Rumah, Patokan)
                </label>
                <textarea
                  id="profile-address"
                  rows={3}
                  value={addressValue}
                  onChange={(e) =>
                    setAddrInputs((prev) => ({
                      ...prev,
                      address: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Jl. Pulau Seribu No. 5, Kec. Buleleng"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="profile-city"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Kota / Kabupaten
                  </label>
                  <input
                    id="profile-city"
                    type="text"
                    value={cityValue}
                    onChange={(e) =>
                      setAddrInputs((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }))
                    }
                    placeholder="Singaraja / Denpasar"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-province"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Provinsi
                  </label>
                  <input
                    id="profile-province"
                    type="text"
                    value={provinceValue}
                    onChange={(e) =>
                      setAddrInputs((prev) => ({
                        ...prev,
                        province: e.target.value,
                      }))
                    }
                    placeholder="Bali"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="profile-postal"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Kode Pos
                  </label>
                  <input
                    id="profile-postal"
                    type="text"
                    value={postalCodeValue}
                    onChange={(e) =>
                      setAddrInputs((prev) => ({
                        ...prev,
                        postal_code: e.target.value,
                      }))
                    }
                    placeholder="81112"
                    className={inputClass}
                  />
                </div>
              </div>

              {feedback?.scope === "alamat" && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                    feedback.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-700"
                  }`}
                >
                  {feedback.type === "success" && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={addrSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{addrSaving ? "Menyimpan..." : "Simpan Alamat"}</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
