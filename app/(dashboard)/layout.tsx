"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { StudentDataProvider } from "@/contexts/student-data-context";
import { ToastProvider } from "@/contexts/toast-context";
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
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const closeMobileNav = useCallback(() => setIsMobileNavOpen(false), []);
  const toggleMobileNav = useCallback(
    () => setIsMobileNavOpen((isOpen) => !isOpen),
    [],
  );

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
      <DashboardSidebar
        isOpen={isMobileNavOpen}
        onClose={closeMobileNav}
      />
      <div className="min-h-screen lg:pl-64">
        <DashboardHeader
          currentUser={currentUser}
          isMenuOpen={isMobileNavOpen}
          logoutError={logoutError}
          onLogout={handleLogout}
          onMenuToggle={toggleMobileNav}
        />
        <main className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
          <StudentDataProvider>
            <ToastProvider>{children}</ToastProvider>
          </StudentDataProvider>
        </main>
      </div>
    </div>
  );
}