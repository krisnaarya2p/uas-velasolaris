import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingCart,
  ArrowLeft,
  ShieldCheck,
  MapPin,
  CreditCard,
  CheckCircle2,
  Zap,
  Truck,
} from "lucide-react";
import { useAuth, useCartOrder } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import {
  SHIPPING_COURIERS,
  getCourierCost,
  getShippingCourierOption,
} from "../../utils/shippingCouriers";
import ProductImage from "../../components/ProductImage";
import ComponentIllustration from "../../components/ComponentIllustration";
import {
  PaymentBrandLogos,
  PaymentMethodIcon,
} from "../../components/PaymentMethodLogos";
import { PAYMENT_METHODS } from "../../utils/paymentMethods";

function QtyStepper({ qty, max, onChange }) {
  return (
    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
      <button
        type="button"
        onClick={() => onChange(qty - 1)}
        className="p-2 text-slate-600 transition hover:bg-slate-50"
        aria-label="Kurangi jumlah"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-8 text-center text-xs font-semibold text-slate-900 tabular-nums">
        {qty}
      </span>
      <button
        type="button"
        disabled={qty >= max}
        onClick={() => onChange(qty + 1)}
        className="p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Tambah jumlah"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export default function CartCheckoutPage() {
  const { currentUser } = useAuth();
  const {
    cart,
    customCartItems,
    directCheckoutItem,
    setDirectCheckoutItem,
    cartCount,
    updateCartQty,
    updateCustomCartQty,
    removeCustomCartItem,
    clearDirectCheckout,
    createOrder,
    checkoutMode,
    setCheckoutMode,
  } = useCartOrder();
  const navigate = useNavigate();

  const [customerNameInput, setCustomerNameInput] = useState(null);
  const [phoneInput, setPhoneInput] = useState(null);
  const [addressInput, setAddressInput] = useState(null);
  const [cityInput, setCityInput] = useState(null);
  const [provinceInput, setProvinceInput] = useState(null);
  const [postalCodeInput, setPostalCodeInput] = useState(null);
  const [shippingCourierInput, setShippingCourierInput] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("virtual_account");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const customerName = customerNameInput ?? currentUser?.name ?? "";
  const phone = phoneInput ?? currentUser?.phone ?? "";
  const address = addressInput ?? currentUser?.address ?? "";
  const city = cityInput ?? currentUser?.city ?? "";
  const province = provinceInput ?? currentUser?.province ?? "";
  const postalCode = postalCodeInput ?? currentUser?.postal_code ?? "";

  const isDirectMode = checkoutMode === "direct" && Boolean(directCheckoutItem);
  const hasCartItems = cart.length > 0 || customCartItems.length > 0;

  const cartStandardTotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
  const cartCustomTotal = customCartItems.reduce(
    (sum, item) => sum + item.unit_price * item.qty,
    0
  );
  const directTotal = directCheckoutItem
    ? directCheckoutItem.unit_price * directCheckoutItem.qty
    : 0;

  const activeTotalPrice = isDirectMode
    ? directTotal
    : cartStandardTotal + cartCustomTotal;

  const hasPackageInCheckout = isDirectMode
    ? directCheckoutItem?.purchase_type === "package"
    : cart.some(({ product }) => product?.product_type !== "component") ||
      customCartItems.some((item) => item?.purchase_type === "package");
  const shippingCourier =
    shippingCourierInput ??
    (hasPackageInCheckout ? "velasolaris_cargo" : "jne_reg");
  const selectedCourierOption = getShippingCourierOption(shippingCourier);
  const shippingCost = getCourierCost(shippingCourier, {
    hasPackage: hasPackageInCheckout,
  });
  const grandTotal = activeTotalPrice + shippingCost;

  const updateDirectQty = (nextQty) => {
    if (!directCheckoutItem) return;
    const clamped = Math.min(
      directCheckoutItem.max_qty || 20,
      Math.max(1, nextQty)
    );
    setDirectCheckoutItem((prev) => (prev ? { ...prev, qty: clamped } : null));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!currentUser || !localStorage.getItem("vs_token")) {
      setError(
        "Silakan Masuk atau Daftar akun terlebih dahulu melalui tombol di pojok kanan atas untuk membuat pesanan."
      );
      return;
    }

    if (!isDirectMode && !hasCartItems) {
      setError("Keranjang masih kosong.");
      return;
    }

    setSubmitting(true);

    try {
      const checkoutResult = isDirectMode
        ? await createOrder({
            customerName: customerName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            province: province.trim(),
            postalCode: postalCode.trim(),
            shippingCourier,
            paymentMethod,
            notes: notes.trim(),
            directItem: directCheckoutItem,
            directCheckout: true,
          })
        : await createOrder({
            customerName: customerName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            province: province.trim(),
            postalCode: postalCode.trim(),
            shippingCourier,
            paymentMethod,
            notes: notes.trim(),
            customItems: customCartItems,
            directCheckout: false,
          });

      const createdOrder = checkoutResult?.order;
      const orderId = createdOrder?.order_id;

      if (!orderId) {
        throw new Error(
          "Pesanan berhasil diproses, tetapi ID pesanan dari server tidak ditemukan. Periksa riwayat pesanan."
        );
      }

      navigate(`/orders/${orderId}/payment`, {
        replace: true,
        state: {
          order: createdOrder,
          justCreated: true,
        },
      });
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat membuat pesanan.");
    } finally {
      setSubmitting(false);
    }
  };

  if (currentUser?.role === "admin") {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Keranjang Tidak Tersedia untuk Admin
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Akun Admin hanya dapat melihat katalog produk dan mengelola data di
          Admin Panel tanpa melakukan pembelian.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/admin"
            className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            Kembali ke Admin Panel
          </Link>
          <Link
            to="/"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Lihat Katalog
          </Link>
        </div>
      </div>
    );
  }

  if (!isDirectMode && !hasCartItems) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <ShoppingCart className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          Keranjang Masih Kosong
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Pilih paket atau komponen PLTS dari katalog terlebih dahulu sebelum
          melakukan checkout.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            Lihat Katalog Produk
          </Link>
          <Link
            to="/orders"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Riwayat Pesanan
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20";

  const canSubmit =
    !submitting && (isDirectMode ? Boolean(directCheckoutItem) : hasCartItems);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke katalog
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {isDirectMode ? "Checkout" : "Keranjang"}
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            {isDirectMode
              ? "Periksa produk atau komponen pilihan Anda lalu lengkapi lokasi pemasangan."
              : "Tinjau item di keranjang Anda sebelum membuat pesanan."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDirectMode && cartCount > 0 && (
            <button
              type="button"
              onClick={() => setCheckoutMode("cart")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>Lihat Keranjang ({cartCount})</span>
            </button>
          )}
        </div>
      </div>

      <form
        onSubmit={handleCheckout}
        className="grid items-start gap-8 lg:grid-cols-12"
      >
        {/* Kolom Kiri: Langkah 1 (Item Pesanan) & Langkah 2 (Alamat) */}
        <div className="space-y-6 lg:col-span-7">
          {isDirectMode && directCheckoutItem && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                    <Zap className="h-3.5 w-3.5" />
                    <span>1. Produk Dipilih</span>
                  </span>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                    Detail Pesanan
                  </h2>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                      {directCheckoutItem.product_snapshot?.component_slug ? (
                        <ComponentIllustration
                          slug={directCheckoutItem.product_snapshot.component_slug}
                          name={directCheckoutItem.title}
                          className="h-16 w-16"
                        />
                      ) : (
                        <ProductImage
                          product={directCheckoutItem.product_snapshot}
                          alt={directCheckoutItem.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          directCheckoutItem.purchase_type === "component"
                            ? "bg-slate-900 text-white"
                            : directCheckoutItem.is_customized
                            ? "bg-amber-500 text-slate-950"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {directCheckoutItem.purchase_type === "component"
                          ? "Komponen Satuan"
                          : directCheckoutItem.is_customized
                          ? "Paket Custom"
                          : directCheckoutItem.category}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {directCheckoutItem.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {directCheckoutItem.subtitle}
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-600 tabular-nums">
                        {formatRupiah(directCheckoutItem.unit_price)} / unit
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-200/80 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] text-slate-400">Subtotal</p>
                      <p className="text-base font-bold text-slate-900 tabular-nums">
                        {formatRupiah(directTotal)}
                      </p>
                    </div>
                    <QtyStepper
                      qty={directCheckoutItem.qty}
                      max={directCheckoutItem.max_qty || 20}
                      onChange={updateDirectQty}
                    />
                  </div>
                </div>

                {directCheckoutItem.components?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3">
                    {directCheckoutItem.components.map((comp) => (
                      <span
                        key={comp.key}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700"
                      >
                        {comp.qty}× {comp.name}
                        {comp.tierKey ? ` (${comp.tierKey.toUpperCase()})` : ""}
                      </span>
                    ))}
                  </div>
                )}

                {cartCount > 0 && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
                    <span>
                      Item di keranjang Anda ({cartCount}) tetap tersimpan aman.
                    </span>
                    <button
                      type="button"
                      onClick={clearDirectCheckout}
                      className="font-semibold text-slate-700 hover:text-slate-900 hover:underline"
                    >
                      Pakai item di keranjang
                    </button>
                  </div>
                )}
              </div>

            </section>
          )}

          {!isDirectMode && (
            <>
              <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="border-b border-slate-100 pb-3">
                  <p className="text-xs font-semibold text-amber-700">
                    1. Daftar Pesanan di Keranjang
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                    {cartCount} Item di Keranjang
                  </h2>
                </div>

                <div className="space-y-3">
                  {cart.map(({ product, qty }) => {
                    const capLabel = product.capacity_wp
                      ? `${Number(product.capacity_wp).toLocaleString("id-ID")} Wp`
                      : "";
                    return (
                      <div
                        key={`std-${product.id}`}
                        className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                            <ProductImage
                              product={product}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="inline-block rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                              {capLabel ? `${capLabel} • ` : ""}
                              {product.system_type}
                            </span>
                            <h3 className="mt-1 text-base font-bold text-slate-900">
                              {product.name}
                            </h3>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {formatRupiah(product.price)} / unit • Stok:{" "}
                              {product.stock}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                          <div className="text-left sm:text-right">
                            <p className="text-[11px] text-slate-400">
                              Subtotal
                            </p>
                            <p className="text-sm font-bold text-slate-900 tabular-nums">
                              {formatRupiah(product.price * qty)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <QtyStepper
                              qty={qty}
                              max={product.stock}
                              onChange={(nextQty) =>
                                updateCartQty(product.id, nextQty)
                              }
                            />
                            <button
                              type="button"
                              onClick={() => updateCartQty(product.id, 0)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Hapus dari keranjang"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {customCartItems.map((item) => (
                    <div
                      key={item.custom_id}
                      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/40 p-4"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                            {item.product_snapshot?.component_slug ? (
                              <ComponentIllustration
                                slug={item.product_snapshot.component_slug}
                                name={item.title}
                                className="h-16 w-16"
                              />
                            ) : (
                              <ProductImage
                                product={item.product_snapshot}
                                alt={item.title}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span
                              className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                item.purchase_type === "component"
                                  ? "bg-slate-900 text-white"
                                  : "bg-amber-500 text-slate-950"
                              }`}
                            >
                              {item.purchase_type === "component"
                                ? "Komponen Satuan"
                                : "Paket Custom"}
                            </span>
                            <h3 className="mt-1 text-base font-bold text-slate-900">
                              {item.title}
                            </h3>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {formatRupiah(item.unit_price)} / unit
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 border-t border-slate-200/80 pt-3 sm:border-t-0 sm:pt-0">
                          <div className="text-left sm:text-right">
                            <p className="text-[11px] text-slate-400">
                              Subtotal
                            </p>
                            <p className="text-sm font-bold text-slate-900 tabular-nums">
                              {formatRupiah(item.unit_price * item.qty)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <QtyStepper
                              qty={item.qty}
                              max={item.max_qty || 20}
                              onChange={(nextQty) =>
                                updateCustomCartQty(item.custom_id, nextQty)
                              }
                            />
                            <button
                              type="button"
                              onClick={() => removeCustomCartItem(item.custom_id)}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Hapus dari keranjang"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {item.components?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2.5">
                          {item.components.map((comp) => (
                            <span
                              key={comp.key}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                            >
                              {comp.qty}× {comp.name}
                              {comp.tierKey
                                ? ` (${comp.tierKey.toUpperCase()})`
                                : ""}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* Langkah 2: Data Lokasi Pemasangan */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="border-b border-slate-100 pb-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <MapPin className="h-3.5 w-3.5" />
                <span>2. Data Lokasi Pemasangan</span>
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-900">
                Informasi Penerima & Alamat Instalasi
              </h2>
              <p className="text-xs text-slate-500">
                Tim teknis akan menghubungi Anda untuk konfirmasi jadwal survei
                lokasi.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerNameInput(e.target.value)}
                  placeholder="Nama penerima"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  No. WhatsApp / Telepon
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Alamat Lengkap Lokasi Pemasangan
                </label>
                {currentUser && (
                  <Link
                    to="/profile?tab=alamat"
                    className="text-[11px] font-semibold text-amber-700 hover:underline"
                  >
                    Kelola alamat tersimpan →
                  </Link>
                )}
              </div>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="Contoh: Jl. Ahmad Yani No. 10, Kec. Buleleng"
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Kota / Kabupaten
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCityInput(e.target.value)}
                  placeholder="Singaraja / Denpasar"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Provinsi
                </label>
                <input
                  type="text"
                  required
                  value={province}
                  onChange={(e) => setProvinceInput(e.target.value)}
                  placeholder="Bali"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Kode Pos
                </label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCodeInput(e.target.value)}
                  placeholder="81112"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Catatan Daya / Atap (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Daya PLN 2200 VA, atap genteng"
                className={inputClass}
              />
            </div>
          </section>
        </div>

        {/* Kolom Kanan: Langkah 3 (Ringkasan & Pembayaran Sticky) */}
        <aside className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="border-b border-slate-100 pb-3">
            <p className="text-xs font-semibold text-amber-700">
              3. Ringkasan & Pembayaran
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900">
              Rincian Pesanan
            </h2>
          </div>

          {!currentUser && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900">
              Masuk atau daftar akun melalui tombol{" "}
              <strong>Masuk / Daftar</strong> di pojok kanan atas untuk
              menyelesaikan pesanan ini.
            </div>
          )}

          {/* Rincian Item */}
          <div className="space-y-2.5 text-xs">
            {isDirectMode && directCheckoutItem && (
              <>
                <div className="flex items-start justify-between gap-2 text-slate-700">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {directCheckoutItem.qty}× {directCheckoutItem.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {directCheckoutItem.subtitle}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                    {formatRupiah(directTotal)}
                  </span>
                </div>
                {directCheckoutItem.purchase_type === "component" &&
                  directCheckoutItem.components?.length > 1 && (
                    <div className="space-y-1 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                      {directCheckoutItem.components.map((c) => (
                        <div
                          key={c.key}
                          className="flex items-center justify-between"
                        >
                          <span>
                            {c.qty * directCheckoutItem.qty}× {c.name}
                          </span>
                          <span className="tabular-nums">
                            {formatRupiah(c.subtotal * directCheckoutItem.qty)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
              </>
            )}

            {!isDirectMode && (
              <>
                {cart.map(({ product, qty }) => (
                  <div
                    key={`summary-std-${product.id}`}
                    className="flex items-center justify-between gap-2 text-slate-600"
                  >
                    <span>
                      <strong className="text-slate-900">{qty}×</strong>{" "}
                      {product.name}
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(product.price * qty)}
                    </span>
                  </div>
                ))}

                {customCartItems.map((item) => (
                  <div
                    key={`summary-custom-${item.custom_id}`}
                    className="flex items-start justify-between gap-2 text-slate-600"
                  >
                    <div>
                      <span>
                        <strong className="text-slate-900">{item.qty}×</strong>{" "}
                        {item.title}
                      </span>
                      <p className="text-[11px] text-slate-400">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-slate-900 tabular-nums">
                      {formatRupiah(item.unit_price * item.qty)}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Pilih Jasa Pengiriman */}
          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Truck className="h-3.5 w-3.5 text-slate-400" />
              <span>Pilih Jasa Pengiriman</span>
            </label>

            <div className="grid gap-2">
              {SHIPPING_COURIERS.map((courier) => {
                const active = shippingCourier === courier.value;
                const fee = getCourierCost(courier.value, {
                  hasPackage: hasPackageInCheckout,
                });

                return (
                  <label
                    key={courier.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                      active
                        ? "border-amber-400 bg-amber-50/40 ring-1 ring-amber-400/30"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shippingCourier"
                      value={courier.value}
                      checked={active}
                      onChange={(e) => setShippingCourierInput(e.target.value)}
                      className="sr-only"
                    />
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                        active
                          ? "border-amber-200 bg-amber-500 text-slate-950"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                      }`}
                    >
                      <Truck className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900">
                          {courier.name}
                        </p>
                        <span
                          className={`shrink-0 text-xs font-bold tabular-nums ${
                            fee === 0 ? "text-emerald-700" : "text-slate-900"
                          }`}
                        >
                          {fee === 0 ? "Gratis" : formatRupiah(fee)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">
                          {courier.eta}
                        </span>
                        <span>• {courier.desc}</span>
                      </div>
                    </div>

                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        active
                          ? "border-amber-500 bg-amber-500 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {active && (
                        <CheckCircle2 className="h-3 w-3 text-slate-950" />
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Pilih Metode Pembayaran */}
          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <CreditCard className="h-3.5 w-3.5 text-slate-400" />
              <span>Pilih Metode Pembayaran</span>
            </label>
            <div className="space-y-2">
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentMethod === pm.value;
                return (
                  <button
                    key={pm.value}
                    type="button"
                    onClick={() => setPaymentMethod(pm.value)}
                    className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                      active
                        ? "border-amber-500 bg-amber-50/70 ring-1 ring-amber-500/25"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <PaymentMethodIcon method={pm.value} active={active} />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {pm.label}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                            {pm.desc}
                          </p>
                        </div>
                        <PaymentBrandLogos method={pm.value} />
                      </div>
                    </div>
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        active ? "text-amber-600" : "text-slate-200"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Total Biaya */}
          <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-sm">
            <div className="flex justify-between gap-2 text-xs text-slate-600">
              <span>Subtotal Produk</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatRupiah(activeTotalPrice)}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-xs text-slate-600">
              <span>Pengiriman ({selectedCourierOption.name})</span>
              <span
                className={`font-semibold tabular-nums ${
                  shippingCost === 0 ? "text-emerald-700" : "text-slate-900"
                }`}
              >
                {shippingCost === 0 ? "Gratis" : formatRupiah(shippingCost)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-2.5">
              <span className="text-sm font-semibold text-slate-900">
                Total Pembayaran
              </span>
              <span className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                {formatRupiah(grandTotal)}
              </span>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Membuat Pesanan..." : "Buat Pesanan"}
          </button>

          <p className="text-center text-[11px] leading-relaxed text-slate-500">
            Langkah berikutnya: Anda akan menuju halaman Konfirmasi Pembayaran
            untuk menyelesaikan transaksi.
          </p>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Harga & spesifikasi diverifikasi langsung oleh server.</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
