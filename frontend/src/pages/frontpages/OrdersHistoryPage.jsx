import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  MessageSquare,
  PackageCheck,
  Phone,
  RefreshCw,
  Sun,
  Truck,
  User,
  X,
} from "lucide-react";
import { useCartOrder, useCatalog, useEngagement } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import { toProductSlug } from "../../utils/productSlug";
import {
  formatOrderPaymentLabel,
  isOnlinePaymentMethod,
} from "../../utils/paymentMethods";
import { formatShippingLabel } from "../../utils/shippingCouriers";
import ProductImage from "../../components/ProductImage";
import ComponentIllustration from "../../components/ComponentIllustration";
import { PaymentBrandLogos } from "../../components/PaymentMethodLogos";

const ORDER_STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200/80",
  processing: "bg-sky-50 text-sky-800 ring-sky-200/80",
  shipped: "bg-indigo-50 text-indigo-800 ring-indigo-200/80",
  completed: "bg-emerald-50 text-emerald-800 ring-emerald-200/80",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const PAYMENT_STATUS_STYLE = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  unpaid: "bg-slate-100 text-slate-700 ring-slate-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const CONSULTATION_STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200/80",
  contacted: "bg-sky-50 text-sky-800 ring-sky-200/80",
  quoted: "bg-indigo-50 text-indigo-800 ring-indigo-200/80",
  accepted: "bg-emerald-50 text-emerald-800 ring-emerald-200/80",
  completed: "bg-emerald-50 text-emerald-800 ring-emerald-200/80",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const NOTICE_STYLES = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  closed: "border-amber-200 bg-amber-50 text-amber-900",
  info: "border-sky-200 bg-sky-50 text-sky-900",
  error: "border-rose-200 bg-rose-50 text-rose-900",
};

export default function OrdersHistoryPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { orders, refreshOrders, syncMidtransPayment } = useCartOrder();
  const { products } = useCatalog();
  const { consultations } = useEngagement();

  const [syncingOrderId, setSyncingOrderId] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);
  const [routeNoticeDismissed, setRouteNoticeDismissed] = useState(false);

  const tabParam = searchParams.get("tab");
  const activeTab = tabParam === "konsultasi" ? "konsultasi" : "pesanan";

  const handleTabChange = (nextTab) => {
    if (nextTab === "konsultasi") {
      setSearchParams({ tab: "konsultasi" }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const lastSyncRunRef = useRef(0);
  const ordersRef = useRef(orders);

  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  const syncUnpaidMidtransOrders = useCallback(
    async ({ force = false, listOverride = null } = {}) => {
      const now = Date.now();
      if (!force && now - lastSyncRunRef.current < 1500) return;
      lastSyncRunRef.current = now;

      const sourceList = listOverride || ordersRef.current || [];
      const pendingMidtrans = sourceList
        .filter(
          (order) =>
            order.order_id &&
            isOnlinePaymentMethod(order.payment_method) &&
            order.raw_payment_status === "unpaid" &&
            order.raw_status !== "cancelled"
        )
        .slice(0, 3);

      if (pendingMidtrans.length === 0) return;

      await Promise.allSettled(
        pendingMidtrans.map((order) => syncMidtransPayment(order.order_id))
      );
    },
    [syncMidtransPayment]
  );

  // Muat ulang pesanan saat halaman dibuka dan langsung sinkronkan order Midtrans yang masih menunggu.
  useEffect(() => {
    let active = true;

    refreshOrders()
      .then((freshOrders) => {
        if (!active) return;
        return syncUnpaidMidtransOrders({
          force: true,
          listOverride: freshOrders,
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [refreshOrders, syncUnpaidMidtransOrders]);

  // Saat berpindah kembali dari tab Midtrans Payment Simulator, langsung cek pembaruan status.
  useEffect(() => {
    const handleTabReturn = () => {
      if (document.visibilityState && document.visibilityState !== "visible") {
        return;
      }
      refreshOrders()
        .then((freshOrders) =>
          syncUnpaidMidtransOrders({ listOverride: freshOrders })
        )
        .catch(() => {});
    };

    window.addEventListener("focus", handleTabReturn);
    document.addEventListener("visibilitychange", handleTabReturn);

    return () => {
      window.removeEventListener("focus", handleTabReturn);
      document.removeEventListener("visibilitychange", handleTabReturn);
    };
  }, [refreshOrders, syncUnpaidMidtransOrders]);

  const hasUnpaidMidtrans = useMemo(
    () =>
      orders.some(
        (order) =>
          isOnlinePaymentMethod(order.payment_method) &&
          order.raw_payment_status === "unpaid" &&
          order.raw_status !== "cancelled"
      ),
    [orders]
  );

  // Polling ringan selama maksimal 60 detik bila masih ada transaksi belum dibayar.
  useEffect(() => {
    if (!hasUnpaidMidtrans) return undefined;

    let attempts = 0;
    const intervalId = setInterval(() => {
      attempts += 1;
      if (attempts > 15) {
        clearInterval(intervalId);
        return;
      }

      if (attempts % 2 === 0) {
        syncUnpaidMidtransOrders({ force: true }).catch(() => {});
      } else {
        refreshOrders().catch(() => {});
      }
    }, 4000);

    return () => clearInterval(intervalId);
  }, [hasUnpaidMidtrans, refreshOrders, syncUnpaidMidtransOrders]);

  const routeNotice = useMemo(() => {
    if (routeNoticeDismissed || !location.state?.paymentResult) return null;

    const targetOrder = orders.find(
      (o) => Number(o.order_id) === Number(location.state.orderId)
    );
    const isAlreadyPaid = targetOrder?.raw_payment_status === "paid";

    if (location.state.paymentResult === "success" || isAlreadyPaid) {
      return {
        type: "success",
        text: "Pembayaran berhasil terkonfirmasi. Status pesanan Anda telah diperbarui menjadi Sudah Dibayar.",
      };
    }

    if (
      location.state.paymentResult === "pending" ||
      location.state.paymentResult === "closed"
    ) {
      return {
        type: "pending",
        text: "Pesanan menunggu penyelesaian pembayaran. Setelah membayar via QRIS / Simulator, status akan diperbarui otomatis atau klik Cek Status.",
      };
    }

    return {
      type: "error",
      text:
        location.state.message ||
        "Pembayaran online belum selesai dibuat. Anda dapat menekan Bayar Sekarang pada pesanan terkait.",
    };
  }, [routeNoticeDismissed, location.state, orders]);

  const activeBanner = actionNotice || routeNotice;

  const handleSyncOrder = async (order) => {
    setActionNotice(null);
    setSyncingOrderId(order.order_id);

    try {
      const result = await syncMidtransPayment(order.order_id);
      if (result.order?.raw_payment_status === "paid") {
        setActionNotice({
          type: "success",
          text: `Pembayaran #${order.id} berhasil dikonfirmasi sebagai Sudah Dibayar.`,
        });
      } else if (result.order?.raw_payment_status === "failed") {
        setActionNotice({
          type: "error",
          text: `Transaksi #${order.id} tercatat gagal atau sudah kedaluwarsa.`,
        });
      } else {
        setActionNotice({
          type: "info",
          text:
            result.message ||
            `Transaksi #${order.id} masih menunggu penyelesaian pembayaran.`,
        });
      }
    } catch (err) {
      setActionNotice({
        type: "error",
        text: err.message || "Gagal memeriksa status pembayaran.",
      });
    } finally {
      setSyncingOrderId(null);
    }
  };

  const resolveProductForItem = (item) => {
    const match = products.find((p) => Number(p.id) === Number(item.product_id));
    if (match) return match;
    return {
      id: item.product_id,
      name: item.name,
      capacity_wp: item.capacity_wp,
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {activeTab === "pesanan" ? "Riwayat Pesanan" : "Riwayat Konsultasi"}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {activeTab === "pesanan"
              ? "Pantau status pengerjaan teknis, pembayaran, dan detail item yang dipesan."
              : "Pantau tanggapan tim teknis, estimasi penawaran, dan status konsultasi PLTS Anda."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab === "pesanan" && hasUnpaidMidtrans && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
              <Clock className="h-3.5 w-3.5 text-amber-600" />
              Menunggu konfirmasi pembayaran
            </span>
          )}

          <div
            role="tablist"
            aria-label="Filter jenis riwayat"
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "pesanan"}
              onClick={() => handleTabChange("pesanan")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                activeTab === "pesanan"
                  ? "bg-amber-500 text-slate-950 shadow-xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <PackageCheck className="h-4 w-4" />
              <span>Riwayat Pesanan ({orders.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "konsultasi"}
              onClick={() => handleTabChange("konsultasi")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                activeTab === "konsultasi"
                  ? "bg-amber-500 text-slate-950 shadow-xs"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span>Riwayat Konsultasi ({consultations.length})</span>
            </button>
          </div>
        </div>
      </div>

      {activeTab === "pesanan" ? (
        <section className="space-y-4">
          {activeBanner && (
            <div
              role="status"
              className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
                NOTICE_STYLES[activeBanner.type] || NOTICE_STYLES.info
              }`}
            >
              <div className="flex items-start gap-2.5">
                {activeBanner.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : activeBanner.type === "error" ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                ) : (
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                )}
                <span>{activeBanner.text}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActionNotice(null);
                  setRouteNoticeDismissed(true);
                }}
                className="rounded p-0.5 opacity-70 transition hover:opacity-100"
                aria-label="Tutup notifikasi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <PackageCheck className="h-5 w-5" />
              </div>
              <p className="mt-4 text-base font-bold text-slate-900">
                Belum ada pesanan yang dibuat
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Pesanan PLTS yang Anda checkout akan tercatat rapi di halaman
                ini.
              </p>
              <Link
                to="/"
                className="mt-5 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Jelajahi Katalog PLTS
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const statusClass =
                  ORDER_STATUS_STYLE[order.raw_status] ||
                  "bg-amber-50 text-amber-800 ring-amber-200/80";
                const paymentClass =
                  PAYMENT_STATUS_STYLE[order.raw_payment_status] ||
                  "bg-slate-100 text-slate-700 ring-slate-200";
                const paymentLabel = formatOrderPaymentLabel(order);

                const canPayOrSync =
                  order.raw_payment_status === "unpaid" &&
                  order.raw_status !== "cancelled" &&
                  (!order.payment_method ||
                    isOnlinePaymentMethod(order.payment_method));

                const isSyncing = syncingOrderId === order.order_id;

                return (
                  <article
                    key={order.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          #{order.id}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {order.created_at}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {order.payment_status && (
                          <span
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${paymentClass}`}
                          >
                            {order.payment_status}
                          </span>
                        )}
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${statusClass}`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-5 p-5">
                      <div className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs text-slate-600 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="flex items-start gap-2">
                          <User className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <div>
                            <p className="text-[11px] uppercase tracking-wider text-slate-400">
                              Pemesan
                            </p>
                            <p className="font-semibold text-slate-900">
                              {order.customer_name}
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1 text-slate-600">
                              <Phone className="h-3 w-3 text-slate-400" />
                              {order.phone}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <div>
                            <p className="text-[11px] uppercase tracking-wider text-slate-400">
                              Lokasi Pemasangan
                            </p>
                            <p className="font-medium text-slate-800">
                              {order.address}
                            </p>
                            {order.shipping_courier && (
                              <p className="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                                <Truck className="h-3 w-3 text-slate-500" />
                                <span>
                                  {formatShippingLabel(order.shipping_courier)}
                                </span>
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-start gap-2">
                          <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <div>
                            <p className="text-[11px] uppercase tracking-wider text-slate-400">
                              Pembayaran
                            </p>
                            <p className="font-semibold text-slate-900">
                              {paymentLabel}
                            </p>
                            <div className="mt-1.5">
                              <PaymentBrandLogos
                                method={order.payment_method}
                                channel={order.midtrans_payment_type}
                                compact
                              />
                            </div>
                            {order.notes && (
                              <p className="mt-0.5 inline-flex items-start gap-1 text-amber-700">
                                <FileText className="mt-0.5 h-3 w-3 shrink-0" />
                                <span>{order.notes}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <ul className="divide-y divide-slate-100">
                        {order.items.map((item, idx) => {
                          const isPackageItem =
                            Boolean(item.product_id) &&
                            item.item_type !== "component";
                          const matchedProduct = resolveProductForItem(item);
                          const componentSlug =
                            item.product_slug || matchedProduct?.slug;
                          const detailPath = isPackageItem
                            ? `/packages/${toProductSlug(matchedProduct)}`
                            : componentSlug
                              ? `/components/${componentSlug}`
                              : null;
                          const thumbClass = isPackageItem
                            ? "h-full w-full object-cover"
                            : "h-full w-full object-contain p-1.5";
                          const thumbBg = isPackageItem
                            ? "bg-slate-100"
                            : "bg-white";

                          return (
                            <li
                              key={idx}
                              className="flex flex-wrap items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                            >
                              <div className="flex items-center gap-3.5">
                                {isPackageItem ? (
                                  <Link
                                    to={detailPath}
                                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 ${thumbBg}`}
                                  >
                                    <ProductImage
                                      product={matchedProduct}
                                      className={thumbClass}
                                    />
                                  </Link>
                                ) : detailPath ? (
                                  <Link
                                    to={detailPath}
                                    className={`flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 ${thumbBg}`}
                                  >
                                    <ComponentIllustration
                                      component={matchedProduct}
                                      slug={componentSlug}
                                      name={item.name}
                                      className="h-11 w-11"
                                    />
                                  </Link>
                                ) : (
                                  <div
                                    className={`flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 ${thumbBg}`}
                                  >
                                    <ComponentIllustration
                                      name={item.name}
                                      className="h-11 w-11"
                                    />
                                  </div>
                                )}
                                <div>
                                  {detailPath ? (
                                    <Link
                                      to={detailPath}
                                      className="text-sm font-bold text-slate-900 transition hover:text-amber-700"
                                    >
                                      {item.name}
                                    </Link>
                                  ) : (
                                    <p className="text-sm font-bold text-slate-900">
                                      {item.name}
                                    </p>
                                  )}
                                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                    {item.qty} unit × {formatRupiah(item.price)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-4">
                                {isPackageItem &&
                                  detailPath &&
                                  order.raw_status === "completed" &&
                                  order.raw_payment_status === "paid" && (
                                    <Link
                                      to={detailPath}
                                      className="text-xs font-semibold text-amber-700 hover:underline"
                                    >
                                      Tulis Ulasan
                                    </Link>
                                  )}
                                <span className="text-sm font-bold text-slate-900 tabular-nums">
                                  {formatRupiah(item.price * item.qty)}
                                </span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-xs text-slate-500">
                            {order.shipping_courier
                              ? `Pengiriman (${formatShippingLabel(order.shipping_courier)})`
                              : "Biaya survei & pengiriman"}
                            :{" "}
                            <strong
                              className={
                                order.shipping_cost > 0
                                  ? "text-slate-900"
                                  : "text-emerald-700"
                              }
                            >
                              {order.shipping_cost > 0
                                ? formatRupiah(order.shipping_cost)
                                : "Gratis"}
                            </strong>
                          </span>

                          {canPayOrSync && (
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/orders/${order.order_id}/payment`}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                              >
                                Bayar Sekarang
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleSyncOrder(order)}
                                disabled={isSyncing}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <RefreshCw
                                  className={`h-3.5 w-3.5 ${
                                    isSyncing ? "animate-spin" : ""
                                  }`}
                                />
                                {isSyncing ? "Mengecek..." : "Cek Status"}
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-medium text-slate-500">
                            Total Pembayaran
                          </span>
                          <span className="text-lg font-bold tracking-tight text-slate-900 tabular-nums">
                            {formatRupiah(order.total_price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          {consultations.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <MessageSquare className="h-5 w-5" />
              </div>
              <p className="mt-4 text-base font-bold text-slate-900">
                Belum ada riwayat konsultasi
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Konsultasikan kebutuhan daya dan pilihan paket PLTS bersama tim
                teknis VelaSolaris.
              </p>
              <Link
                to="/consultation"
                className="mt-5 inline-block rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
              >
                Ajukan Konsultasi
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {consultations.map((c) => {
                const consultStatusClass =
                  CONSULTATION_STATUS_STYLE[c.raw_status] ||
                  "bg-amber-50 text-amber-800 ring-amber-200/80";

                return (
                  <article
                    key={c.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-bold text-slate-900">
                          {c.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {c.created_at}
                        </span>
                      </div>

                      {c.status && (
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${consultStatusClass}`}
                        >
                          {c.status}
                        </span>
                      )}
                    </div>

                    <div className="space-y-3 p-5 text-sm">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {c.product_name && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-900">
                            <Sun className="h-3.5 w-3.5 text-amber-600" />
                            {c.product_name}
                            {c.system_type ? ` • ${c.system_type}` : ""}
                          </span>
                        )}
                        {c.monthly_bill ? (
                          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 tabular-nums">
                            Tagihan listrik: {formatRupiah(c.monthly_bill)}/bln
                          </span>
                        ) : null}
                        {c.contact && (
                          <span className="text-slate-500">{c.contact}</span>
                        )}
                      </div>

                      <p className="leading-relaxed text-slate-700">
                        {c.message}
                      </p>

                      {(c.estimated_price || c.admin_notes) && (
                        <div className="space-y-1 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
                          {c.estimated_price ? (
                            <p className="font-bold text-emerald-800">
                              Estimasi penawaran:{" "}
                              {formatRupiah(c.estimated_price)}
                            </p>
                          ) : null}
                          {c.admin_notes && (
                            <p className="text-slate-700">
                              Catatan teknisi: {c.admin_notes}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
