import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  ExternalLink,
  ShieldCheck,
  Sun,
  Zap,
} from "lucide-react";
import { useAuth, useCatalog, useEngagement } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import { toProductSlug } from "../../utils/productSlug";
import {
  buildConsultationWhatsAppMessage,
  buildWhatsAppUrl,
} from "../../utils/whatsapp";
import ProductImage from "../../components/ProductImage";

export default function ConsultationPage() {
  const location = useLocation();
  const { currentUser } = useAuth();
  const { products } = useCatalog();
  const { addConsultation } = useEngagement();

  const preselectedPkgId = location.state?.packageId ?? null;
  const preselectedPkgName = location.state?.packageName ?? "";
  const hasPreselectedPackage = Boolean(preselectedPkgId || preselectedPkgName);

  const [selectedPkgId, setSelectedPkgId] = useState(null);
  const [customMode, setCustomMode] = useState(false);

  const [nameInput, setNameInput] = useState(null);
  const [emailInput, setEmailInput] = useState(null);
  const [phoneInput, setPhoneInput] = useState(null);
  const [monthlyBill, setMonthlyBill] = useState("");
  const [customMessage, setCustomMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consultSaved, setConsultSaved] = useState(false);
  const [consultError, setConsultError] = useState("");
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState("");
  const [waPopupBlocked, setWaPopupBlocked] = useState(false);

  const resolvedPkg = useMemo(() => {
    if (!products.length) return null;

    if (hasPreselectedPackage) {
      if (preselectedPkgId !== null && preselectedPkgId !== undefined) {
        const byId = products.find(
          (p) => String(p.id) === String(preselectedPkgId)
        );
        if (byId) return byId;
      }

      if (preselectedPkgName) {
        const byName = products.find(
          (p) =>
            String(p.name || "").toLowerCase() ===
            String(preselectedPkgName).toLowerCase()
        );
        if (byName) return byName;
      }

      return products[0] || null;
    }

    if (customMode) return null;

    if (selectedPkgId !== null && selectedPkgId !== undefined) {
      const bySelected = products.find(
        (p) => String(p.id) === String(selectedPkgId)
      );
      if (bySelected) return bySelected;
    }

    return products[0] || null;
  }, [
    products,
    hasPreselectedPackage,
    preselectedPkgId,
    preselectedPkgName,
    customMode,
    selectedPkgId,
  ]);

  const isPackageShown = Boolean(resolvedPkg) && (!customMode || hasPreselectedPackage);
  const nameValue = nameInput ?? currentUser?.name ?? "";
  const emailValue = emailInput ?? currentUser?.email ?? "";
  const phoneValue = phoneInput ?? currentUser?.phone ?? "";

  const defaultMessage = useMemo(() => {
    if (!isPackageShown || !resolvedPkg) {
      return "Saya ingin berkonsultasi untuk menentukan kapasitas sistem PLTS yang sesuai dengan kebutuhan listrik lokasi saya.";
    }
    return `Saya ingin berkonsultasi mengenai ${resolvedPkg.name} untuk kebutuhan pemasangan dan survei lokasi.`;
  }, [isPackageShown, resolvedPkg]);

  const messageValue = customMessage !== null ? customMessage : defaultMessage;

  const productionText = resolvedPkg?.specs?.daily_est
    ? resolvedPkg.specs.daily_est
    : resolvedPkg?.energy_per_day
      ? `± ${resolvedPkg.energy_per_day} kWh / hari`
      : "-";

  const handleSelectPackage = (pkgId) => {
    setCustomMode(false);
    setSelectedPkgId(pkgId);
    setCustomMessage(null);
  };

  const handleSelectGeneralMode = () => {
    setCustomMode(true);
    setCustomMessage(null);
  };

  const handleConsultSubmit = async (e) => {
    e.preventDefault();
    setConsultError("");
    setConsultSaved(false);
    setWaPopupBlocked(false);

    if (!currentUser || !localStorage.getItem("vs_token")) {
      setConsultError("Silakan Masuk terlebih dahulu untuk mengirim konsultasi.");
      return;
    }

    const activePkg = isPackageShown ? resolvedPkg : null;
    const trimmedName = nameValue.trim();
    const trimmedEmail = emailValue.trim();
    const trimmedPhone = phoneValue.trim();
    const trimmedMessage = messageValue.trim();
    const billAmount = monthlyBill ? Number(monthlyBill) : null;

    setIsSubmitting(true);
    try {
      await addConsultation({
        customer_name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        monthly_electricity_bill: billAmount,
        product_id: activePkg?.id || null,
        system_type: activePkg?.system_type || null,
        message: trimmedMessage,
      });

      const waMessage = buildConsultationWhatsAppMessage({
        customerName: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        monthlyBill: billAmount,
        packageItem: activePkg,
        message: trimmedMessage,
      });
      const waUrl = buildWhatsAppUrl(waMessage);
      setLastWhatsappUrl(waUrl);

      setPhoneInput("");
      setMonthlyBill("");
      setCustomMessage("");
      setConsultSaved(true);

      const openedWindow = window.open(waUrl, "_blank", "noopener,noreferrer");
      if (!openedWindow) {
        setWaPopupBlocked(true);
      }
    } catch (err) {
      setConsultError(err.message || "Gagal mengirim permintaan konsultasi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-7 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <Sun className="h-3.5 w-3.5 text-amber-600" />
              Paket Pilihan Konsultasi
            </span>
            <h2 className="mt-2.5 text-xl font-bold text-slate-900">
              Paket yang Dikonsultasikan
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {hasPreselectedPackage
                ? "Ringkasan paket PLTS yang Anda pilih untuk dikonsultasikan dengan tim teknis kami."
                : "Pilih paket PLTS atau konsultasi umum sebelum mengirim permintaan konsultasi."}
            </p>
          </div>

          {!hasPreselectedPackage && (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pilih Paket / Topik
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {products.map((pkg) => {
                  const isActive =
                    !customMode &&
                    resolvedPkg &&
                    String(resolvedPkg.id) === String(pkg.id);
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => handleSelectPackage(pkg.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        isActive
                          ? "border-amber-500 bg-amber-50 text-amber-900 shadow-xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white"
                      }`}
                    >
                      {Number(pkg.capacity_wp || 0).toLocaleString("id-ID")} Wp
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={handleSelectGeneralMode}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    customMode
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  Belum Pilih Paket
                </button>
              </div>
            </div>
          )}

          {isPackageShown && resolvedPkg ? (
            <div className="mt-5 space-y-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <ProductImage
                  product={resolvedPkg}
                  alt={resolvedPkg.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                    {Number(resolvedPkg.capacity_wp || 0).toLocaleString("id-ID")}{" "}
                    Wp • {resolvedPkg.system_type || "Off-Grid"}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {resolvedPkg.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {resolvedPkg.summary ||
                    `Sistem PLTS ${resolvedPkg.system_type || "Off-Grid Hybrid"} dengan kapasitas ${Number(resolvedPkg.capacity_wp || 0).toLocaleString("id-ID")} Wp siap survei & instalasi.`}
                </p>

                <Link
                  to={`/packages/${toProductSlug(resolvedPkg)}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
                >
                  Lihat spesifikasi lengkap paket
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold text-slate-700">Panel Surya</p>
                    <p className="text-slate-600">
                      {resolvedPkg.specs?.panels || "-"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                  <div>
                    <p className="font-semibold text-slate-700">Inverter</p>
                    <p className="text-slate-600">
                      {resolvedPkg.specs?.inverter || "-"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <BatteryCharging className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold text-slate-700">Baterai</p>
                    <p className="text-slate-600">
                      {resolvedPkg.specs?.battery || "-"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Sun className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <div>
                    <p className="font-semibold text-slate-700">Produksi</p>
                    <p className="text-slate-600">{productionText}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Estimasi Harga Paket
                  </span>
                  <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                    {formatRupiah(resolvedPkg.price)}
                  </span>
                </div>
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  Konsultasi gratis — tidak dikenakan biaya sebelum kesepakatan
                  survei &amp; instalasi.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-sm font-bold text-slate-900">
                Konsultasi Penentuan Kapasitas PLTS
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                Belum yakin paket mana yang cocok? Isi perkiraan tagihan listrik
                bulanan serta detail beban listrik di formulir sebelah kanan,
                lalu tim VelaSolaris akan merekomendasikan kapasitas 2.600–7.800
                Wp yang paling efisien.
              </p>
              <ul className="space-y-1.5 pt-1 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Analisis daya PLN &amp; profil penggunaan siang/malam
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Rekomendasi kapasitas panel, inverter, &amp; baterai
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Estimasi biaya instalasi &amp; jadwal survei teknis
                </li>
              </ul>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h1 className="text-xl font-bold text-slate-900">
            Konsultasi Sistem PLTS
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Lengkapi data kontak dan kebutuhan lokasi Anda agar tim teknis kami
            dapat menyiapkan rekomendasi paket yang tepat.
          </p>

          {isPackageShown && resolvedPkg && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
              <span>
                Paket dipilih: <strong>{resolvedPkg.name}</strong>
              </span>
              <span className="font-bold text-amber-950 tabular-nums">
                {formatRupiah(resolvedPkg.price)}
              </span>
            </div>
          )}

          <form onSubmit={handleConsultSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="consult-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Nama Lengkap
              </label>
              <input
                id="consult-name"
                type="text"
                required
                value={nameValue}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="consult-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Email
                </label>
                <input
                  id="consult-email"
                  type="email"
                  required
                  value={emailValue}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="nama@email.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="consult-phone"
                  className="block text-xs font-semibold text-slate-700"
                >
                  No. WhatsApp / Telepon
                </label>
                <input
                  id="consult-phone"
                  type="text"
                  required
                  value={phoneValue}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="consult-bill"
                className="block text-xs font-semibold text-slate-700"
              >
                Perkiraan Tagihan Listrik / Bulan (IDR)
              </label>
              <input
                id="consult-bill"
                type="number"
                min={0}
                value={monthlyBill}
                onChange={(e) => setMonthlyBill(e.target.value)}
                placeholder="Contoh: 1500000"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Opsional, membantu tim menghitung rasio penghematan &amp;
                kapasitas baterai yang sesuai.
              </p>
            </div>

            <div>
              <label
                htmlFor="consult-message"
                className="block text-xs font-semibold text-slate-700"
              >
                Detail Kebutuhan &amp; Lokasi Pemasangan
              </label>
              <textarea
                id="consult-message"
                rows={4}
                required
                value={messageValue}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Jelaskan daya PLN terpasang, luas atap, lokasi kota/kabupaten, atau pertanyaan teknis..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
              />
            </div>

            {consultError && (
              <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
                {consultError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Mengirim..." : "Kirim & Chat WhatsApp Admin"}
              </button>
              <span className="text-xs text-slate-500">
                Tercatat di Riwayat Konsultasi dan langsung terhubung ke WhatsApp
                Admin.
              </span>
            </div>

            {consultSaved && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                <span>
                  {waPopupBlocked
                    ? "Konsultasi tercatat di Riwayat. Jika WhatsApp belum terbuka otomatis, klik tombol Buka WhatsApp."
                    : "Konsultasi tercatat di Riwayat dan diteruskan ke WhatsApp Admin."}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {lastWhatsappUrl && (
                    <a
                      href={lastWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white transition hover:bg-emerald-700"
                    >
                      <span>Buka WhatsApp</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <Link
                    to="/orders?tab=konsultasi"
                    className="inline-flex items-center gap-1 font-bold text-emerald-900 underline underline-offset-2"
                  >
                    Lihat Riwayat
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </form>
        </section>
      </div>
    </div>
  );
}
