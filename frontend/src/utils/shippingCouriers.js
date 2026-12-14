export const SHIPPING_COURIERS = [
  {
    value: "jne_reg",
    name: "JNE Reguler",
    eta: "Estimasi 2–4 hari kerja",
    desc: "Pengiriman reguler ke seluruh Indonesia dengan pelacakan resi.",
    cost: 25000,
    badge: "JNE",
  },
  {
    value: "jnt_exp",
    name: "J&T Express",
    eta: "Estimasi 2–3 hari kerja",
    desc: "Layanan cepat dengan jangkauan luas & penjemputan rutin.",
    cost: 28000,
    badge: "J&T",
  },
  {
    value: "sicepat_kargo",
    name: "SiCepat Kargo (Gokil)",
    eta: "Estimasi 3–5 hari kerja",
    desc: "Hemat untuk paket komponen atau perangkat berbobot sedang–besar.",
    cost: 22000,
    badge: "SiCepat",
  },
  {
    value: "velasolaris_cargo",
    name: "Kurir Armada VelaSolaris",
    eta: "Estimasi 2–3 hari kerja",
    desc: "Pengantaran langsung perangkat PLTS beserta pemeriksaan tim.",
    cost: 45000,
    packageCost: 0,
    badge: "Vela",
  },
  {
    value: "pickup_store",
    name: "Ambil di Gudang / Toko VelaSolaris",
    eta: "Siap diambil hari ini (Singaraja, Bali)",
    desc: "Ambil langsung di lokasi tanpa biaya pengiriman.",
    cost: 0,
    badge: "Pickup",
  },
];

export const SHIPPING_COURIER_LABELS = {
  jne_reg: "JNE Reguler",
  jnt_exp: "J&T Express",
  sicepat_kargo: "SiCepat Kargo (Gokil)",
  velasolaris_cargo: "Kurir Armada VelaSolaris",
  pickup_store: "Ambil di Gudang VelaSolaris",
};

export function getShippingCourierOption(code) {
  return (
    SHIPPING_COURIERS.find((item) => item.value === code) ||
    SHIPPING_COURIERS[0]
  );
}

export function getCourierCost(courierCode, { hasPackage = false } = {}) {
  const option = getShippingCourierOption(courierCode);
  if (hasPackage && typeof option.packageCost === "number") {
    return option.packageCost;
  }
  return Number(option.cost || 0);
}

export function formatShippingLabel(courierCode) {
  if (!courierCode) return "Pengiriman Standar";
  return SHIPPING_COURIER_LABELS[courierCode] || courierCode;
}
