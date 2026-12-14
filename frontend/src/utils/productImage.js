import { resolveApiUrl } from "./api";
import plts2600 from "../assets/products/plts-2600.jpg";
import plts3900 from "../assets/products/plts-3900.jpg";
import plts5200 from "../assets/products/plts-5200.jpg";
import plts6500 from "../assets/products/plts-6500.jpg";
import plts7800 from "../assets/products/plts-7800.jpg";
import solarPanelImg from "../assets/components/solar-panel.png";
import growattInverterImg from "../assets/components/growatt-inverter.png";
import batteryStorageImg from "../assets/components/battery-storage.png";

const FALLBACK_BY_CAPACITY = {
  2600: plts2600,
  3900: plts3900,
  5200: plts5200,
  6500: plts6500,
  7800: plts7800,
};

export function normalizeStorageUrl(urlOrPath) {
  if (!urlOrPath) return null;
  const str = String(urlOrPath).trim();
  if (!str) return null;

  const storageMatch = str.match(/\/storage\/.+$/);
  if (storageMatch) {
    if (
      str.startsWith("https://") ||
      (str.startsWith("http://") &&
        !str.startsWith("http://127.0.0.1") &&
        !str.startsWith("http://localhost"))
    ) {
      return str;
    }
    return resolveApiUrl(storageMatch[0]);
  }

  if (str.startsWith("http://") || str.startsWith("https://")) {
    return str;
  }

  if (str.startsWith("/")) {
    return str.startsWith("/storage/") ? resolveApiUrl(str) : str;
  }

  return resolveApiUrl(`/storage/${str.replace(/^\/+/, "")}`);
}

export function getProductFallbackImage(pkg) {
  const lowerName = String(pkg?.name || "").toLowerCase();
  if (lowerName.includes("monocrystalline") || lowerName.includes("solar panel")) {
    return solarPanelImg;
  }
  if (lowerName.includes("growatt") || lowerName.includes("inverter")) {
    return growattInverterImg;
  }
  if (lowerName.includes("battery") || lowerName.includes("baterai")) {
    return batteryStorageImg;
  }

  const cap = Number(pkg?.capacity_wp || 0);
  if (FALLBACK_BY_CAPACITY[cap]) {
    return FALLBACK_BY_CAPACITY[cap];
  }
  const nameCap = pkg?.name?.replace(/\./g, "").match(/(\d+)\s*wp/i);
  if (nameCap && FALLBACK_BY_CAPACITY[Number(nameCap[1])]) {
    return FALLBACK_BY_CAPACITY[Number(nameCap[1])];
  }
  return null;
}

export function getProductImage(pkg) {
  const url =
    normalizeStorageUrl(pkg?.img_url) ||
    normalizeStorageUrl(pkg?.img) ||
    getProductFallbackImage(pkg);

  if (url && url.includes("/storage/") && pkg?.updated_at) {
    const ts = new Date(pkg.updated_at).getTime();
    if (!Number.isNaN(ts)) {
      return `${url}?v=${ts}`;
    }
  }

  return url;
}
