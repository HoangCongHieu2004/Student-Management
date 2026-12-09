"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  getSession,
  loginUser,
  saveSession,
  type Session,
} from "@/lib/auth";

type FormErrors = {
  username?: string;
  password?: string;
};

type FormStatus = {
  message: string;
  type: "success" | "error";
};

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<FormStatus | null>(null);
  const [currentUser, setCurrentUser] = useState<Session | null>(null);

  useEffect(() => {
    try {
      const session = getSession();
      // Session restoration is a one-time read from browser storage on mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentUser(session);
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      setStatus({
        message: error.message,
        type: "error",
      });
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      nextErrors.username = "Vui lòng nhập tên đăng nhập.";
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

    try {
      const user = loginUser(trimmedUsername, password);
      if (!user) {
        setStatus({
          message: "Tên đăng nhập hoặc mật khẩu không chính xác.",
          type: "error",
        });
        return;
      }

      saveSession(user);
      setCurrentUser({ username: user.username });
      setPassword("");
      setUsername("");
      setStatus({
        message: "Đăng nhập thành công.",
        type: "success",
      });
      router.replace("/dashboard/students");
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      setStatus({ message: error.message, type: "error" });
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

        {currentUser && (
          <p className="mb-5 rounded-xl border border-indigo-400/20 bg-indigo-400/10 px-4 py-3 text-sm text-indigo-200">
            Đang đăng nhập với tài khoản {currentUser.username}.
          </p>
        )}

        <form className="space-y-5" noValidate onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-300"
              htmlFor="username"
            >
              Tên đăng nhập
            </label>
            <input
              autoComplete="username"
              className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10 aria-invalid:border-rose-400"
              id="username"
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
              aria-describedby={errors.username ? "username-error" : undefined}
            />
            {errors.username && (
              <p
                className="mt-2 text-sm text-rose-300"
                id="username-error"
                role="alert"
              >
                {errors.username}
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
            className="w-full rounded-xl bg-indigo-500 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900"
            type="submit"
          >
            Đăng nhập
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
