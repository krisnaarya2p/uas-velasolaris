import solarPanelImg from "../assets/components/solar-panel.png";
import growattInverterImg from "../assets/components/growatt-inverter.png";
import batteryStorageImg from "../assets/components/battery-storage.png";

function resolveSvgKey(slug, name = "") {
  if (slug) return slug;
  const lower = String(name).toLowerCase();
  if (lower.includes("panel surya") || lower.includes("monocrystalline")) {
    return "modul-panel-surya";
  }
  if (lower.includes("inverter")) return "solar-inverter";
  if (lower.includes("charge controller") || lower.includes("mppt")) {
    return "solar-charge-controller";
  }
  if (lower.includes("baterai") || lower.includes("battery") || lower.includes("lifepo4")) {
    return "baterai-penyimpanan";
  }
  if (lower.includes("mcb dc")) return "mcb-dc";
  if (lower.includes("spd") || lower.includes("surge")) return "spd-dc-ac";
  if (lower.includes("fuse") || lower.includes("sekring")) return "dc-fuse-holder";
  if (lower.includes("isolator")) return "dc-isolator-switch";
  if (lower.includes("rccb") || lower.includes("rcbo")) return "rccb-rcbo-grounding";
  if (lower.includes("kabel")) return "kabel-surya-dc";
  if (lower.includes("mc4") || lower.includes("konektor")) return "konektor-mc4";
  if (lower.includes("combiner")) return "pv-combiner-box";
  if (lower.includes("rail")) return "mounting-rail-aluminium";
  if (lower.includes("clamp")) return "mid-end-clamp";
  if (lower.includes("roof hook") || lower.includes("l-foot")) {
    return "roof-hook-l-foot";
  }
  if (lower.includes("logger") || lower.includes("dongle")) {
    return "data-logger-dongle";
  }
  if (lower.includes("energy meter") || lower.includes("ct sensor")) {
    return "smart-energy-meter";
  }
  return "";
}

function ComponentSchematicSvg({ typeKey, className = "h-24 w-24" }) {
  switch (typeKey) {
    case "solar-charge-controller":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="24" y="18" width="72" height="84" rx="10" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <rect x="34" y="28" width="52" height="32" rx="4" fill="#38BDF8" fillOpacity="0.85" />
          <path d="M42 46h12l4-8 6 12 4-6h10" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="42" cy="73" r="4.5" fill="#22C55E" />
          <circle cx="60" cy="73" r="4.5" fill="#F59E0B" />
          <circle cx="78" cy="73" r="4.5" fill="#EF4444" />
          <rect x="36" y="86" width="12" height="10" rx="2" fill="#94A3B8" />
          <rect x="54" y="86" width="12" height="10" rx="2" fill="#94A3B8" />
          <rect x="72" y="86" width="12" height="10" rx="2" fill="#94A3B8" />
        </svg>
      );
    case "mcb-dc":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="28" y="16" width="64" height="88" rx="6" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
          <line x1="60" y1="16" x2="60" y2="104" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="37" y="45" width="46" height="22" rx="4" fill="#0F172A" />
          <rect x="41" y="49" width="38" height="12" rx="2" fill="#3B82F6" />
          <circle cx="44" cy="28" r="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          <circle cx="76" cy="28" r="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          <circle cx="44" cy="92" r="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
          <circle cx="76" cy="92" r="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
        </svg>
      );
    case "spd-dc-ac":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="22" y="18" width="76" height="84" rx="6" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
          <rect x="32" y="28" width="24" height="58" rx="4" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          <rect x="64" y="28" width="24" height="58" rx="4" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          <rect x="38" y="36" width="12" height="8" rx="2" fill="#22C55E" />
          <rect x="70" y="36" width="12" height="8" rx="2" fill="#22C55E" />
          <path d="M44 54l-4 8h6l-3 8M76 54l-4 8h6l-3 8" stroke="#FFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "dc-fuse-holder":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="36" y="16" width="48" height="88" rx="6" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
          <rect x="46" y="32" width="28" height="54" rx="4" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <rect x="52" y="42" width="16" height="34" rx="3" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <circle cx="60" cy="54" r="4" fill="#EF4444" />
          <rect x="54" y="42" width="12" height="5" fill="#F59E0B" />
          <rect x="54" y="71" width="12" height="5" fill="#F59E0B" />
        </svg>
      );
    case "dc-isolator-switch":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="22" y="18" width="76" height="84" rx="10" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
          <circle cx="60" cy="60" r="26" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          <circle cx="60" cy="60" r="18" fill="#EF4444" />
          <path d="M48 72L72 48" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    case "rccb-rcbo-grounding":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="28" y="16" width="64" height="88" rx="6" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
          <rect x="64" y="28" width="18" height="16" rx="3" fill="#3B82F6" />
          <text x="73" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">T</text>
          <rect x="36" y="54" width="48" height="18" rx="4" fill="#1E293B" />
          <line x1="60" y1="84" x2="60" y2="92" stroke="#16A34A" strokeWidth="2.5" />
          <line x1="50" y1="92" x2="70" y2="92" stroke="#16A34A" strokeWidth="2.5" />
          <line x1="54" y1="96" x2="66" y2="96" stroke="#16A34A" strokeWidth="2" />
        </svg>
      );
    case "kabel-surya-dc":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path d="M24 78C24 52 50 72 62 50C74 28 96 42 96 24" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" />
          <path d="M24 92C24 66 50 86 62 64C74 42 96 56 96 38" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
          <circle cx="96" cy="24" r="3" fill="#F59E0B" />
          <circle cx="96" cy="38" r="3" fill="#F59E0B" />
        </svg>
      );
    case "konektor-mc4":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="16" y="53" width="22" height="14" rx="3" fill="#334155" />
          <rect x="34" y="46" width="26" height="28" rx="4" fill="#0F172A" />
          <rect x="64" y="46" width="24" height="28" rx="4" fill="#1E293B" />
          <rect x="84" y="53" width="20" height="14" rx="3" fill="#334155" />
          <rect x="57" y="55" width="10" height="10" rx="1" fill="#F59E0B" />
        </svg>
      );
    case "pv-combiner-box":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="20" y="20" width="80" height="80" rx="8" fill="#E2E8F0" stroke="#334155" strokeWidth="3" />
          <rect x="30" y="32" width="16" height="44" rx="3" fill="#1E293B" />
          <rect x="52" y="32" width="16" height="44" rx="3" fill="#2563EB" />
          <rect x="74" y="32" width="16" height="44" rx="3" fill="#F97316" />
          <rect x="32" y="84" width="56" height="6" rx="3" fill="#64748B" />
        </svg>
      );
    case "mounting-rail-aluminium":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path d="M24 88L84 28L98 42L38 102Z" fill="#CBD5E1" stroke="#475569" strokeWidth="3" strokeLinejoin="round" />
          <line x1="34" y1="90" x2="88" y2="36" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="96" x2="94" y2="42" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      );
    case "mid-end-clamp":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path d="M24 44h28v10H36v32H24V44z" fill="#64748B" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M58 44h38v10H82v32H72V54H58V44z" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="74" y="34" width="6" height="10" rx="1" fill="#1E293B" />
        </svg>
      );
    case "roof-hook-l-foot":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <path d="M78 24H54v28h18c4 0 6 3 6 7v26H42v12h48V50c0-8-4-12-12-12H66V36h12V24z" fill="#94A3B8" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
          <rect x="34" y="88" width="24" height="6" rx="2" fill="#1E293B" />
        </svg>
      );
    case "data-logger-dongle":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="46" y="16" width="28" height="14" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
          <rect x="36" y="28" width="48" height="72" rx="10" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
          <path d="M46 58c8-8 20-8 28 0M51 66c5-5 13-5 18 0" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="60" cy="76" r="4" fill="#22C55E" />
        </svg>
      );
    case "smart-energy-meter":
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="26" y="18" width="68" height="84" rx="8" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
          <rect x="36" y="30" width="48" height="26" rx="4" fill="#0F172A" />
          <text x="60" y="47" textAnchor="middle" fill="#38BDF8" fontSize="13" fontFamily="monospace" fontWeight="bold">0042.8</text>
          <circle cx="48" cy="74" r="5" fill="#F59E0B" />
          <circle cx="72" cy="74" r="5" fill="#22C55E" />
          <rect x="42" y="88" width="36" height="6" rx="2" fill="#CBD5E1" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <rect x="22" y="22" width="76" height="76" rx="14" fill="#F1F5F9" stroke="#475569" strokeWidth="3" />
          <rect x="34" y="34" width="52" height="32" rx="6" fill="#0F172A" />
          <path d="M56 41l-6 10h8l-4 9" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="44" cy="80" r="4" fill="#22C55E" />
          <rect x="56" y="77" width="28" height="6" rx="3" fill="#CBD5E1" />
        </svg>
      );
  }
}

export default function ComponentIllustration({
  component,
  slug,
  name,
  className = "h-28 w-28",
}) {
  if (component?.img_url) {
    return (
      <img
        src={component.img_url}
        alt={name || component?.name || "Komponen PLTS"}
        className={`rounded-lg object-contain ${className}`}
      />
    );
  }

  const typeKey = resolveSvgKey(slug || component?.slug, name || component?.name);

  if (typeKey === "modul-panel-surya" || component?.image === solarPanelImg) {
    return (
      <img
        src={solarPanelImg}
        alt={name || component?.name || "Modul Panel Surya"}
        className={`object-contain ${className}`}
      />
    );
  }
  if (typeKey === "solar-inverter" || component?.image === growattInverterImg) {
    return (
      <img
        src={growattInverterImg}
        alt={name || component?.name || "Solar Inverter"}
        className={`object-contain ${className}`}
      />
    );
  }
  if (typeKey === "baterai-penyimpanan" || component?.image === batteryStorageImg) {
    return (
      <img
        src={batteryStorageImg}
        alt={name || component?.name || "Baterai Penyimpanan"}
        className={`object-contain ${className}`}
      />
    );
  }

  return <ComponentSchematicSvg typeKey={typeKey} className={className} />;
}
