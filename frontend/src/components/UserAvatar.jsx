import { useState } from "react";

const SIZE_CLASSES = {
  sm: "h-7 w-7 text-[11px]",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-20 w-20 text-xl",
};

export default function UserAvatar({
  user,
  size = "md",
  className = "",
  ringClass = "ring-1 ring-slate-200",
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const avatarSrc = user?.avatar && failedSrc !== user.avatar ? user.avatar : null;

  const initials = (user?.name || user?.email || "V")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (avatarSrc) {
    return (
      <img
        src={avatarSrc}
        alt={user?.name || "Foto profil"}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(avatarSrc)}
        className={`shrink-0 rounded-full object-cover ${sizeClass} ${ringClass} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-slate-900 font-bold text-white shadow-xs ${sizeClass} ${ringClass} ${className}`}
    >
      {initials || "V"}
    </span>
  );
}
