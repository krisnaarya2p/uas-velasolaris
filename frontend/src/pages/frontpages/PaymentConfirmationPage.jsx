import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  PackageCheck,
  Phone,
  RefreshCw,
  ShieldCheck,
  Truck,
  User,
} from "lucide-react";
import {
  useAuth,
  useCartOrder,
  useCatalog,
} from "../../context/StoreContext";
import { apiRequest, mapOrderFromApi } from "../../utils/api";
import { formatRupiah } from "../../utils/formatters";
import {
  PAYMENT_METHODS,
  formatOrderPaymentLabel,
  getPaymentMethodOption,
  isOnlinePaymentMethod,
} from "../../utils/paymentMethods";
import { formatShippingLabel } from "../../utils/shippingCouriers";
import {
  PaymentBrandLogos,
  PaymentMethodIcon,
} from "../../components/PaymentMethodLogos";
import ProductImage from "../../components/ProductImage";
import ComponentIllustration from "../../components/ComponentIllustration";

const ORDER_STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200/80",
  processing: "bg-sky-50 text-sky-800 ring-sky-200/80",
  shipped: "bg-indigo-50 text-indigo-800 ring-indigo-200/80",
  completed: "bg-emerald-50 text-emerald-800 ring-emerald-200/80",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const PAYMENT_STATUS_STYLE = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  unpaid: "bg-amber-50 text-amber-800 ring-amber-200/80",
  failed: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const NOTICE_STYLES = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  info: "border-sky-200 bg-sky-50 text-sky-900",
  error: "border-rose-200 bg-rose-50 text-rose-900",
};

function resolveInitialMethod(paymentMethod) {
  if (
    paymentMethod &&
    paymentMethod !== "midtrans" &&
    isOnlinePaymentMethod(paymentMethod)
  ) {
    return paymentMethod;
  }
  if (paymentMethod === "midtrans") {
    return "online_all";
  }
  return "virtual_account";
}

export default function PaymentConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { orders, openMidtransSnap, syncMidtransPayment, refreshOrders } =
    useCartOrder();
  const { products } = useCatalog();

  const contextOrder = orders.find(
    (o) =>
      Number(o.order_id) === Number(orderId) || String(o.id) === String(orderId)
  );
  const stateOrder = location.state?.order || null;

  const [fetchedOrder, setFetchedOrder] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [fetchSettled, setFetchSettled] = useState(false);
  const [paying, setPaying] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [methodOverride, setMethodOverride] = useState(null);
  const [showMethodPicker, setShowMethodPicker] = useState(false);
  const [notice, setNotice] = useState(() =>
    location.state?.justCreated
      ? {
        type: "info",
        text: "Pesanan berhasil dibuat. Klik Bayar Sekarang untuk langsung melanjutkan pembayaran.",
      }
      : null
  );

  const order = contextOrder || fetchedOrder || stateOrder;
  const hasToken =
    typeof window !== "undefined" && Boolean(localStorage.getItem("vs_token"));
  const needsRemoteFetch = Boolean(orderId && hasToken && !contextOrder);
  const loadingOrder =
    needsRemoteFetch && !stateOrder && !fetchedOrder && !fetchSettled;

  useEffect(() => {
    if (!needsRemoteFetch) {
      return undefined;
    }

    let cancelled = false;

    apiRequest(`/api/orders/${orderId}`)
      .then((res) => {
        if (cancelled) return;
        if (res?.order) {
          setFetchedOrder(mapOrderFromApi(res.order));
        }
        setLoadError("");
        setFetchSettled(true);
      })
      .catch((err) => {
        if (cancelled) return;
        if (!stateOrder) {
          setLoadError(
            err.message ||
            "Data pesanan tidak ditemukan atau tidak dapat diakses."
          );
        }
        setFetchSettled(true);
      });

    return () => {
      cancelled = true;
    };
  }, [orderId, needsRemoteFetch, stateOrder]);

  const initialMethod = resolveInitialMethod(order?.payment_method);
  const selectedMethod = methodOverride ?? initialMethod;

  const isPaid = order?.raw_payment_status === "paid";
  const isCancelled = order?.raw_status === "cancelled";
  const isPayable =
    Boolean(order) &&
    order.raw_payment_status === "unpaid" &&
    order.raw_status !== "cancelled";

  const resolveProductForItem = (item) => {
    const match = products.find(
      (p) => Number(p.id) === Number(item.product_id)
    );
    if (match) return match;
    return {
      id: item.product_id,
      name: item.name,
      capacity_wp: item.capacity_wp,
    };
  };

  const handlePayNow = async (forceNewAttempt = false) => {
    if (!order?.order_id || !isPayable) return;

    const shouldResetAttempt =
      Boolean(forceNewAttempt) || selectedMethod !== initialMethod;

    setNotice(null);
    setPaying(true);
    setShowMethodPicker(false);

    try {
      await openMidtransSnap(order.order_id, {
        paymentMethod: selectedMethod,
        forceNew: shouldResetAttempt,
        onComplete: async ({ resultType, order: syncedOrder }) => {
          setPaying(false);
          if (syncedOrder) {
            setFetchedOrder(syncedOrder);
          }

          if (
            resultType === "success" ||
            syncedOrder?.raw_payment_status === "paid"
          ) {
            await refreshOrders().catch(() => { });
            navigate("/orders", {
              replace: true,
              state: {
                paymentResult: "success",
                orderId: order.order_id,
              },
            });
            return;
          }

          if (resultType === "pending" || resultType === "closed") {
            setNotice({
              type: "pending",
              text: "Pembayaran belum selesai. Jika Anda sudah melakukan pembayaran, klik Cek Status Pembayaran untuk memperbarui status pesanan.",
            });
            return;
          }

          setNotice({
            type: "error",
            text: "Transaksi pembayaran gagal atau dibatalkan. Silakan coba kembali.",
          });
        },
      });
    } catch (err) {
      setPaying(false);
      setNotice({
        type: "error",
        text:
          err.message ||
          "Gagal membuka halaman pembayaran. Silakan muat ulang dan coba lagi.",
      });
    }
  };

  const handleCheckStatus = async () => {
    if (!order?.order_id) return;

    setNotice(null);
    setSyncing(true);

    try {
      const result = await syncMidtransPayment(order.order_id);
      if (result.order) {
        setFetchedOrder(result.order);
      }

      if (result.order?.raw_payment_status === "paid") {
        navigate("/orders", {
          replace: true,
          state: {
            paymentResult: "success",
            orderId: order.order_id,
          },
        });
        return;
      }

      if (result.order?.raw_payment_status === "failed") {
        setNotice({
          type: "error",
          text: `Transaksi #${order.id} tercatat gagal atau sudah kedaluwarsa.`,
        });
      } else {
        setNotice({
          type: "info",
          text:
            result.message ||
            `Transaksi #${order.id} masih menunggu penyelesaian pembayaran.`,
        });
      }
    } catch (err) {
      setNotice({
        type: "error",
        text: err.message || "Gagal memeriksa status pembayaran.",
      });
    } finally {
      setSyncing(false);
    }
  };

  if (loadingOrder) {
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-amber-500" />
        <p className="mt-4 text-sm font-semibold text-slate-800">
          Memuat konfirmasi pembayaran...
        </p>
      </div>
    );
  }

  if (!order || !currentUser) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
          <AlertCircle className="h-5 w-5" />
        </div>
        <p className="mt-4 text-base font-bold text-slate-900">
          Konfirmasi Pembayaran Tidak Tersedia
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {loadError ||
            "Pastikan Anda sudah masuk menggunakan akun pemesan yang sesuai."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            to="/orders"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Lihat Riwayat Pesanan
          </Link>
          <Link
            to="/"
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  const orderStatusClass =
    ORDER_STATUS_STYLE[order.raw_status] ||
    "bg-amber-50 text-amber-800 ring-amber-200/80";
  const paymentStatusClass =
    PAYMENT_STATUS_STYLE[order.raw_payment_status] ||
    "bg-slate-100 text-slate-700 ring-slate-200";

  const activeMethodOption = getPaymentMethodOption(selectedMethod);
  const itemCount = (order.items || []).reduce(
    (sum, item) => sum + Number(item.qty || 1),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke riwayat pesanan</span>
          </Link>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            Konfirmasi Pembayaran
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Periksa rincian pesanan dan selesaikan pembayaran untuk memproses
            pengiriman maupun instalasi.
          </p>
        </div>

        {/* Stepper 3 Tahap */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs shadow-xs">
          <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Check className="h-3 w-3" />
            </span>
            Buat Pesanan
          </span>
          <span className="text-slate-300">/</span>
          <span
            className={`inline-flex items-center gap-1 font-semibold ${isPaid ? "text-emerald-700" : "text-amber-700"
              }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${isPaid
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-500 text-slate-950"
                }`}
            >
              {isPaid ? <Check className="h-3 w-3" /> : "2"}
            </span>
            Konfirmasi Pembayaran
          </span>
          <span className="text-slate-300">/</span>
          <span
            className={`inline-flex items-center gap-1 ${isPaid
              ? "font-semibold text-emerald-700"
              : "font-medium text-slate-400"
              }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${isPaid
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-500"
                }`}
            >
              3
            </span>
            Selesai
          </span>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-xs sm:text-sm ${NOTICE_STYLES[notice.type] || NOTICE_STYLES.info
            }`}
        >
          {notice.type === "pending" ? (
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          ) : notice.type === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
          )}
          <p className="font-medium leading-relaxed">{notice.text}</p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Kiri: Detail Pesanan & Penerima */}
        <div className="space-y-6 lg:col-span-2">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-sm font-bold text-slate-900">
                  #{order.id}
                </span>
                {order.created_at && (
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    {order.created_at}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {order.payment_status && (
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${paymentStatusClass}`}
                  >
                    {order.payment_status}
                  </span>
                )}
                {order.status && (
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${orderStatusClass}`}
                  >
                    {order.status}
                  </span>
                )}
              </div>
            </div>

            {/* Info Pemesan & Lokasi */}
            <div className="grid gap-4 border-b border-slate-100 p-5 text-xs text-slate-600 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Penerima & Kontak
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {order.customer_name}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-slate-600">
                    <Phone className="h-3 w-3 text-slate-400" />
                    {order.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Lokasi Pengiriman & Pemasangan
                  </p>
                  <p className="mt-0.5 font-medium leading-relaxed text-slate-800">
                    {order.address}
                  </p>
                  {order.shipping_courier && (
                    <p className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      <Truck className="h-3 w-3 text-slate-500" />
                      <span>{formatShippingLabel(order.shipping_courier)}</span>
                    </p>
                  )}
                  {order.notes && (
                    <p className="mt-1 inline-flex items-start gap-1 text-amber-700">
                      <FileText className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>{order.notes}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Daftar Produk / Komponen Dipesan */}
            <div className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">
                  Item Pesanan ({itemCount} unit)
                </h2>
                <span className="text-xs text-slate-500">
                  Pesanan tersimpan di sistem
                </span>
              </div>

              <ul className="divide-y divide-slate-100">
                {(order.items || []).map((item, idx) => {
                  const isPackageItem =
                    Boolean(item.product_id) && item.item_type !== "component";
                  const matchedProduct = resolveProductForItem(item);

                  return (
                    <li
                      key={`${item.product_id ?? "custom"}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3.5">
                        {isPackageItem ? (
                          <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                            <ProductImage
                              product={matchedProduct}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                            <ComponentIllustration
                              component={matchedProduct}
                              slug={item.product_slug}
                              name={item.name}
                              className="h-11 w-11"
                            />
                          </div>
                        )}

                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            {item.qty} unit × {formatRupiah(item.price)}
                          </p>
                        </div>
                      </div>

                      <span className="text-sm font-bold text-slate-900 tabular-nums">
                        {formatRupiah(item.price * item.qty)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </div>

        {/* Kanan: Ringkasan Metode Pembayaran & Lanjutkan Bayar */}
        <aside className="h-fit space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                <span>Metode Pembayaran Dipilih</span>
              </label>
              {isPayable && (
                <button
                  type="button"
                  disabled={paying}
                  onClick={() => setShowMethodPicker((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-amber-700 transition hover:bg-amber-50 disabled:opacity-50"
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  <span>{showMethodPicker ? "Tutup" : "Ganti Metode"}</span>
                </button>
              )}
            </div>

            {showMethodPicker && isPayable ? (
              <div className="space-y-2">
                {PAYMENT_METHODS.map((pm) => {
                  const active = selectedMethod === pm.value;
                  return (
                    <button
                      key={pm.value}
                      type="button"
                      disabled={paying}
                      onClick={() => setMethodOverride(pm.value)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-amber-400 bg-amber-50/50 ring-1 ring-amber-400/30"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <PaymentMethodIcon method={pm.value} active={active} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900">
                              {pm.label}
                            </p>
                            {active && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                            {pm.desc}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2.5 border-t border-slate-100 pt-2">
                        <PaymentBrandLogos method={pm.value} compact />
                      </div>
                    </button>
                  );
                })}

                <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-[11px] leading-relaxed text-sky-900">
                  Salah pilih bank (misal BCA VA)? Pilih kategori di atas lalu
                  klik <strong>Pilih Ulang Bank / Metode</strong> di bawah untuk
                  membuka ulang daftar kanal pembayaran.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5">
                <div className="flex items-start gap-3">
                  <PaymentMethodIcon method={selectedMethod} active />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs font-bold text-slate-900">
                      {order.midtrans_payment_type &&
                      selectedMethod === initialMethod
                        ? formatOrderPaymentLabel(order)
                        : activeMethodOption.label}
                    </p>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      {activeMethodOption.desc}
                    </p>
                  </div>
                </div>

                <div className="mt-3 border-t border-amber-200/60 pt-2.5">
                  <PaymentBrandLogos
                    method={selectedMethod}
                    channel={
                      selectedMethod === initialMethod
                        ? order.midtrans_payment_type
                        : null
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* Ringkasan Tagihan */}
          <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-sm">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Subtotal Produk</span>
              <span className="font-medium text-slate-900 tabular-nums">
                {formatRupiah(order.subtotal || order.total_price)}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-xs text-slate-600">
              <span>
                {order.shipping_courier
                  ? `Pengiriman (${formatShippingLabel(order.shipping_courier)})`
                  : "Biaya Survei & Pengiriman"}
              </span>
              <span
                className={`shrink-0 font-semibold tabular-nums ${
                  order.shipping_cost > 0 ? "text-slate-900" : "text-emerald-700"
                }`}
              >
                {order.shipping_cost > 0
                  ? formatRupiah(order.shipping_cost)
                  : "Gratis"}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-2.5">
              <span className="text-sm font-semibold text-slate-900">
                Total Tagihan
              </span>
              <span className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">
                {formatRupiah(order.total_price)}
              </span>
            </div>
          </div>

          {/* Tombol Aksi */}
          {isPaid ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Pembayaran untuk pesanan ini telah lunas.</span>
              </div>
              <Link
                to="/orders"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <PackageCheck className="h-4 w-4" />
                <span>Lihat Riwayat Pesanan</span>
              </Link>
            </div>
          ) : isCancelled ? (
            <Link
              to="/orders"
              className="flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Kembali ke Riwayat Pesanan
            </Link>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={paying}
                onClick={() => handlePayNow(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CreditCard className="h-4 w-4" />
                <span>
                  {paying
                    ? "Membuka Pembayaran..."
                    : selectedMethod !== initialMethod
                      ? `Bayar via ${activeMethodOption.label}`
                      : "Bayar Sekarang"}
                </span>
              </button>

              <button
                type="button"
                disabled={paying}
                onClick={() => handlePayNow(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50/70 px-4 py-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100/70 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Pilih Ulang Bank / Ganti Metode</span>
              </button>

              <button
                type="button"
                disabled={syncing}
                onClick={handleCheckStatus}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
                />
                <span>
                  {syncing ? "Memeriksa Status..." : "Cek Status Pembayaran"}
                </span>
              </button>

              <Link
                to="/orders"
                className="block w-full py-1.5 text-center text-xs font-medium text-slate-500 transition hover:text-slate-900"
              >
                Bayar nanti lewat Riwayat Pesanan
              </Link>
            </div>
          )}

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Transaksi aman & status terkonfirmasi otomatis.</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
