import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: "article" | "section" | "div";
}

export default function Card({
  as: Element = "section",
  className = "",
  ...props
}: CardProps) {
  return (
    <Element
      className={`rounded-2xl border border-slate-800 bg-slate-900/70 shadow-lg shadow-black/10 ${className}`}
      {...props}
    />
  );
}
