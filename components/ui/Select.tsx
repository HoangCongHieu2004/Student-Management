
import type { SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export default function Select({
  className = "",
  hasError = false,
  ...props
}: SelectProps) {
  return (
    <select
      className={`min-h-11 w-full cursor-pointer rounded-xl border bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60 ${
        hasError ? "border-rose-500" : "border-slate-300"
      } ${className}`}
      {...props}
    />
  );
}
