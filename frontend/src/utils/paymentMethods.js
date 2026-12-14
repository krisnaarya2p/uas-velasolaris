export const PAYMENT_METHODS = [
  {
    value: "virtual_account",
    label: "Transfer Virtual Account",
    shortLabel: "Virtual Account",
    desc: "BCA, Mandiri, BNI, BRI, dan Permata dengan verifikasi otomatis.",
    badges: ["BCA", "Mandiri", "BNI", "BRI"],
  },
  {
    value: "qris",
    label: "QRIS & E-Wallet",
    shortLabel: "QRIS / E-Wallet",
    desc: "Scan QRIS, GoPay, atau ShopeePay yang langsung terkonfirmasi.",
    badges: ["QRIS", "GoPay", "ShopeePay"],
  },
  {
    value: "credit_card",
    label: "Kartu Kredit / Debit Online",
    shortLabel: "Kartu Kredit / Debit",
    desc: "Pembayaran Visa atau Mastercard dengan proteksi 3D Secure.",
    badges: ["Visa", "Mastercard"],
  },
  {
    value: "online_all",
    label: "Semua Metode Pembayaran",
    shortLabel: "Semua Metode Online",
    desc: "Pilih langsung dari seluruh kanal pembayaran saat membayar.",
    badges: ["VA", "QRIS", "Kartu"],
  },
];

export const ONLINE_PAYMENT_METHODS = [
  "virtual_account",
  "qris",
  "credit_card",
  "online_all",
  "midtrans",
];

export const PAYMENT_METHOD_LABELS = {
  virtual_account: "Transfer Virtual Account",
  qris: "QRIS & E-Wallet",
  credit_card: "Kartu Kredit / Debit",
  online_all: "Pembayaran Online",
  midtrans: "Pembayaran Online",
  transfer_manual: "Transfer Bank Manual",
};

export const PAYMENT_CHANNEL_LABELS = {
  qris: "QRIS",
  gopay: "GoPay",
  shopeepay: "ShopeePay",
  bank_transfer: "Virtual Account",
  echannel: "Mandiri Bill",
  bca_va: "BCA Virtual Account",
  bni_va: "BNI Virtual Account",
  bri_va: "BRI Virtual Account",
  permata_va: "Permata Virtual Account",
  credit_card: "Kartu Kredit / Debit",
};

export function isOnlinePaymentMethod(method) {
  return ONLINE_PAYMENT_METHODS.includes(method);
}

export function getPaymentMethodOption(method) {
  return (
    PAYMENT_METHODS.find((item) => item.value === method) ||
    PAYMENT_METHODS[0]
  );
}

export function formatOrderPaymentLabel(order) {
  if (!order) return "Pembayaran Online";

  const baseLabel =
    PAYMENT_METHOD_LABELS[order.payment_method] ||
    order.payment_method ||
    "Pembayaran Online";

  const rawType = order.midtrans_payment_type || order.payment_type;
  if (!rawType) {
    return baseLabel;
  }

  const normalizedType = String(rawType).toLowerCase();
  const channelLabel =
    PAYMENT_CHANNEL_LABELS[normalizedType] ||
    String(rawType).toUpperCase();

  if (
    (order.payment_method === "virtual_account" &&
      normalizedType === "bank_transfer") ||
    (order.payment_method === "qris" && normalizedType === "qris") ||
    (order.payment_method === "credit_card" &&
      normalizedType === "credit_card")
  ) {
    return baseLabel;
  }

  return `${baseLabel} (${channelLabel})`;
}
