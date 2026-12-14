import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  Package,
  Phone,
  Search,
  ShoppingBag,
  Truck,
  User,
  Wallet,
  X,
} from "lucide-react";
import { useCartOrder, useCatalog } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import {
  PAYMENT_STATUS_LABELS,
  getOrderStatusLabelsMap,
} from "../../utils/api";
import { formatOrderPaymentLabel } from "../../utils/paymentMethods";
import { formatShippingLabel } from "../../utils/shippingCouriers";
import { PaymentBrandLogos } from "../../components/PaymentMethodLogos";
import ProductImage from "../../components/ProductImage";
import ComponentIllustration from "../../components/ComponentIllustration";

const PAYMENT_STATUS_KEYS = Object.keys(PAYMENT_STATUS_LABELS);

const STATUS_BADGE_STYLE = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  processing: "bg-sky-50 text-sky-800 ring-sky-200",
  shipped: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  completed: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
};

const CARD_ACCENT_STYLE = {
  pending: "border-l-amber-500",
  processing: "border-l-sky-500",
  shipped: "border-l-indigo-500",
  completed: "border-l-emerald-500",
  cancelled: "border-l-rose-400",
};

const PAYMENT_BADGE_STYLE = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  unpaid: "bg-slate-100 text-slate-700 ring-slate-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
};

const STATUS_FILTER_PILLS = [
  { key: "Semua", label: "Semua" },
  { key: "pending", label: "Menunggu" },
  { key: "processing", label: "Dikemas / Survei" },
  { key: "shipped", label: "Dikirim / Instalasi" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Dibatalkan" },
];

function getNextStepMeta(rawStatus, orderScope) {
  if (orderScope === "component") {
    if (rawStatus === "pending") {
      return { nextStatus: "processing", label: "Kemas Komponen" };
    }
    if (rawStatus === "processing") {
      return { nextStatus: "shipped", label: "Kirim Pesanan" };
    }
    if (rawStatus === "shipped") {
      return { nextStatus: "completed", label: "Selesaikan" };
    }
    return null;
  }

  if (rawStatus === "pending") {
    return { nextStatus: "processing", label: "Jadwalkan Survei" };
  }
  if (rawStatus === "processing") {
    return { nextStatus: "shipped", label: "Proses Instalasi" };
  }
  if (rawStatus === "shipped") {
    return { nextStatus: "completed", label: "Selesaikan" };
  }
  return null;
}

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, updateOrderPaymentStatus } =
    useCartOrder();
  const { products } = useCatalog();

  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterScope, setFilterScope] = useState("Semua"); // "Semua" | "component" | "package"
  const [filterPayment, setFilterPayment] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [error, setError] = useState("");

  const metrics = useMemo(() => {
    const packageCount = orders.filter(
      (o) => o.order_scope === "package"
    ).length;
    const componentCount = orders.filter(
      (o) => o.order_scope === "component"
    ).length;
    const pendingCount = orders.filter(
      (o) => (o.raw_status || "pending") === "pending"
    ).length;
    const activeCount = orders.filter((o) =>
      ["processing", "shipped"].includes(o.raw_status)
    ).length;
    const paidOrders = orders.filter((o) => o.raw_payment_status === "paid");
    const paidRevenue = paidOrders.reduce(
      (sum, o) => sum + Number(o.total_price || 0),
      0
    );

    return {
      packageCount,
      componentCount,
      pendingCount,
      activeCount,
      paidCount: paidOrders.length,
      paidRevenue,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const rawStatus = order.raw_status || "pending";
      const rawPayment = order.raw_payment_status || "unpaid";

      if (filterStatus !== "Semua" && rawStatus !== filterStatus) return false;
      if (filterScope !== "Semua" && order.order_scope !== filterScope)
        return false;
      if (filterPayment !== "Semua" && rawPayment !== filterPayment)
        return false;

      if (query === "") return true;

      return (
        String(order.id || "")
          .toLowerCase()
          .includes(query) ||
        String(order.customer_name || "")
          .toLowerCase()
          .includes(query) ||
        String(order.address || "")
          .toLowerCase()
          .includes(query) ||
        (order.items || []).some((item) =>
          String(item.name || "")
            .toLowerCase()
            .includes(query)
        )
      );
    });
  }, [orders, filterStatus, filterScope, filterPayment, searchQuery]);

  const resolveProductForItem = (item) => {
    const byId = products.find((p) => Number(p.id) === Number(item.product_id));
    if (byId) return byId;
    if (item.product_slug) {
      const bySlug = products.find((p) => p.slug === item.product_slug);
      if (bySlug) return bySlug;
    }
    return {
      id: item.product_id,
      slug: item.product_slug,
      name: item.name,
      capacity_wp: item.capacity_wp,
    };
  };

  const handleStatusChange = async (order, nextStatus) => {
    setError("");
    setUpdatingOrderId(order.order_id ?? order.id);
    try {
      await updateOrderStatus(order.order_id ?? order.id, nextStatus);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handlePaymentChange = async (order, nextPayment) => {
    setError("");
    setUpdatingOrderId(order.order_id ?? order.id);
    try {
      await updateOrderPaymentStatus(order.order_id ?? order.id, nextPayment);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const resetFilters = () => {
    setFilterStatus("Semua");
    setFilterScope("Semua");
    setFilterPayment("Semua");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Kelola Pesanan
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Pantau pesanan komponen (pengiriman mandiri) dan paket PLTS
          (survei &amp; instalasi tim teknis).
        </p>
      </div>

      {/* Ringkasan KPI Interaktif */}
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={resetFilters}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-300 hover:shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Pesanan
            </span>
            <span className="rounded-lg bg-slate-100 p-2 text-slate-700">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {orders.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {metrics.componentCount} komponen • {metrics.packageCount} paket PLTS
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterStatus("pending");
            setFilterPayment("Semua");
          }}
          className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 text-left transition hover:border-amber-300 hover:shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-amber-800">
              Perlu Diproses
            </span>
            <span className="relative rounded-lg bg-amber-100 p-2 text-amber-700">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-950 tabular-nums">
            {metrics.pendingCount}
          </p>
          <p className="mt-0.5 text-xs text-amber-700">
            Menunggu dikemas / konfirmasi teknis
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterStatus("Semua");
            setFilterPayment("paid");
          }}
          className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 text-left transition hover:border-emerald-300 hover:shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Sudah Dibayar
            </span>
            <span className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-950 tabular-nums">
            {metrics.paidCount}
          </p>
          <p className="mt-0.5 text-xs font-medium text-emerald-700 tabular-nums">
            {formatRupiah(metrics.paidRevenue)} terbayar
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterStatus("shipped");
            setFilterPayment("Semua");
          }}
          className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 text-left transition hover:border-indigo-300 hover:shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-indigo-800">
              Sedang Berjalan
            </span>
            <span className="rounded-lg bg-indigo-100 p-2 text-indigo-700">
              <Truck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-indigo-950 tabular-nums">
            {metrics.activeCount}
          </p>
          <p className="mt-0.5 text-xs text-indigo-700">
            Dikemas, kirim, survei &amp; instalasi
          </p>
        </button>
      </div>

      {/* Toolbar Pencarian & Filter */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor order, nama pelanggan, alamat, atau nama item..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-9 text-xs sm:text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
              {[
                { key: "Semua", label: "Semua Tipe" },
                { key: "component", label: "Komponen" },
                { key: "package", label: "Paket PLTS" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilterScope(opt.key)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    filterScope === opt.key
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              value={filterPayment}
              onChange={(e) => setFilterPayment(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-amber-500 focus:outline-none"
            >
              <option value="Semua">Semua Pembayaran</option>
              {PAYMENT_STATUS_KEYS.map((key) => (
                <option key={key} value={key}>
                  {PAYMENT_STATUS_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Pill Filter Status */}
        <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
          {STATUS_FILTER_PILLS.map((pill) => {
            const count =
              pill.key === "Semua"
                ? orders.length
                : orders.filter(
                    (o) => (o.raw_status || "pending") === pill.key
                  ).length;
            const active = filterStatus === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setFilterStatus(pill.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-amber-500 text-slate-950 shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                    active
                      ? "bg-slate-950 text-amber-400"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            Tidak ada pesanan yang cocok
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Coba ubah filter status, tipe produk, atau kata kunci pencarian.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const rawStatus = order.raw_status || "pending";
            const rawPayment = order.raw_payment_status || "unpaid";
            const isComponentOrder = order.order_scope === "component";
            const statusLabelsMap = getOrderStatusLabelsMap(order.order_scope);
            const nextStep = getNextStepMeta(rawStatus, order.order_scope);
            const isBusy = updatingOrderId === (order.order_id ?? order.id);

            return (
              <article
                key={order.id}
                className={`overflow-hidden rounded-2xl border border-slate-200 border-l-4 bg-white shadow-xs transition hover:shadow-md ${
                  CARD_ACCENT_STYLE[rawStatus] || "border-l-slate-400"
                }`}
              >
                {/* Header Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      #{order.id}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {order.created_at}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                        isComponentOrder
                          ? "bg-sky-50 text-sky-800 ring-sky-200"
                          : "bg-amber-50 text-amber-800 ring-amber-200"
                      }`}
                    >
                      {isComponentOrder ? (
                        <Boxes className="h-3 w-3" />
                      ) : (
                        <Package className="h-3 w-3" />
                      )}
                      <span>
                        {isComponentOrder
                          ? "Produk Komponen • Pasang Mandiri"
                          : "Paket PLTS • Tim Teknis"}
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${
                        PAYMENT_BADGE_STYLE[rawPayment] ||
                        "bg-slate-100 text-slate-700 ring-slate-200"
                      }`}
                    >
                      {rawPayment === "paid" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : rawPayment === "failed" ? (
                        <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      {order.payment_status}
                    </span>

                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${
                        STATUS_BADGE_STYLE[rawStatus] ||
                        "bg-slate-100 text-slate-700 ring-slate-200"
                      }`}
                    >
                      {order.status}
                    </span>

                    {nextStep && rawStatus !== "cancelled" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleStatusChange(order, nextStep.nextStatus)
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 transition hover:bg-amber-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span>{nextStep.label}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Body Grid */}
                <div className="grid gap-5 p-5 lg:grid-cols-12">
                  {/* Info Pelanggan & Pengiriman */}
                  <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-xs lg:col-span-5">
                    <div className="flex items-start gap-2.5">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Pelanggan
                        </p>
                        <p className="font-bold text-slate-900">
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
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          {isComponentOrder
                            ? "Alamat Pengiriman"
                            : "Lokasi Pemasangan"}
                        </p>
                        <p className="font-medium leading-relaxed text-slate-800">
                          {order.address}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Jasa Pengiriman
                        </p>
                        <p className="font-semibold text-slate-900">
                          {formatShippingLabel(order.shipping_courier)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Ongkir:{" "}
                          <span
                            className={`font-semibold ${
                              order.shipping_cost > 0
                                ? "text-slate-800"
                                : "text-emerald-700"
                            }`}
                          >
                            {order.shipping_cost > 0
                              ? formatRupiah(order.shipping_cost)
                              : "Gratis"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 border-t border-slate-200/70 pt-3">
                      <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Metode Pembayaran
                        </p>
                        <p className="font-semibold text-slate-900">
                          {formatOrderPaymentLabel(order)}
                        </p>
                        <div className="mt-1.5">
                          <PaymentBrandLogos
                            method={order.payment_method}
                            channel={order.midtrans_payment_type}
                            compact
                          />
                        </div>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-amber-900">
                        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>{order.notes}</span>
                      </div>
                    )}
                  </div>

                  {/* Daftar Item & Kontrol Status */}
                  <div className="flex flex-col justify-between gap-4 lg:col-span-7">
                    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
                      {order.items.map((item, idx) => {
                        const matchedProduct = resolveProductForItem(item);
                        const isPkg = item.item_type === "package";

                        return (
                          <li
                            key={idx}
                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                          >
                            <div className="flex items-center gap-3">
                              {isPkg ? (
                                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                                  <ProductImage
                                    product={matchedProduct}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1">
                                  <ComponentIllustration
                                    component={matchedProduct}
                                    slug={item.product_slug}
                                    name={item.name}
                                    className="h-9 w-9"
                                  />
                                </div>
                              )}
                              <div>
                                <p className="text-sm font-bold text-slate-900">
                                  {item.name}
                                </p>
                                <p className="text-xs text-slate-500 tabular-nums">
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

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            {isComponentOrder
                              ? "Status Pengiriman"
                              : "Status Teknis"}
                          </label>
                          <select
                            disabled={isBusy}
                            value={rawStatus}
                            onChange={(e) =>
                              handleStatusChange(order, e.target.value)
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-amber-500 focus:outline-none disabled:opacity-60"
                          >
                            {Object.entries(statusLabelsMap).map(
                              ([key, label]) => (
                                <option key={key} value={key}>
                                  {label}
                                </option>
                              )
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Status Pembayaran
                          </label>
                          <select
                            disabled={isBusy}
                            value={rawPayment}
                            onChange={(e) =>
                              handlePaymentChange(order, e.target.value)
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-amber-500 focus:outline-none disabled:opacity-60"
                          >
                            {PAYMENT_STATUS_KEYS.map((key) => (
                              <option key={key} value={key}>
                                {PAYMENT_STATUS_LABELS[key]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-[11px] font-medium text-slate-500">
                          Total Pembayaran
                        </p>
                        <p className="text-lg font-extrabold tracking-tight text-slate-900 tabular-nums">
                          {formatRupiah(order.total_price)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
