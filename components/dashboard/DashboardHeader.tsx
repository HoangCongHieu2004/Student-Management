
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Button from "@/components/ui/Button";

interface DashboardHeaderProps {
  currentUser: { email: string };
  isMenuOpen: boolean;
  onLogout: () => void;
  onMenuToggle: () => void;
  logoutError: string | null;
}

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") {
    return "Tổng quan";
  }

  if (pathname === "/dashboard/students") {
    return "Quản lý sinh viên";
  }

  if (pathname === "/dashboard/students/new") {
    return "Thêm sinh viên";
  }

  if (pathname.endsWith("/edit")) {
    return "Chỉnh sửa sinh viên";
  }

  if (pathname.startsWith("/dashboard/students/")) {
    return "Chi tiết sinh viên";
  }

  return "Dashboard";
}

function RouteTitle() {
  const pathname = usePathname();

  return (
    <div aria-live="polite">
      <p className="text-xs font-medium text-slate-500">
        Không gian làm việc
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-800 sm:text-base">
        {getPageTitle(pathname)}
      </p>
    </div>
  );
}

export default function DashboardHeader({
  currentUser,
  isMenuOpen,
  onLogout,
  onMenuToggle,
  logoutError,
}: DashboardHeaderProps) {
  const initials = currentUser.email.slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
      <div className="flex min-h-[4.5rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            aria-label="Mở menu điều hướng"
            aria-controls="dashboard-navigation"
            aria-expanded={isMenuOpen}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 lg:hidden"
            onClick={onMenuToggle}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </button>

          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-10 w-40 animate-pulse rounded-lg bg-slate-100"
              />
            }
          >
            <RouteTitle />
          </Suspense>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-3 border-r border-slate-200 pr-3 sm:flex">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-indigo-100 bg-indigo-50 text-xs font-semibold text-indigo-700">
              {initials}
            </span>

            <div className="max-w-40">
              <p className="truncate text-sm font-medium text-slate-800">
                {currentUser.email}
              </p>

              <p className="text-xs text-slate-500">
                Tài khoản
              </p>
            </div>
          </div>

          <Button onClick={onLogout} size="sm" variant="secondary">
            <span className="hidden sm:inline">Đăng xuất</span>
            <span className="sm:hidden">Thoát</span>
          </Button>
        </div>
      </div>

      {logoutError && (
        <p
          className="border-t border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 sm:px-6 lg:px-8"
          role="alert"
        >
          {logoutError}
        </p>
      )}
    </header>
  );
}
