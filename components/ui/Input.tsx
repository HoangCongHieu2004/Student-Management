import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export default function Input({
  className = "",
  hasError = false,
  ...props
}: InputProps) {
  return (
    <input
      className={`min-h-11 w-full rounded-xl border bg-slate-950/70 px-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10 disabled:cursor-not-allowed disabled:opacity-60 ${
        hasError ? "border-rose-400" : "border-slate-700"
      } ${className}`}
      {...props}
    />
  );
}
