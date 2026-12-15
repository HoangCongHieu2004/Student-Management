
"use client";

import { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems = [
  { href: "/dashboard", label: "Tổng quan", icon: "overview" },
  { href: "/dashboard/students", label: "Quản lý sinh viên", icon: "students" },
] as const;

function NavigationIcon({
  name,
}: {
  name: (typeof navigationItems)[number]["icon"];
}) {
  if (name === "overview") {
    return (
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m11-15.7a3.5 3.5 0 0 1 0 6.8M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function NavigationLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <nav aria-label="Điều hướng chính" className="space-y-1">
      {navigationItems.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/dashboard" &&
            pathname.startsWith(`${item.href}/`));

        return (
          <Link
            aria-current={isActive ? "page" : undefined}
            className={`group flex min-h-11 items-center gap-3 rounded-xl border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
              isActive
                ? "border-indigo-100 bg-indigo-50 text-indigo-700"
                : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
            href={item.href}
            key={item.href}
            onClick={onNavigate}
          >
            <span
              className={
                isActive
                  ? "text-indigo-600"
                  : "text-slate-400 transition-colors group-hover:text-slate-600"
              }
            >
              <NavigationIcon name={item.icon} />
            </span>

            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function NavigationFallback({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  return (
    <nav aria-label="Điều hướng chính" className="space-y-1">
      {navigationItems.map((item) => (
        <Link
          className="flex min-h-11 items-center gap-3 rounded-xl border border-transparent px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          href={item.href}
          key={item.href}
          onClick={onNavigate}
        >
          <span className="text-slate-400">
            <NavigationIcon name={item.icon} />
          </span>

          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function ActiveNavigation({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <NavigationLinks onNavigate={onNavigate} pathname={pathname} />
  );
}

export default function DashboardSidebar({
  isOpen,
  onClose,
}: DashboardSidebarProps) {
  const sidebarRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previouslyFocusedElement = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab") {
        const focusableElements =
          sidebarRef.current?.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])',
          );

        if (!focusableElements?.length) {
          return;
        }

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === lastElement
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;

      if (previouslyFocusedElement instanceof HTMLElement) {
        previouslyFocusedElement.focus();
      }
    };
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && (
        <button
          aria-label="Đóng menu điều hướng"
          className="fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          type="button"
        />
      )}

      <aside
        aria-label="Thanh điều hướng"
        aria-modal={isOpen || undefined}
        id="dashboard-navigation"
        ref={sidebarRef}
        role={isOpen ? "dialog" : undefined}
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-[transform,visibility] duration-200 lg:translate-x-0 ${
          isOpen
            ? "visible translate-x-0"
            : "invisible -translate-x-full lg:visible"
        }`}
      >
        <div className="flex h-[4.5rem] items-center justify-between border-b border-slate-200 px-5">
          <Link
            className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500"
            href="/dashboard"
            onClick={onClose}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-xs font-bold tracking-wide text-white shadow-sm">
              SM
            </span>

            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-800">
                Student Management
              </span>

              <span className="block text-xs text-slate-500">
                Quản lý sinh viên
              </span>
            </span>
          </Link>

          <button
            aria-label="Đóng menu điều hướng"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 lg:hidden"
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </button>
        </div>

        <div className="px-3 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Không gian làm việc
          </p>

          <Suspense
            fallback={<NavigationFallback onNavigate={onClose} />}
          >
            <ActiveNavigation onNavigate={onClose} />
          </Suspense>
        </div>

        <div className="mt-auto border-t border-slate-200 px-5 py-4">
          <p className="text-xs leading-5 text-slate-500">
            Quản lý hồ sơ sinh viên tập trung.
          </p>
        </div>
      </aside>
    </>
  );
}
