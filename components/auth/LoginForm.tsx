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
      router.replace("/students");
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
          Đăng nhập
        </h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Nhập thông tin tài khoản của bạn
        </p>
        {currentUser && (
          <p className="mt-4 text-center text-sm text-slate-600">
            Đang đăng nhập với tài khoản {currentUser.username}.
          </p>
        )}

        <form className="mt-8 space-y-5" noValidate onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-700"
              htmlFor="username"
            >
              Tên đăng nhập
            </label>
            <input
              autoComplete="username"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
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
                className="mt-2 text-sm text-red-600"
                id="username-error"
                role="alert"
              >
                {errors.username}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium text-slate-700"
              htmlFor="password"
            >
              Mật khẩu
            </label>
            <input
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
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
                className="mt-2 text-sm text-red-600"
                id="password-error"
                role="alert"
              >
                {errors.password}
              </p>
            )}
          </div>

          <button
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            type="submit"
          >
            Đăng nhập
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
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Đăng ký ngay
          </Link>
        </p>
      </section>
    </main>
  );
}
