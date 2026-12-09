"use client";

import Link from "next/link";
import { useStudentData } from "@/contexts/student-data-context";

export default function DashboardPage() {
  const students = useStudentData();
  const studentCount = students.length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
          Tổng quan
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Bảng điều khiển
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
          Chào mừng bạn đến với hệ thống quản lý sinh viên.
        </p>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.5fr_0.8fr]">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-400/15 bg-linear-to-br from-slate-900 via-slate-900 to-indigo-950/70 p-7 shadow-2xl shadow-black/20 sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="relative max-w-xl">
            <span className="inline-flex rounded-full border border-indigo-300/20 bg-indigo-300/10 px-3 py-1 text-xs font-medium text-indigo-200">
              Không gian làm việc
            </span>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Quản lý sinh viên, đơn giản hơn.
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Xem danh sách, tra cứu thông tin và quản lý hồ sơ sinh viên tại
              một nơi.
            </p>
            <Link
              href="/dashboard/students"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              Quản lý sinh viên <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-7 shadow-xl shadow-black/10 sm:p-8">
          <p className="text-sm font-medium text-slate-400">
            Tổng số sinh viên
          </p>
          <p className="mt-5 text-5xl font-semibold tracking-tight text-white">
            {studentCount}
          </p>
          <div className="mt-6 flex items-center gap-2 text-sm text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Dữ liệu hiện có trong hệ thống
          </div>
          <div className="mt-7 border-t border-slate-800 pt-5">
            <Link
              href="/dashboard/students"
              className="text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Xem danh sách <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}