
"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { StudentDataProvider } from "@/contexts/student-data-context";
import { ToastProvider } from "@/contexts/toast-context";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface DashboardShellProps {
  children: ReactNode;
  email: string;
}

export default function DashboardShell({
  children,
  email,
}: DashboardShellProps) {
  const router = useRouter();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const closeMobileNav = useCallback(() => setIsMobileNavOpen(false), []);

  const toggleMobileNav = useCallback(
    () => setIsMobileNavOpen((isOpen) => !isOpen),
    [],
  );

  async function handleLogout(): Promise<void> {
    setLogoutError(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      router.refresh();
      router.replace("/login");
    } catch (error: unknown) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Đăng xuất không thành công.",
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <DashboardSidebar
        isOpen={isMobileNavOpen}
        onClose={closeMobileNav}
      />

      <div className="min-h-screen lg:pl-64">
        <DashboardHeader
          currentUser={{ email }}
          isMenuOpen={isMobileNavOpen}
          logoutError={logoutError}
          onLogout={() => void handleLogout()}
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
