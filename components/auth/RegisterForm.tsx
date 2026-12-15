"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type FormErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};

type FormStatus = {
  message: string;
  type: "success" | "error";
};

export default function RegisterForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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
    } else if (password.length < 6) {
      nextErrors.password = "Mật khẩu phải có ít nhất 6 ký tự.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Vui lòng xác nhận mật khẩu.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Mật khẩu xác nhận không khớp.";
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
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        if (
          error.code === "user_already_exists" ||
          error.code === "email_exists"
        ) {
          setErrors({ email: "Email này đã được sử dụng." });
        } else if (error.code === "weak_password") {
          setErrors({ password: "Mật khẩu không đáp ứng yêu cầu bảo mật." });
        } else if (error.code === "email_address_invalid") {
          setErrors({ email: "Email không hợp lệ." });
        } else if (error.code === "over_request_rate_limit") {
          setStatus({
            message: "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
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
          console.error("Supabase signUp error:", {
            code: error.code,
            message: error.message,
            status: error.status,
          });

          setStatus({
            message: `Lỗi đăng ký (${error.code ?? "unknown"}): ${error.message}`,
            type: "error",
          });
        }
        return;
      }

      if (!data.session) {
        setStatus({
          message:
            "Tạo tài khoản thành công. Vui lòng kiểm tra email để xác minh tài khoản trước khi đăng nhập.",
          type: "success",
        });
      } else {
        setStatus({
          message: "Tạo tài khoản thành công. Bạn có thể sử dụng tài khoản.",
          type: "success",
        });
      }
    } catch (error: unknown) {
      console.error("Register unexpected error:", error);

      setStatus({
        message:
          error instanceof Error
            ? error.message
            : "Đã xảy ra lỗi không xác định.",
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
            Tạo tài khoản
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            Đăng ký
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Tạo tài khoản mới để bắt đầu sử dụng hệ thống.
          </p>
        </div>

        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-300"
              htmlFor="register-email"
            >
              Email
            </label>
            <input
              autoComplete="email"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10 aria-invalid:border-rose-400"
              id="register-email"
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
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
            />
            {errors.email && (
              <p
                className="mt-2 text-sm text-rose-300"
                id="register-email-error"
                role="alert"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-300"
              htmlFor="register-password"
            >
              Mật khẩu
            </label>
            <input
              autoComplete="new-password"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10 aria-invalid:border-rose-400"
              id="register-password"
              name="password"
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  password: undefined,
                  confirmPassword: undefined,
                }));
                setStatus(null);
              }}
              placeholder="Nhập mật khẩu"
              type="password"
              value={password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "register-password-error" : undefined
              }
            />
            {errors.password && (
              <p
                className="mt-2 text-sm text-rose-300"
                id="register-password-error"
                role="alert"
              >
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-300"
              htmlFor="confirm-password"
            >
              Xác nhận mật khẩu
            </label>
            <input
              autoComplete="new-password"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10 aria-invalid:border-rose-400"
              id="confirm-password"
              name="confirmPassword"
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  confirmPassword: undefined,
                }));
                setStatus(null);
              }}
              placeholder="Nhập lại mật khẩu"
              type="password"
              value={confirmPassword}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword
                  ? "confirm-password-error"
                  : undefined
              }
            />
            {errors.confirmPassword && (
              <p
                className="mt-2 text-sm text-rose-300"
                id="confirm-password-error"
                role="alert"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            className="w-full rounded-xl bg-indigo-500 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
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
          Đã có tài khoản?{" "}
          <Link
            href="/login"
            className="font-semibold text-indigo-300 transition hover:text-indigo-200"
          >
            Đăng nhập
          </Link>
        </p>
      </section>
    </main>
  );
}