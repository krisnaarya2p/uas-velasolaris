import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Package,
  Boxes,
} from "lucide-react";
import { useAuth, useCatalog } from "../../context/StoreContext";
import PackageCard from "../../components/PackageCard";
import ComponentCard from "../../components/ComponentCard";
import {
  COMPONENT_CATEGORIES,
  COMPONENT_PRODUCTS,
} from "../../data/componentCatalog";
import { useDynamicSeo } from "../../hooks/useDynamicSeo";
import { toProductSlug } from "../../utils/productSlug";
import heroBg from "../../assets/background.jpg";

const ITEMS_PER_PAGE = 3;
const COMPONENTS_PER_PAGE = 6;

export default function HomePage() {
  const { currentUser } = useAuth();
  const { products, reviews } = useCatalog();
  const isAdmin = currentUser?.role === "admin";
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [componentQuery, setComponentQuery] = useState("");
  const [componentPage, setComponentPage] = useState(1);

  const catalogTab =
    searchParams.get("tab") === "komponen" ? "komponen" : "paket";
  const rawCategoryParam = searchParams.get("category") || "Semua";
  const componentCategory = COMPONENT_CATEGORIES.includes(rawCategoryParam)
    ? rawCategoryParam
    : "Semua";

  const switchCatalogTab = (nextTab, nextCategory = "Semua") => {
    const params = new URLSearchParams();
    if (nextTab === "komponen") {
      params.set("tab", "komponen");
      if (nextCategory && nextCategory !== "Semua") {
        params.set("category", nextCategory);
      }
      setComponentPage(1);
    } else {
      setCurrentPage(1);
    }
    setSearchParams(params);
  };

  useEffect(() => {
    if (location.hash === "#katalog-paket") {
      const el = document.getElementById("katalog-paket");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location.hash, location.search]);

  const packageProducts = useMemo(
    () => products.filter((p) => p.product_type !== "component"),
    [products]
  );

  const componentProducts = useMemo(() => {
    const fromDb = products.filter((p) => p.product_type === "component");
    return fromDb.length > 0 ? fromDb : COMPONENT_PRODUCTS;
  }, [products]);

  const filtered = packageProducts.filter((p) => {
    const query = searchQuery.trim().toLowerCase();
    return (
      query === "" ||
      (p.name && p.name.toLowerCase().includes(query)) ||
      (p.summary && p.summary.toLowerCase().includes(query)) ||
      (p.system_type && p.system_type.toLowerCase().includes(query)) ||
      String(p.capacity_wp ?? "").toLowerCase().includes(query) ||
      (p.specs?.panels && p.specs.panels.toLowerCase().includes(query)) ||
      (p.specs?.battery && p.specs.battery.toLowerCase().includes(query))
    );
  });

  const filteredComponents = componentProducts.filter((comp) => {
    const matchesCategory =
      componentCategory === "Semua" || comp.category === componentCategory;
    const query = componentQuery.trim().toLowerCase();
    const matchesQuery =
      query === "" ||
      comp.name.toLowerCase().includes(query) ||
      (comp.subCategory && comp.subCategory.toLowerCase().includes(query)) ||
      (comp.category && comp.category.toLowerCase().includes(query)) ||
      (comp.summary && comp.summary.toLowerCase().includes(query)) ||
      (comp.specs || []).some((s) =>
        String(s.value || "").toLowerCase().includes(query)
      ) ||
      (comp.variants || []).some((v) =>
        String(v.label || "").toLowerCase().includes(query)
      );
    return matchesCategory && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filtered.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const totalComponentPages = Math.max(
    1,
    Math.ceil(filteredComponents.length / COMPONENTS_PER_PAGE)
  );
  const safeComponentPage = Math.min(componentPage, totalComponentPages);
  const compStartIndex = (safeComponentPage - 1) * COMPONENTS_PER_PAGE;
  const paginatedComponents = filteredComponents.slice(
    compStartIndex,
    compStartIndex + COMPONENTS_PER_PAGE
  );

  const seoConfig = useMemo(() => {
    const isKomponenTab = catalogTab === "komponen";
    const isSearching = searchQuery.trim() !== "";
    const title = isKomponenTab
      ? "Produk Komponen PLTS — Katalog VelaSolaris"
      : isSearching
      ? `"${searchQuery.trim()}" — Katalog Paket PLTS | VelaSolaris`
      : "VelaSolaris — Katalog Paket PLTS Off-Grid & Hybrid";

    const description =
      "Pilih paket Pembangkit Listrik Tenaga Surya (PLTS) Off-Grid dan Hybrid dari 2600 Wp hingga 7800 Wp serta perangkat komponen surya lengkap.";

    const catalogJsonLd = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Katalog Paket PLTS VelaSolaris",
      numberOfItems: filtered.length,
      itemListElement: filtered.slice(0, 10).map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${window.location.origin}/packages/${toProductSlug(item)}`,
        name: item.name,
      })),
    };

    return {
      title,
      description,
      type: "website",
      jsonLd: catalogJsonLd,
    };
  }, [catalogTab, searchQuery, filtered]);

  useDynamicSeo(seoConfig);

  const goToPage = (page) => {
    const clamped = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(clamped);
  };

  const goToComponentPage = (page) => {
    const clamped = Math.max(1, Math.min(page, totalComponentPages));
    setComponentPage(clamped);
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-slate-950 px-6 py-8 text-white shadow-md shadow-slate-900/10 sm:px-10 sm:py-11 lg:py-12">
        {/* Foto Background */}
        <img
          src={heroBg}
          alt="Teknisi PLTS VelaSolaris"
          className="absolute inset-0 h-full w-full object-cover object-[center_37%]"
        />

        {/* Scrim halus dari kiri agar foto sisi kanan tetap cerah */}
        <div className="absolute inset-0 bg-linear-to-r from-slate-950/90 via-slate-950/55 to-transparent" />

        {/* Konten Teks */}
        <div className="relative z-10 max-w-xl space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
            VelaSolaris • Smart Energy Architect
          </p>

          <h1 className="text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
            Paket PLTS{" "}
            <span className="text-amber-400">Off-Grid &amp; Hybrid</span>{" "}
            2.600 – 7.800 Wp
          </h1>

          <p className="max-w-md text-xs leading-relaxed text-slate-200 sm:text-sm">
            Pilih kapasitas sistem tenaga surya siap pasang untuk rumah, villa,
            hingga area operasional Anda.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isAdmin ? (
              <Link
                to="/admin/products"
                className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-amber-400 active:scale-[0.98] sm:text-sm"
              >
                Kelola Katalog Admin
              </Link>
            ) : (
              <Link
                to="/consultation"
                className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-amber-400 active:scale-[0.98] sm:text-sm"
              >
                Konsultasi Kebutuhan Daya
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                switchCatalogTab("paket");
                document
                  .getElementById("katalog-paket")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-xs font-semibold text-white/90 underline-offset-4 transition hover:text-amber-300 hover:underline sm:text-sm"
            >
              Lihat Paket
            </button>
          </div>
        </div>
      </section>

      <div id="katalog-paket" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Katalog Produk PLTS
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Pilih paket instalasi lengkap atau beli komponen satuan sesuai
              kebutuhan listrik Anda.
            </p>
          </div>
        </div>

        {/* Switcher Interaktif Produk Paket vs Produk Komponen */}
        <div
          role="tablist"
          aria-label="Kategori Katalog PLTS"
          className="relative grid grid-cols-1 gap-2 rounded-2xl border border-slate-200/90 bg-slate-100/90 p-1.5 sm:grid-cols-2"
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-1.5 left-1.5 hidden w-[calc(50%-0.375rem)] rounded-xl bg-white shadow-sm ring-1 ring-amber-400/60 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:block ${
              catalogTab === "komponen"
                ? "translate-x-[calc(100%+0.25rem)]"
                : "translate-x-0"
            }`}
          />

          <button
            type="button"
            role="tab"
            aria-selected={catalogTab === "paket"}
            onClick={() => switchCatalogTab("paket")}
            className={`group relative z-10 flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-all duration-200 ${
              catalogTab === "paket"
                ? "bg-white shadow-sm ring-1 ring-amber-400/60 sm:bg-transparent sm:shadow-none sm:ring-0"
                : "hover:bg-white/55 active:scale-[0.99]"
            }`}
          >
            <div className="flex items-center gap-3.5">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
                  catalogTab === "paket"
                    ? "bg-amber-500 text-slate-950 shadow-xs"
                    : "bg-white text-slate-500 ring-1 ring-slate-200 group-hover:scale-105 group-hover:text-slate-900"
                }`}
              >
                <Package className="h-5 w-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-bold sm:text-base ${
                      catalogTab === "paket"
                        ? "text-slate-950"
                        : "text-slate-700 group-hover:text-slate-950"
                    }`}
                  >
                    Produk Paket
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums transition-colors ${
                      catalogTab === "paket"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {packageProducts.length}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Paket sistem lengkap 2.600 – 7.800 Wp siap pasang
                </p>
              </div>
            </div>
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full transition-all ${
                catalogTab === "paket"
                  ? "scale-100 bg-amber-500 ring-4 ring-amber-500/20"
                  : "scale-90 border border-slate-300 bg-transparent"
              }`}
            />
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={catalogTab === "komponen"}
            onClick={() => switchCatalogTab("komponen", componentCategory)}
            className={`group relative z-10 flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-all duration-200 ${
              catalogTab === "komponen"
                ? "bg-white shadow-sm ring-1 ring-amber-400/60 sm:bg-transparent sm:shadow-none sm:ring-0"
                : "hover:bg-white/55 active:scale-[0.99]"
            }`}
          >
            <div className="flex items-center gap-3.5">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
                  catalogTab === "komponen"
                    ? "bg-amber-500 text-slate-950 shadow-xs"
                    : "bg-white text-slate-500 ring-1 ring-slate-200 group-hover:scale-105 group-hover:text-slate-900"
                }`}
              >
                <Boxes className="h-5 w-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-bold sm:text-base ${
                      catalogTab === "komponen"
                        ? "text-slate-950"
                        : "text-slate-700 group-hover:text-slate-950"
                    }`}
                  >
                    Produk Komponen
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums transition-colors ${
                      catalogTab === "komponen"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {componentProducts.length}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Panel, inverter, proteksi listrik, kabel, mounting &amp; monitoring
                </p>
              </div>
            </div>
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full transition-all ${
                catalogTab === "komponen"
                  ? "scale-100 bg-amber-500 ring-4 ring-amber-500/20"
                  : "scale-90 border border-slate-300 bg-transparent"
              }`}
            />
          </button>
        </div>

        {catalogTab === "paket" ? (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nama paket, kapasitas (cth: 3900), tipe (Hybrid/Off-Grid), panel, atau baterai..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                title="Hapus pencarian"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {COMPONENT_CATEGORIES.map((cat) => {
                const count =
                  cat === "Semua"
                    ? componentProducts.length
                    : componentProducts.filter((c) => c.category === cat).length;
                const active = componentCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => switchCatalogTab("komponen", cat)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                      active
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={componentQuery}
                onChange={(e) => {
                  setComponentQuery(e.target.value);
                  setComponentPage(1);
                }}
                placeholder="Cari komponen PLTS (cth: MPPT, MCB DC, Kabel PV1-F, MC4, Mounting, Energy Meter)..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
              {componentQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setComponentQuery("");
                    setComponentPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  title="Hapus pencarian komponen"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {catalogTab === "komponen" ? (
        filteredComponents.length === 0 ? (
          <div className="animate-tab-enter rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-900">
              Komponen tidak ditemukan
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Tidak ada perangkat yang cocok dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={() => {
                switchCatalogTab("komponen", "Semua");
                setComponentQuery("");
              }}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Reset Filter Komponen
            </button>
          </div>
        ) : (
          <div key="tab-komponen" className="animate-tab-enter space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Menampilkan {compStartIndex + 1}–
                {Math.min(
                  compStartIndex + COMPONENTS_PER_PAGE,
                  filteredComponents.length
                )}{" "}
                dari {filteredComponents.length} komponen
              </span>
              <span>
                Halaman {safeComponentPage} dari {totalComponentPages}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {paginatedComponents.map((comp) => (
                <ComponentCard key={comp.slug} component={comp} />
              ))}
            </div>

            {totalComponentPages > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => goToComponentPage(safeComponentPage - 1)}
                  disabled={safeComponentPage === 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>

                {Array.from(
                  { length: totalComponentPages },
                  (_, idx) => idx + 1
                ).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => goToComponentPage(page)}
                    className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                      safeComponentPage === page
                        ? "bg-amber-500 text-slate-950"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToComponentPage(safeComponentPage + 1)}
                  disabled={safeComponentPage === totalComponentPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )
      ) : filtered.length === 0 ? (
        <div className="animate-tab-enter rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            Paket PLTS tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Tidak ada paket yang cocok dengan kata kunci &ldquo;{searchQuery}
            &rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setCurrentPage(1);
            }}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
        <div key="tab-paket" className="animate-tab-enter space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Menampilkan {startIndex + 1}–
              {Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)} dari{" "}
              {filtered.length} paket
            </span>
            <span>
              Halaman {safePage} dari {totalPages}
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginatedProducts.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                reviews={reviews}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => goToPage(page)}
                    className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                      safePage === page
                        ? "bg-amber-500 text-slate-950"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage === totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}