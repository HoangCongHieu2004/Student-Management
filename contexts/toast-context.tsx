"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ToastKind = "success" | "error" | "warning";

interface ToastMessage {
  id: number;
  message: string;
  kind: ToastKind;
}

type ShowToast = (message: string, kind?: ToastKind) => void;

const ToastContext = createContext<ShowToast | undefined>(undefined);

const toastStyles: Record<ToastKind, string> = {
  success: "border-emerald-400/20 bg-slate-900 text-emerald-200",
  error: "border-rose-400/25 bg-slate-900 text-rose-200",
  warning: "border-amber-400/25 bg-slate-900 text-amber-100",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const nextId = useRef(0);

  const showToast = useCallback<ShowToast>((message, kind = "success") => {
    nextId.current += 1;
    setToast({ id: nextId.current, message, kind });
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeoutId = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div
          aria-live={toast.kind === "error" ? "assertive" : "polite"}
          className={`fixed bottom-4 right-4 z-[60] flex max-w-[calc(100vw-2rem)] items-start gap-4 rounded-xl border px-4 py-3 text-sm shadow-xl shadow-black/30 sm:bottom-6 sm:right-6 ${toastStyles[toast.kind]}`}
          key={toast.id}
          role={toast.kind === "error" ? "alert" : "status"}
        >
          <p className="leading-5">{toast.message}</p>
          <button
            aria-label="Đóng thông báo"
            className="shrink-0 rounded-md px-1 text-slate-400 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            onClick={() => setToast(null)}
            type="button"
          >
            ×
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) {
    throw new Error("useToast must be used within ToastProvider.");
  }

  return showToast;
}
