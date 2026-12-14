import {
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingBag,
  Star,
} from "lucide-react";

export const ADMIN_NAV_ITEMS = [
  {
    to: "/admin",
    label: "Dashboard",
    desc: "Ringkasan omzet & aktivitas",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/admin/products",
    label: "Paket PLTS",
    desc: "Kelola stok, harga & produk",
    icon: Package,
  },
  {
    to: "/admin/orders",
    label: "Pesanan",
    desc: "Verifikasi pembayaran & kirim",
    icon: ShoppingBag,
    badgeKey: "pendingOrders",
  },
  {
    to: "/admin/consultations",
    label: "Konsultasi & Feedback",
    desc: "Tanggapi pengajuan pelanggan",
    icon: MessageSquare,
    badgeKey: "pendingConsultations",
  },
  {
    to: "/admin/reviews",
    label: "Ulasan",
    desc: "Moderasi rating & komentar",
    icon: Star,
  },
];
