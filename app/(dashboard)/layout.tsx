import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  await connection();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  return (
    <DashboardShell email={data.user.email ?? "Tài khoản"}>
      {children}
    </DashboardShell>
  );
}