import { Banknote, CreditCard, QrCode, Wallet } from "lucide-react";

function BrandPill({ children, title }) {
  return (
    <span
      title={title}
      className="inline-flex h-7 items-center justify-center rounded-md border border-slate-200/90 bg-white px-2 shadow-[0_1px_1px_rgba(15,23,42,0.03)]"
    >
      {children}
    </span>
  );
}

function LogoBca() {
  return (
    <BrandPill title="BCA Virtual Account">
      <svg viewBox="0 0 64 20" className="h-3.5 w-auto" aria-label="BCA">
        <path
          d="M9.5 4.2c1.2-.9 2.7-1.2 4.1-.6 1.5.6 2.3 2 2.3 3.7 0 1.4-.6 2.8-1.7 3.8 1.5.7 2.2 2.2 1.8 3.9-.5 1.8-2.2 3-4.3 3-1.4 0-2.6-.5-3.4-1.4-.6.9-1.7 1.4-2.9 1.4C3.3 18 1.8 16.4 1.8 14.3c0-1.5.8-2.8 2.1-3.4-.8-.9-1.1-2.2-.7-3.4.5-1.6 2-2.7 3.7-2.7 1.1 0 2 .3 2.6.9v-1.5zm-.9 3.6c-.4-.7-1.1-1.1-1.9-1.1-1.2 0-2.2.9-2.2 2.1s1 2.1 2.2 2.1c.8 0 1.5-.4 1.9-1.1V7.8zm1.9 2.3c.6 0 1.2-.5 1.2-1.2 0-.6-.5-1.1-1.2-1.1s-1.1.5-1.1 1.1.5 1.2 1.1 1.2z"
          fill="#00529C"
        />
        <text
          x="20"
          y="14.5"
          fill="#00529C"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="12.5"
          fontWeight="800"
          letterSpacing="-0.4"
        >
          BCA
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoMandiri() {
  return (
    <BrandPill title="Mandiri Bill / Virtual Account">
      <svg viewBox="0 0 76 20" className="h-3.5 w-auto" aria-label="Mandiri">
        <path
          d="M4 13.8c5.5-2.6 11.4-3.7 17.5-3.2 2.6.2 4.9.8 7 1.6-2.8-2-6.5-3.3-10.7-3.5C12.3 8.4 7.3 10.2 4 13.8z"
          fill="#FDB813"
        />
        <text
          x="6"
          y="14.5"
          fill="#003D79"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="11.5"
          fontWeight="800"
          letterSpacing="-0.3"
        >
          mandiri
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoBni() {
  return (
    <BrandPill title="BNI Virtual Account">
      <svg viewBox="0 0 58 20" className="h-3.5 w-auto" aria-label="BNI">
        <rect x="2" y="4" width="6" height="12" rx="1.5" fill="#F15A22" />
        <text
          x="12"
          y="14.5"
          fill="#005E6A"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="12.5"
          fontWeight="800"
          letterSpacing="0.2"
        >
          BNI
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoBri() {
  return (
    <BrandPill title="BRI Virtual Account">
      <svg viewBox="0 0 56 20" className="h-3.5 w-auto" aria-label="BRI">
        <rect x="2" y="3.5" width="12" height="13" rx="2.5" fill="#00529C" />
        <path
          d="M5.2 6.8h3.4c1.2 0 2 .6 2 1.6 0 .7-.4 1.2-1.1 1.4.8.2 1.3.7 1.3 1.5 0 1.1-.9 1.8-2.2 1.8H5.2V6.8zm1.7 2.5h1.4c.5 0 .8-.2.8-.6s-.3-.6-.8-.6H6.9v1.2zm0 2.6h1.5c.6 0 .9-.2.9-.7s-.3-.7-.9-.7H6.9v1.4z"
          fill="#FFFFFF"
        />
        <text
          x="18"
          y="14.5"
          fill="#00529C"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="12.5"
          fontWeight="800"
        >
          BRI
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoPermata() {
  return (
    <BrandPill title="Permata Virtual Account">
      <svg viewBox="0 0 74 20" className="h-3.5 w-auto" aria-label="Permata">
        <polygon points="8,3 14,10 8,17 2,10" fill="#00857C" />
        <polygon points="8,5.8 11.4,10 8,14.2 4.6,10" fill="#A5CD39" />
        <text
          x="18"
          y="14"
          fill="#1E293B"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="10.5"
          fontWeight="700"
        >
          Permata
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoQris() {
  return (
    <BrandPill title="QRIS">
      <svg viewBox="0 0 64 20" className="h-3.5 w-auto" aria-label="QRIS">
        <rect
          x="2"
          y="3.5"
          width="5"
          height="5"
          rx="1"
          fill="none"
          stroke="#111827"
          strokeWidth="1.5"
        />
        <rect x="4" y="5.5" width="1.5" height="1.5" fill="#111827" />
        <rect
          x="9"
          y="3.5"
          width="5"
          height="5"
          rx="1"
          fill="none"
          stroke="#111827"
          strokeWidth="1.5"
        />
        <rect x="11" y="5.5" width="1.5" height="1.5" fill="#E11D48" />
        <rect
          x="2"
          y="10.5"
          width="5"
          height="5"
          rx="1"
          fill="none"
          stroke="#111827"
          strokeWidth="1.5"
        />
        <rect x="9" y="11" width="2.2" height="2.2" fill="#111827" />
        <rect x="12" y="13" width="2" height="2.5" fill="#E11D48" />
        <text
          x="19"
          y="14.2"
          fill="#111827"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="11.5"
          fontWeight="900"
          letterSpacing="0.5"
        >
          QRIS
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoGoPay() {
  return (
    <BrandPill title="GoPay">
      <svg viewBox="0 0 68 20" className="h-3.5 w-auto" aria-label="GoPay">
        <circle cx="8" cy="10" r="6" fill="#00AED6" />
        <circle cx="8" cy="10" r="2.6" fill="#FFFFFF" />
        <text
          x="18"
          y="14"
          fill="#0F172A"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="11.5"
          fontWeight="800"
        >
          gopay
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoShopeePay() {
  return (
    <BrandPill title="ShopeePay">
      <svg viewBox="0 0 84 20" className="h-3.5 w-auto" aria-label="ShopeePay">
        <rect x="2" y="4" width="12" height="12" rx="3" fill="#EE4D2D" />
        <path
          d="M5.5 7.2c0-1.1 1-1.9 2.5-1.9s2.5.8 2.5 1.9"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.3"
        />
        <text
          x="6.2"
          y="13.5"
          fill="#FFFFFF"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="7"
          fontWeight="800"
        >
          S
        </text>
        <text
          x="18"
          y="14"
          fill="#EE4D2D"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="10.5"
          fontWeight="800"
        >
          ShopeePay
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoVisa() {
  return (
    <BrandPill title="Visa">
      <svg viewBox="0 0 48 20" className="h-3.5 w-auto" aria-label="Visa">
        <path d="M2 4.5h6l-1.5 3z" fill="#F7B600" />
        <text
          x="7"
          y="14.5"
          fill="#1A1F71"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="13"
          fontWeight="900"
          fontStyle="italic"
          letterSpacing="-0.5"
        >
          VISA
        </text>
      </svg>
    </BrandPill>
  );
}

function LogoMastercard() {
  return (
    <BrandPill title="Mastercard">
      <svg viewBox="0 0 38 20" className="h-3.5 w-auto" aria-label="Mastercard">
        <circle cx="13" cy="10" r="6.5" fill="#EB001B" />
        <circle cx="23" cy="10" r="6.5" fill="#F79E1B" fillOpacity="0.92" />
      </svg>
    </BrandPill>
  );
}

function LogoJcb() {
  return (
    <BrandPill title="JCB">
      <svg viewBox="0 0 36 20" className="h-3.5 w-auto" aria-label="JCB">
        <rect x="2" y="3" width="9.5" height="14" rx="2.5" fill="#0E4C96" />
        <rect x="13" y="3" width="9.5" height="14" rx="2.5" fill="#C4161C" />
        <rect x="24" y="3" width="9.5" height="14" rx="2.5" fill="#007940" />
        <text
          x="3.5"
          y="13"
          fill="#FFFFFF"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize="8"
          fontWeight="800"
        >
          JCB
        </text>
      </svg>
    </BrandPill>
  );
}

const CHANNEL_COMPONENT_MAP = {
  bca_va: LogoBca,
  echannel: LogoMandiri,
  bni_va: LogoBni,
  bri_va: LogoBri,
  permata_va: LogoPermata,
  permata: LogoPermata,
  qris: LogoQris,
  gopay: LogoGoPay,
  shopeepay: LogoShopeePay,
  credit_card: LogoVisa,
};

export function PaymentMethodIcon({ method, active = false }) {
  const toneClass = active
    ? "bg-amber-500 text-slate-950 shadow-xs"
    : "bg-slate-100 text-slate-600";

  if (method === "virtual_account") {
    return (
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${toneClass}`}
      >
        <Banknote className="h-4.5 w-4.5" />
      </span>
    );
  }

  if (method === "qris") {
    return (
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${toneClass}`}
      >
        <QrCode className="h-4.5 w-4.5" />
      </span>
    );
  }

  if (method === "credit_card") {
    return (
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${toneClass}`}
      >
        <CreditCard className="h-4.5 w-4.5" />
      </span>
    );
  }

  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${toneClass}`}
    >
      <Wallet className="h-4.5 w-4.5" />
    </span>
  );
}

export function PaymentBrandLogos({ method, channel = null, compact = false }) {
  const normalizedChannel = channel ? String(channel).toLowerCase() : null;
  if (normalizedChannel && CHANNEL_COMPONENT_MAP[normalizedChannel]) {
    const SpecificLogo = CHANNEL_COMPONENT_MAP[normalizedChannel];
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <SpecificLogo />
      </div>
    );
  }

  if (normalizedChannel === "bank_transfer" || method === "virtual_account") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <LogoBca />
        <LogoMandiri />
        <LogoBni />
        <LogoBri />
        {!compact && <LogoPermata />}
      </div>
    );
  }

  if (method === "qris") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <LogoQris />
        <LogoGoPay />
        <LogoShopeePay />
      </div>
    );
  }

  if (method === "credit_card") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <LogoVisa />
        <LogoMastercard />
        {!compact && <LogoJcb />}
      </div>
    );
  }

  if (method === "transfer_manual") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <LogoBca />
        <LogoMandiri />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <LogoQris />
      <LogoBca />
      <LogoMandiri />
      <LogoVisa />
      {!compact && <LogoMastercard />}
    </div>
  );
}
