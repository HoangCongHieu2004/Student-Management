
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
      className={`min-h-11 w-full rounded-xl border bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-60 ${
        hasError ? "border-rose-500" : "border-slate-300"
      } ${className}`}
      {...props}
    />
  );
}
