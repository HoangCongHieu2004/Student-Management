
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
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50 ${className}`}
      {...props}
    />
  );
}
