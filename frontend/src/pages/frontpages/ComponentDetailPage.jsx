import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  CheckCircle2,
  ChevronRight,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useAuth, useCartOrder, useCatalog } from "../../context/StoreContext";
import {
  findComponentBySlug,
  getComponentVariant,
} from "../../data/componentCatalog";
import { formatRupiah } from "../../utils/formatters";
import { useDynamicSeo } from "../../hooks/useDynamicSeo";
import ComponentIllustration from "../../components/ComponentIllustration";
import CartIconButton from "../../components/CartIconButton";

export default function ComponentDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { products } = useCatalog();
  const {
    addComponentToCart,
    startComponentDirectCheckout,
    setCheckoutMode,
  } = useCartOrder();
  const isAdmin = currentUser?.role === "admin";

  const component = useMemo(() => {
    const sqlComp = products.find(
      (item) => item.product_type === "component" && item.slug === slug
    );
    return sqlComp || findComponentBySlug(slug);
  }, [products, slug]);

  const [selectedVariantBySlug, setSelectedVariantBySlug] = useState({});
  const [activeTab, setActiveTab] = useState("detail"); // "detail" | "specs"
  const [qty, setQty] = useState(1);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [cartFeedback, setCartFeedback] = useState("");
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const selectedVariantKey =
    (component && selectedVariantBySlug[component.slug]) ||
    component?.defaultVariantKey;
  const selectedVariant = getComponentVariant(component, selectedVariantKey);

  const seoConfig = useMemo(() => {
    if (!component) {
      return {
        title: "Komponen Tidak Ditemukan | VelaSolaris",
        description: "Komponen PLTS tidak ditemukan.",
      };
    }
    return {
      title: `${component.name} | VelaSolaris`,
      description: component.summary,
      type: "product",
    };
  }, [component]);

  useDynamicSeo(seoConfig);

  if (!component || !selectedVariant) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-base font-bold text-slate-800">
          Produk komponen PLTS tidak ditemukan.
        </p>
        <Link
          to="/"
          className="mt-4 inline-block text-sm font-semibold text-amber-700 hover:underline"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const maxStock = Math.max(1, Number(component.stock || 0));
  const isOutOfStock = Number(component.stock || 0) <= 0;
  const safeQty = Math.min(maxStock, Math.max(1, Number(qty) || 1));
  const subtotal = selectedVariant.price * safeQty;

  const showCartFeedback = (message) => {
    setCartFeedback(message);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setCartFeedback(""), 3200);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return false;
    const ok = addComponentToCart(
      component,
      selectedVariant,
      safeQty,
      note.trim()
    );
    if (ok) {
      showCartFeedback(
        `${safeQty}× ${component.shortName} (${selectedVariant.label}) masuk ke keranjang.`
      );
    }
    return ok;
  };

  const handleCheckout = () => {
    if (isOutOfStock) return;
    startComponentDirectCheckout(
      component,
      selectedVariant,
      safeQty,
      note.trim()
    );
    navigate("/cart");
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb ala e-commerce */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
      >
        <Link to="/" className="font-medium text-amber-700 hover:underline">
          Katalog
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          to={`/?tab=komponen&category=${encodeURIComponent(
            component.category
          )}#katalog-paket`}
          className="font-medium text-slate-700 transition hover:text-amber-700 hover:underline"
        >
          {component.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="truncate font-medium text-slate-900">
          {component.shortName}
        </span>
      </nav>

      {/* Grid 3 Kolom ala Tokopedia */}
      <div className="grid items-start gap-7 lg:grid-cols-12">
        {/* Kiri: Visual / Ilustrasi Alat */}
        <div className="space-y-3 lg:col-span-4">
          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-8">
            <ComponentIllustration
              component={component}
              className="h-60 w-60 sm:h-72 sm:w-72"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500">
            <span>Sub-kategori: {component.subCategory}</span>
            <span className="font-semibold text-slate-800">
              {selectedVariant.label}
            </span>
          </div>
        </div>

        {/* Tengah: Judul, Harga, Varian, & Tab Detail/Spesifikasi */}
        <div className="space-y-5 lg:col-span-4 xl:col-span-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                {component.category}
              </span>
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                {component.subCategory}
              </span>
            </div>

            <h1 className="mt-2.5 text-xl font-bold leading-snug tracking-tight text-slate-900 sm:text-2xl">
              {component.name}
            </h1>

            <p className="mt-1.5 text-xs text-slate-500">
              Stok{" "}
              <strong className="text-slate-800 tabular-nums">
                {component.stock} {component.unitLabel}
              </strong>{" "}
              • Satuan {component.unitLabel}
            </p>
          </div>

          <div className="border-y border-slate-200 py-4">
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
              {formatRupiah(selectedVariant.price)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Harga per {component.unitLabel} ({selectedVariant.label})
            </p>
          </div>

          {/* Pilihan Varian */}
          <div>
            <p className="text-xs font-semibold text-slate-800">
              Pilih Varian:{" "}
              <span className="font-medium text-amber-700">
                {selectedVariant.label}
              </span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {component.variants.map((variant) => {
                const isSelected = selectedVariant.key === variant.key;
                return (
                  <button
                    key={variant.key}
                    type="button"
                    onClick={() =>
                      setSelectedVariantBySlug((prev) => ({
                        ...prev,
                        [component.slug]: variant.key,
                      }))
                    }
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      isSelected
                        ? "border-amber-500 bg-amber-50 text-amber-800 ring-1 ring-amber-500/30"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Detail Produk & Spesifikasi */}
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
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-slate-50 p-3.5 text-xs">
                  <div>
                    <dt className="text-slate-400">Kondisi</dt>
                    <dd className="font-semibold text-slate-800">Baru</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Min. Pemesanan</dt>
                    <dd className="font-semibold text-slate-800">
                      1 {component.unitLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Kategori</dt>
                    <dd className="font-semibold text-slate-800">
                      {component.category}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Sub-kategori</dt>
                    <dd className="font-semibold text-slate-800">
                      {component.subCategory}
                    </dd>
                  </div>
                </dl>

                <p className="font-medium text-slate-800">{component.summary}</p>
                <p>{component.description}</p>

                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Keunggulan Utama
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {component.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="p-5">
                <dl className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {component.specs.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between gap-4 py-2.5"
                    >
                      <dt className="text-slate-500">{row.label}</dt>
                      <dd className="text-right font-medium text-slate-900">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Kanan Sticky: Atur Jumlah & Catatan (atau Pratinjau Admin) */}
        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24 lg:col-span-4 xl:col-span-3">
          {isAdmin ? (
            <>
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                  Mode Pratinjau Admin
                </span>
                <h2 className="text-sm font-bold text-slate-900">
                  Informasi Stok &amp; Varian
                </h2>
                <p className="text-xs leading-relaxed text-slate-500">
                  Akun Admin hanya dapat melihat rincian komponen tanpa fitur
                  keranjang atau pembelian.
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Varian Dipilih</span>
                  <span className="text-right font-semibold text-slate-900">
                    {selectedVariant.label}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-t border-slate-200/70 pt-2">
                  <span className="text-slate-500">Harga Satuan</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatRupiah(selectedVariant.price)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-t border-slate-200/70 pt-2">
                  <span className="text-slate-500">Stok Tersedia</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {component.stock} {component.unitLabel}
                  </span>
                </div>
              </div>

              <Link
                to="/admin/products?tab=komponen"
                className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                Kelola Komponen di Admin
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-sm font-bold text-slate-900">
                Atur jumlah dan catatan
              </h2>

              <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">
                Varian:{" "}
                <strong className="text-slate-900">
                  {selectedVariant.label}
                </strong>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex h-10 items-center rounded-xl border border-slate-300 bg-white">
                  <button
                    type="button"
                    disabled={isOutOfStock || safeQty <= 1}
                    onClick={() => setQty(Math.max(1, safeQty - 1))}
                    className="p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Kurangi jumlah"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={maxStock}
                    disabled={isOutOfStock}
                    value={safeQty}
                    onChange={(e) =>
                      setQty(
                        Math.max(
                          1,
                          Math.min(maxStock, Number(e.target.value) || 1)
                        )
                      )
                    }
                    className="w-11 border-x border-slate-200 py-1.5 text-center text-sm font-semibold text-slate-900 tabular-nums focus:outline-none disabled:bg-slate-50"
                  />
                  <button
                    type="button"
                    disabled={isOutOfStock || safeQty >= maxStock}
                    onClick={() => setQty(Math.min(maxStock, safeQty + 1))}
                    className="p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Tambah jumlah"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="text-xs text-slate-600">
                  Stok Total:{" "}
                  <strong className="text-slate-900 tabular-nums">
                    {component.stock}
                  </strong>
                </p>
              </div>

              <div>
                {noteOpen || note ? (
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Contoh: Warna merah, kirim pagi"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setNoteOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Tambah Catatan</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-medium text-slate-500">
                  Subtotal
                </span>
                <span className="text-lg font-bold text-slate-900 tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <CartIconButton
                  size="lg"
                  disabled={isOutOfStock}
                  onAdd={handleAddToCart}
                  title={isOutOfStock ? "Stok habis" : "Masukkan ke keranjang"}
                />
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleCheckout}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isOutOfStock ? "Stok Habis" : "Checkout"}
                </button>
              </div>

              {cartFeedback && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                  <span>{cartFeedback}</span>
                  <Link
                    to="/cart"
                    onClick={() => setCheckoutMode("cart")}
                    className="shrink-0 font-semibold text-emerald-900 underline"
                  >
                    Lihat
                  </Link>
                </div>
              )}

              <div className="space-y-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <p className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Spesifikasi diverifikasi sesuai standar PLTS</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>Gratis konsultasi kompatibilitas komponen</span>
                </p>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
