"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { registerUser } from "@/lib/auth";

type FormErrors = {
  username?: string;
  password?: string;
  confirmPassword?: string;
};

type FormStatus = {
  message: string;
  type: "success" | "error";
};

export default function RegisterForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<FormStatus | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};

    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      nextErrors.username = "Vui lòng nhập tên đăng nhập.";
    } else if (trimmedUsername.length < 6) {
      nextErrors.username = "Tên đăng nhập phải có ít nhất 6 ký tự.";
    }

    if (!password) {
      nextErrors.password = "Vui lòng nhập mật khẩu.";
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

    try {
      const registered = registerUser({
        username: trimmedUsername,
        password,
      });

      if (!registered) {
        setErrors({ username: "Tên đăng nhập này đã được sử dụng." });
        return;
      }

      setStatus({
        message: "Tạo tài khoản thành công. Bạn có thể đăng nhập.",
        type: "success",
      });
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      setStatus({ message: error.message, type: "error" });
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg sm:p-10">
        <h1 className="text-center text-3xl font-bold text-slate-900">
          Đăng ký
        </h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Tạo tài khoản mới để bắt đầu
        </p>

        <form className="mt-8 space-y-5" noValidate onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-700"
              htmlFor="register-username"
            >
              Tên đăng nhập
            </label>
            <input
              autoComplete="username"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              id="register-username"
              name="username"
              onChange={(event) => {
                setUsername(event.target.value);
                setErrors((currentErrors) => ({
                  ...currentErrors,
                  username: undefined,
                }));
                setStatus(null);
              }}
              placeholder="Nhập tên đăng nhập"
              type="text"
              value={username}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={
                errors.username ? "register-username-error" : undefined
              }
            />
            {errors.username && (
              <p
                className="mt-2 text-sm text-red-600"
                id="register-username-error"
                role="alert"
              >
                {errors.username}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-700"
              htmlFor="register-password"
            >
              Mật khẩu
            </label>
            <input
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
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
                className="mt-2 text-sm text-red-600"
                id="register-password-error"
                role="alert"
              >
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-700"
              htmlFor="confirm-password"
            >
              Xác nhận mật khẩu
            </label>
            <input
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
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
                className="mt-2 text-sm text-red-600"
                id="confirm-password-error"
                role="alert"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            type="submit"
          >
            Tạo tài khoản
          </button>

          {status && (
            <p
              className={`text-center text-sm ${
                status.type === "success" ? "text-emerald-700" : "text-red-600"
              }`}
              role={status.type === "success" ? "status" : "alert"}
            >
              {status.message}
            </p>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Đã có tài khoản?{" "}
          <Link
            href="/"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Đăng nhập
          </Link>
        </p>
      </section>
    </main>
  );
}