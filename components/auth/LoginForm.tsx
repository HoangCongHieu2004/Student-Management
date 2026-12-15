"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type FormErrors = {
  email?: string;
  password?: string;
};

type FormStatus = {
  message: string;
  type: "success" | "error";
};

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<FormStatus | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      nextErrors.email = "Vui lòng nhập email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Vui lòng nhập email hợp lệ.";
    }

    if (!password) {
      nextErrors.password = "Vui lòng nhập mật khẩu.";
    }

    setStatus(null);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setStatus(null);
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        if (
          error.code === "invalid_credentials" ||
          error.message.toLowerCase().includes("invalid login")
        ) {
          setStatus({
            message: "Email hoặc mật khẩu không chính xác.",
            type: "error",
          });
        } else if (error.code === "email_not_confirmed") {
          setStatus({
            message:
              "Tài khoản chưa được xác minh email. Vui lòng kiểm tra hộp thư.",
            type: "error",
          });
        } else if (
          error.message.toLowerCase().includes("network") ||
          error.message.toLowerCase().includes("fetch")
        ) {
          setStatus({
            message: "Không thể kết nối Supabase. Vui lòng thử lại.",
            type: "error",
          });
        } else {
          setStatus({
            message: "Không thể đăng nhập. Vui lòng thử lại.",
            type: "error",
          });
        }
        return;
      }

      if (!data.user) {
        setStatus({
          message: "Không thể xác minh tài khoản.",
          type: "error",
        });
        return;
      }

      setPassword("");
      router.refresh();
      router.replace("/dashboard/students");
    } catch {
      setStatus({
        message: "Không thể kết nối Supabase. Vui lòng thử lại.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-32 -top-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <section className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-10">
        <div className="mb-9 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl border border-indigo-400/20 bg-indigo-400/10 text-sm font-bold text-indigo-300">
            SM
          </span>
          <div>
            <p className="text-sm font-semibold tracking-wide text-white">
              Student Management
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Hệ thống quản lý sinh viên
            </p>
          </div>
        </div>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-300">
            Chào mừng trở lại
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            Đăng nhập
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Nhập thông tin tài khoản để tiếp tục.
          </p>
        </div>

        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-300"
              htmlFor="email"
            >
              Email
            </label>
            <input
              autoComplete="email"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10 aria-invalid:border-rose-400"
              id="email"
              name="email"
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  email: undefined,
                }));
                setStatus(null);
              }}
              placeholder="Nhập email"
              type="email"
              value={email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
            {errors.email && (
              <p
                className="mt-2 text-sm text-rose-300"
                id="email-error"
                role="alert"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-300"
              htmlFor="password"
            >
              Mật khẩu
            </label>
            <input
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10 aria-invalid:border-rose-400"
              id="password"
              name="password"
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  password: undefined,
                }));
                setStatus(null);
              }}
              placeholder="Nhập mật khẩu"
              type="password"
              value={password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
            />
            {errors.password && (
              <p
                className="mt-2 text-sm text-rose-300"
                id="password-error"
                role="alert"
              >
                {errors.password}
              </p>
            )}
          </div>

          <button
            className="w-full rounded-xl bg-indigo-500 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
          {status && (
            <p
              className={`rounded-xl border px-4 py-3 text-center text-sm ${
                status.type === "success"
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/20 bg-rose-500/10 text-rose-300"
              }`}
              role={status.type === "success" ? "status" : "alert"}
            >
              {status.message}
            </p>
          )}
        </form>
        <p className="mt-7 border-t border-slate-800 pt-6 text-center text-sm text-slate-400">
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="font-semibold text-indigo-300 transition hover:text-indigo-200"
          >
            Đăng ký ngay
          </Link>
        </p>
      </section>
    </main>
  );
}
