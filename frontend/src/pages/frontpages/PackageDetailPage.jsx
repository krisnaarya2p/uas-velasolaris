import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ChevronRight,
  Star,
  CheckCircle2,
  Sun,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useAuth, useCatalog, useCartOrder } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import { findProductByParam, toProductSlug } from "../../utils/productSlug";
import { getProductImage } from "../../utils/productImage";
import { useDynamicSeo } from "../../hooks/useDynamicSeo";
import ProductImage from "../../components/ProductImage";

function getPackageDescription(pkg) {
  const wp = Number(pkg?.capacity_wp || 0);
  const specs = pkg?.specifications || {};
  const panelText = pkg?.specs?.panels || specs.panel || "Panel Surya Tier 1";
  const inverterText = pkg?.specs?.inverter || specs.inverter || "Inverter Hybrid";
  const batteryText = pkg?.specs?.battery || specs.baterai || "Baterai LiFePO4";
  const dailyEst = pkg?.specs?.daily_est || "-";

  if (wp <= 2600) {
    return {
      overview:
        "Solusi hemat energi yang dirancang khusus untuk rumah tinggal 1 lantai dengan daya PLN 1.300–2.200 VA. Mampu menopang kebutuhan listrik harian rumah tangga seperti penerangan LED, kulkas, router Wi-Fi, kipas angin, mesin cuci ringan, hingga 1 unit AC inverter.",
      systemNote:
        "Menggunakan arsitektur Off-Grid Hybrid yang menjaga suplai daya tetap stabil antara listrik surya, baterai LiFePO4 5,12 kWh, dan cadangan jaringan agar peralatan rumah tangga aman dari lonjakan tegangan.",
      highlights: [
        "Ideal untuk rumah 1 lantai (PLN 1.300–2.200 VA)",
        `Produksi harian ${dailyEst}`,
        "Cadangan baterai LiFePO4 100Ah (5,12 kWh)",
        "Estimasi kebutuhan luas atap ± 13 m²",
      ],
    };
  }

  if (wp <= 3900) {
    return {
      overview:
        "Paket menengah yang ideal untuk hunian keluarga aktif dengan daya PLN 2.200–3.500 VA. Nyaman untuk mengoperasikan hingga 2 unit AC inverter secara bergantian, kulkas, pompa air, dispenser, televisi, serta perangkat kerja dari rumah.",
      systemNote:
        "Kombinasi 6 panel monocrystalline 650W dan baterai 200Ah (10,24 kWh) memberi kapasitas simpan malam hari lebih panjang sekaligus memangkas tagihan listrik bulanan lebih signifikan.",
      highlights: [
        "Ideal untuk rumah keluarga (PLN 2.200–3.500 VA)",
        `Produksi harian ${dailyEst}`,
        "Kapasitas baterai LiFePO4 200Ah (10,24 kWh)",
        "Estimasi kebutuhan luas atap ± 20 m²",
      ],
    };
  }

  if (wp <= 5200) {
    return {
      overview:
        "Pilihan bertenaga tinggi untuk hunian 2 lantai, rumah modern dengan beban elektronik aktif sepanjang hari, atau kafe dan kantor kecil berdaya PLN 3.500 VA. Suplai daya siang hari cukup besar untuk memikul beban langsung sekaligus mengisi baterai hingga penuh.",
      systemNote:
        "Didukung 8 modul surya efisiensi tinggi dengan pengendali MPPT cerdas agar pengisian energi optimal meski cuaca berubah-ubah dan ketergantungan listrik PLN berkurang drastis.",
      highlights: [
        "Ideal untuk rumah 2 lantai / kantor kecil (PLN 3.500 VA)",
        `Produksi harian ${dailyEst}`,
        "Cadangan baterai LiFePO4 200Ah (10,24 kWh)",
        "Estimasi kebutuhan luas atap ± 26 m²",
      ],
    };
  }

  if (wp <= 6500) {
    return {
      overview:
        "Sistem kapasitas besar untuk hunian mewah, villa sewa, studio kreatif, atau area operasional dengan daya PLN 3.500–5.500 VA. Mampu menjalankan beberapa unit AC sekaligus, water heater, pompa kolam atau booster, serta perangkat kantor tanpa khawatir beban puncak.",
      systemNote:
        "Dilengkapi inverter High Frequency 8300 VA yang tangguh menangani tarikan awal perangkat bermotor besar, dipadukan 10 panel surya berdaya keluaran ±28 kWh per hari.",
      highlights: [
        "Ideal untuk hunian besar & villa (PLN 3.500–5.500 VA)",
        `Produksi harian ${dailyEst}`,
        "Inverter tangguh 8300 VA untuk beban puncak tinggi",
        "Estimasi kebutuhan luas atap ± 33 m²",
      ],
    };
  }

  if (wp <= 7800) {
    return {
      overview:
        "Paket flagship VelaSolaris yang dirancang untuk villa besar, homestay, klinik, maupun gedung operasional usaha dengan daya PLN 5.500 VA ke atas. Menyediakan suplai energi surya besar untuk operasional penuh siang hingga malam hari.",
      systemNote:
        "Menggabungkan 12 panel surya monocrystalline Tier-1 bersama baterai berkapasitas jumbo 280Ah (14,34 kWh) serta inverter 8300 VA guna menghasilkan kemandirian daya maksimal dalam jangka panjang.",
      highlights: [
        "Ideal untuk villa besar & area komersial (PLN 5.500+ VA)",
        `Produksi harian ${dailyEst}`,
        "Cadangan daya besar 280Ah (14,34 kWh)",
        "Estimasi kebutuhan luas atap ± 40 m²",
      ],
    };
  }

  return {
    overview:
      pkg?.summary ||
      `Paket sistem tenaga surya ${pkg?.name || "VelaSolaris"} dengan kombinasi ${panelText}, ${inverterText}, dan ${batteryText} untuk keandalan suplai daya harian.`,
    systemNote:
      "Dirancang untuk menyuplai kebutuhan listrik bangunan secara efisien dengan cadangan baterai terintegrasi.",
    highlights: [
      `Kapasitas sistem ${wp ? `${wp.toLocaleString("id-ID")} Wp` : pkg?.system_type || "PLTS"}`,
      `Produksi harian ${dailyEst}`,
      `Konfigurasi utama: ${panelText}`,
      `Penyimpanan: ${batteryText}`,
    ],
  };
}

export default function PackageDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { products, reviews, fetchProductReviews, addReview } = useCatalog();
  const { orders } = useCartOrder();

  const pkg = useMemo(
    () => findProductByParam(products, slug),
    [products, slug]
  );

  // Rapikan address bar jika dibuka lewat ID angka lama (misal /packages/2 -> /packages/velasolaris-home-3900-wp-2)
  useEffect(() => {
    if (!pkg || !slug) return;
    const canonicalSlug = toProductSlug(pkg);
    if (slug !== canonicalSlug) {
      navigate(`/packages/${canonicalSlug}`, { replace: true });
    }
  }, [pkg, slug, navigate]);

  useEffect(() => {
    if (!pkg?.id) return;
    fetchProductReviews(pkg.id).catch(() => {});
  }, [pkg?.id, fetchProductReviews]);

  const pkgReviews = useMemo(() => {
    if (!pkg) return [];
    return reviews.filter((rev) => Number(rev.product_id) === Number(pkg.id));
  }, [reviews, pkg]);

  const reviewStats = useMemo(() => {
    if (pkgReviews.length === 0) return null;
    const total = pkgReviews.reduce(
      (sum, rev) => sum + Number(rev.rating || 0),
      0
    );
    return {
      ratingValue: (total / pkgReviews.length).toFixed(1),
      reviewCount: pkgReviews.length,
    };
  }, [pkgReviews]);

  const seoConfig = useMemo(() => {
    if (!pkg) {
      return {
        title: "Paket PLTS Tidak Ditemukan | VelaSolaris",
        description:
          "Paket Pembangkit Listrik Tenaga Surya yang dicari tidak ditemukan di katalog VelaSolaris.",
        type: "website",
        jsonLd: null,
      };
    }

    const capacityLabel = pkg.capacity_wp ? `${pkg.capacity_wp} Wp` : "";
    const systemLabel = pkg.system_type ? `Sistem ${pkg.system_type}` : "";
    const title = `${pkg.name}${capacityLabel ? ` (${capacityLabel})` : ""} | VelaSolaris`;
    const description =
      pkg.summary ||
      `Detail ${pkg.name} ${systemLabel} lengkap dengan spesifikasi panel surya, inverter, baterai, dan estimasi produksi daya harian.`;

    const resolvedImage = getProductImage(pkg);
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: pkg.name,
      description,
      sku: `VS-${pkg.id}`,
      category: systemLabel || "Paket PLTS",
      ...(resolvedImage ? { image: resolvedImage } : {}),
      brand: {
        "@type": "Brand",
        name: "VelaSolaris",
      },
      offers: {
        "@type": "Offer",
        url: window.location.href,
        priceCurrency: "IDR",
        price: Number(pkg.price || 0),
        availability:
          Number(pkg.stock || 0) > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
      },
      ...(reviewStats
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: reviewStats.ratingValue,
              reviewCount: reviewStats.reviewCount,
            },
          }
        : {}),
    };

    return {
      title,
      description,
      image: resolvedImage || undefined,
      type: "product",
      jsonLd,
    };
  }, [pkg, reviewStats]);

  useDynamicSeo(seoConfig);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [activeTab, setActiveTab] = useState("detail"); // "detail" | "specs"
  const [submitted, setSubmitted] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const hasCompletedPurchase = useMemo(() => {
    if (!currentUser || !pkg?.id) return false;
    return orders.some((order) => {
      const matchesOwner =
        order.user_id == null ||
        Number(order.user_id) === Number(currentUser.id);
      const isFinished =
        order.raw_status === "completed" &&
        order.raw_payment_status === "paid";
      if (!matchesOwner || !isFinished) return false;
      return (order.items || []).some(
        (item) => Number(item.product_id) === Number(pkg.id)
      );
    });
  }, [currentUser, orders, pkg]);

  const hasAlreadyReviewed = useMemo(() => {
    if (!currentUser) return false;
    return pkgReviews.some(
      (rev) => Number(rev.user_id) === Number(currentUser.id)
    );
  }, [currentUser, pkgReviews]);

  if (!pkg) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="font-semibold text-slate-800">
          Paket PLTS tidak ditemukan.
        </p>
        <Link
          to="/"
          className="mt-4 inline-block text-sm font-semibold text-amber-600 hover:underline"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    if (!currentUser || !localStorage.getItem("vs_token")) {
      setReviewError("Silakan Masuk terlebih dahulu untuk mengirim ulasan.");
      return;
    }
    if (!comment.trim()) return;
    try {
      await addReview({ productId: pkg.id, rating, comment: comment.trim() });
      setRating(5);
      setComment("");
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 2500);
    } catch (err) {
      setReviewError(err.message);
    }
  };

  const capacityLabel = pkg.capacity_wp
    ? `${Number(pkg.capacity_wp).toLocaleString("id-ID")} Wp`
    : "-";
  const packageDesc = getPackageDescription(pkg);

  const handleConsultPackage = () => {
    navigate("/consultation", {
      state: {
        packageName: pkg.name,
        packageId: pkg.id,
      },
    });
  };

  return (
    <div className="space-y-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
      >
        <Link to="/" className="font-medium text-amber-700 hover:underline">
          Katalog
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          to="/?tab=paket#katalog-paket"
          className="font-medium text-slate-700 transition hover:text-amber-700 hover:underline"
        >
          {pkg.badge}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="truncate font-medium text-slate-900">{pkg.name}</span>
      </nav>

      <div className="grid items-start gap-7 lg:grid-cols-12">
        {/* Kiri: Foto Paket */}
        <div className="space-y-3 lg:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="aspect-4/3 w-full overflow-hidden bg-slate-100">
              <ProductImage
                product={pkg}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">
              <span>Ilustrasi instalasi</span>
              <span className="font-semibold text-slate-700 tabular-nums">
                {capacityLabel} • {pkg.system_type}
              </span>
            </div>
          </div>
        </div>

        {/* Tengah: Judul, Harga, Tab Detail Produk & Spesifikasi */}
        <div className="space-y-5 lg:col-span-4 xl:col-span-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 tabular-nums">
                {capacityLabel} • {pkg.system_type}
              </span>
              <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {pkg.badge}
              </span>
            </div>

            <h1 className="mt-2.5 text-xl font-bold leading-snug tracking-tight text-slate-900 sm:text-2xl">
              {pkg.name}
            </h1>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              {reviewStats && (
                <>
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-700 ring-1 ring-amber-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {reviewStats.ratingValue}
                  </span>
                  <span className="text-slate-500">
                    ({reviewStats.reviewCount} ulasan pelanggan)
                  </span>
                  <span className="text-slate-300">•</span>
                </>
              )}
              <span className="text-slate-600">
                Stok{" "}
                <strong className="text-slate-900 tabular-nums">
                  {pkg.stock} unit
                </strong>
              </span>
            </div>
          </div>

          <div className="border-y border-slate-200 py-4">
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
              {formatRupiah(pkg.price)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{pkg.summary}</p>
          </div>

          {/* Tab Detail Produk & Spesifikasi ala Tokopedia */}
          <div className="rounded-2xl border border-slate-200 bg-white">
            <div className="flex border-b border-slate-200 px-2">
              <button
                type="button"
                onClick={() => setActiveTab("detail")}
                className={`relative px-4 py-3 text-sm font-semibold transition ${
                  activeTab === "detail"
                    ? "text-amber-700 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-amber-500"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Detail Produk
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("specs")}
                className={`relative px-4 py-3 text-sm font-semibold transition ${
                  activeTab === "specs"
                    ? "text-amber-700 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-amber-500"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Spesifikasi
              </button>
            </div>

            {activeTab === "detail" ? (
              <div className="space-y-4 p-5 text-sm leading-relaxed text-slate-600">
                <p>{packageDesc.overview}</p>
                <p>{packageDesc.systemNote}</p>

                <div className="grid gap-3.5 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Sun className="h-4 w-4 text-amber-600" />
                      <span>Cocok untuk Kebutuhan</span>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                      {packageDesc.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <span>Kelengkapan Paket</span>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>Panel surya, inverter, dan baterai lengkap</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>Gratis survei lokasi &amp; konsultasi teknis</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>Jadwal pengiriman &amp; pemasangan tim teknis</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5">
                <dl className="divide-y divide-slate-100 text-xs sm:text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Panel Surya</dt>
                    <dd className="text-right font-medium text-slate-900">
                      {pkg.specs?.panels || "-"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Inverter</dt>
                    <dd className="text-right font-medium text-slate-900">
                      {pkg.specs?.inverter || "-"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Penyimpanan Baterai</dt>
                    <dd className="text-right font-medium text-slate-900">
                      {pkg.specs?.battery || "-"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Estimasi Produksi</dt>
                    <dd className="text-right font-medium text-emerald-700 tabular-nums">
                      {pkg.specs?.daily_est || "-"}
                    </dd>
                  </div>
                  {Number(pkg.estimated_savings_month || 0) > 0 && (
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-slate-500">Estimasi Hemat / Bulan</dt>
                      <dd className="text-right font-medium text-slate-900 tabular-nums">
                        ± {formatRupiah(pkg.estimated_savings_month)}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Kanan Sticky: Ringkasan & Aksi Konsultasi */}
        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
              <Sun className="h-3 w-3 text-amber-600" />
              Paket Sistem PLTS
            </span>
            <h2 className="mt-2 text-base font-bold text-slate-900">
              Konsultasi Paket Ini
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Diskusikan kesesuaian daya bangunan &amp; jadwal survei lokasi
              bersama tim teknis kami.
            </p>
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                Harga Paket
              </span>
              <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                {formatRupiah(pkg.price)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2 text-xs">
              <span className="text-slate-500">Kapasitas</span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {capacityLabel} • {pkg.system_type}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500">Ketersediaan</span>
              <span
                className={`font-semibold tabular-nums ${
                  Number(pkg.stock || 0) > 0
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              >
                {Number(pkg.stock || 0) > 0
                  ? `${pkg.stock} unit tersedia`
                  : "Pre-order / survei"}
              </span>
            </div>
          </div>

          {currentUser?.role === "admin" ? (
            <div className="space-y-3">
              <p className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                Mode Pratinjau Admin aktif. Anda hanya dapat meninjau spesifikasi
                dan stok paket tanpa melakukan pemesanan.
              </p>
              <Link
                to="/admin/products"
                className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                Kelola Paket di Admin
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConsultPackage}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-bold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99]"
            >
              Konsultasi
            </button>
          )}

          <div className="space-y-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>Harga &amp; komponen lengkap bergaransi resmi</span>
            </p>
            <p className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Gratis konsultasi teknis &amp; penjadwalan survei</span>
            </p>
          </div>
        </aside>
      </div>

      {/* Bagian Ulasan / Reviews (Hanya tampil jika pembelian selesai atau sudah ada ulasan terverifikasi) */}
      {(hasCompletedPurchase || pkgReviews.length > 0) && (
        <div
          className={`grid gap-6 ${
            hasCompletedPurchase && !hasAlreadyReviewed ? "lg:grid-cols-2" : ""
          }`}
        >
          {hasCompletedPurchase && !hasAlreadyReviewed && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Tulis Ulasan Paket
              </h2>
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <p className="text-xs text-slate-500">
                  Mengulas sebagai{" "}
                  <strong className="text-slate-800">{currentUser.name}</strong>
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Rating (1–5)
                  </label>
                  <div
                    className="mt-1.5 flex items-center gap-1"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {[1, 2, 3, 4, 5].map((num) => {
                      const active = num <= (hoverRating || rating);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setRating(num)}
                          onMouseEnter={() => setHoverRating(num)}
                          className="rounded-md p-1 transition hover:scale-110"
                          aria-label={`Beri ${num} bintang`}
                        >
                          <Star
                            className={`h-6 w-6 transition ${
                              active
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-xs font-medium text-slate-500">
                      {hoverRating || rating} / 5 Bintang
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Komentar
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Ceritakan pengalamanmu menggunakan paket ini..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                >
                  Kirim Ulasan
                </button>
                {reviewError && (
                  <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                    {reviewError}
                  </p>
                )}
                {submitted && (
                  <p className="text-xs font-medium text-emerald-700">
                    Ulasan tersimpan!
                  </p>
                )}
              </form>
            </div>
          )}

          {pkgReviews.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Ulasan Pelanggan ({pkgReviews.length})
                </h2>
                {hasCompletedPurchase && hasAlreadyReviewed && (
                  <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    Anda sudah memberi ulasan
                  </span>
                )}
              </div>
              <div className="mt-4 space-y-3">
                {pkgReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">
                        {rev.author}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <Star
                            key={num}
                            className={`h-3.5 w-3.5 ${
                              num <= rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700">{rev.comment}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {rev.created_at}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}