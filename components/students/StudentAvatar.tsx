"use client";

import Image from "next/image";
import { useState } from "react";

type AvatarVariant = "list" | "detail" | "form";

interface StudentAvatarProps {
  fullName: string;
  avatarUrl: string | null;
  variant?: AvatarVariant;
}

const avatarStyles: Record<AvatarVariant, { size: number; className: string }> = {
  list: { size: 44, className: "h-11 w-11 rounded-full" },
  detail: { size: 72, className: "h-[72px] w-[72px] rounded-2xl" },
  form: { size: 80, className: "h-20 w-20 rounded-2xl" },
};

function getInitials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "SV";
  }

  return words
    .slice(-2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

export default function StudentAvatar({
  fullName,
  avatarUrl,
  variant = "list",
}: StudentAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const style = avatarStyles[variant];
  const accessibleName = fullName.trim() || "Sinh viên";

  if (!avatarUrl || failedUrl === avatarUrl) {
    return (
      <span
        role="img"
        aria-label={`Ảnh đại diện của ${accessibleName}, chưa có ảnh`}
        className={`${style.className} inline-flex shrink-0 items-center justify-center border border-slate-700 bg-slate-800 font-semibold text-slate-300`}
      >
        {getInitials(fullName)}
      </span>
    );
  }

  return (
    <Image
      src={avatarUrl}
      alt={`Ảnh đại diện của ${accessibleName}`}
      width={style.size}
      height={style.size}
      unoptimized
      onError={() => setFailedUrl(avatarUrl)}
      className={`${style.className} shrink-0 border border-slate-700 object-cover`}
    />
  );
}
