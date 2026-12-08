"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession, getSession, type Session } from "@/lib/auth";

export default function StudentsPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<Session | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const session = getSession();

      if (session) {
        // Restore the session once when this protected page mounts.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCurrentUser(session);
      } else {
        router.replace("/login");
      }
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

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
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      setLogoutError(error.message);
    }
  }

  if (isChecking) {
    return (
      <main>
        <p>Đang kiểm tra phiên đăng nhập...</p>
      </main>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <main>
      <h1>Quản lý sinh viên</h1>
      <p>Chào mừng {currentUser.username} đến với hệ thống quản lý sinh viên.</p>
      <button type="button" onClick={handleLogout}>
        Đăng xuất
      </button>
      {logoutError && <p role="alert">{logoutError}</p>}
    </main>
  );
}