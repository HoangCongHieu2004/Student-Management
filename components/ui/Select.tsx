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
      className={`min-h-11 w-full cursor-pointer rounded-xl border bg-slate-950/70 px-4 text-sm text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10 disabled:cursor-not-allowed disabled:opacity-60 ${
        hasError ? "border-rose-400" : "border-slate-700"
      } ${className}`}
      {...props}
    />
  );
}
