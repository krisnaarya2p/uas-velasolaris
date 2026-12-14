import { formatRupiah } from "./formatters";

export const ADMIN_WHATSAPP_NUMBER = "6282310001567";

export function buildWhatsAppUrl(message) {
  return `https://api.whatsapp.com/send?phone=${ADMIN_WHATSAPP_NUMBER}&text=${encodeURIComponent(
    message
  )}`;
}

export function buildConsultationWhatsAppMessage({
  customerName,
  email,
  phone,
  monthlyBill,
  packageItem,
  message,
}) {
  const pkgLines = packageItem
    ? [
        `- Paket: ${packageItem.name}${
          packageItem.capacity_wp
            ? ` (${Number(packageItem.capacity_wp).toLocaleString("id-ID")} Wp${
                packageItem.system_type ? ` • ${packageItem.system_type}` : ""
              })`
            : ""
        }`,
        Number(packageItem.price || 0) > 0
          ? `- Estimasi Harga: ${formatRupiah(packageItem.price)}`
          : null,
      ].filter(Boolean)
    : ["- Topik: Konsultasi Penentuan Kapasitas PLTS"];

  const lines = [
    "Halo Admin VelaSolaris, saya ingin berkonsultasi mengenai sistem PLTS.",
    "",
    "*Data Pemohon:*",
    `- Nama: ${customerName || "-"}`,
    `- Email: ${email || "-"}`,
    `- No. WhatsApp: ${phone || "-"}`,
    "",
    "*Pilihan Sistem:*",
    ...pkgLines,
    monthlyBill && Number(monthlyBill) > 0
      ? `- Perkiraan Tagihan Listrik/Bln: ${formatRupiah(Number(monthlyBill))}`
      : null,
    "",
    "*Detail Kebutuhan & Lokasi:*",
    message || "-",
  ].filter((line) => line !== null);

  return lines.join("\n");
}
