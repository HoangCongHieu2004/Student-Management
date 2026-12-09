"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StudentDataProvider } from "@/contexts/student-data-context";
import { clearSession, getSession, type Session } from "@/lib/auth";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<Session | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const session = getSession();

      if (session) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCurrentUser(session);
      } else {
        router.replace("/login");
      }
    } catch {
      router.replace("/login");
    } finally {
      setIsChecking(false);
    }
  }, [router]);

  function handleLogout() {
    setLogoutError(null);

    try {
      clearSession();
      setCurrentUser(null);
      router.replace("/login");
    } catch (error: unknown) {
      setLogoutError(
        error instanceof Error ? error.message : "Đăng xuất không thành công.",
      );
    }
  }

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-300">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-5 py-4 shadow-xl shadow-black/20">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
          <p className="text-sm">Đang kiểm tra phiên đăng nhập...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-80 bg-linear-to-b from-indigo-950/40 via-slate-950/20 to-transparent" />
      <header className="relative z-10 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-indigo-400/20 bg-indigo-400/10 text-sm font-bold text-indigo-300">
              SM
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-wide text-white">
                Student Management
              </span>
              <span className="hidden text-xs text-slate-500 sm:block">
                Hệ thống quản lý sinh viên
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/dashboard"
              className="rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800/70 hover:text-white"
            >
              Tổng quan
            </Link>
            <Link
              href="/dashboard/students"
              className="rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800/70 hover:text-white"
            >
              Sinh viên
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-36 truncate rounded-full border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-300 sm:block">
              {currentUser.username}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-400/50"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      {logoutError && (
        <p
          className="relative z-10 mx-auto mt-5 max-w-7xl px-4 text-sm text-rose-300 sm:px-6 lg:px-8"
          role="alert"
        >
          {logoutError}
        </p>
      )}

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <StudentDataProvider>{children}</StudentDataProvider>
      </main>
    </div>
  );
}