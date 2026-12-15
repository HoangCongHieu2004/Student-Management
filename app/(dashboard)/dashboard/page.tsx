
"use client";

import Link from "next/link";
import { useStudentData } from "@/contexts/student-data-context";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import type { StudentStatus } from "@/types/student";

const statusDetails: Record<
  StudentStatus,
  { label: string; tone: string; icon: "book" | "cap" | "pause" }
> = {
  studying: {
    label: "Đang học",
    tone: "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: "book",
  },
  graduated: {
    label: "Đã tốt nghiệp",
    tone: "border-indigo-200 bg-indigo-50 text-indigo-700",
    icon: "cap",
  },
  suspended: {
    label: "Tạm ngưng",
    tone: "border-amber-200 bg-amber-50 text-amber-700",
    icon: "pause",
  },
};

type StatisticIconName = "students" | "book" | "cap" | "pause";

function StatisticIcon({ name }: { name: StatisticIconName }) {
  const paths: Record<StatisticIconName, string> = {
    students:
      "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20m11-15.7a3.5 3.5 0 0 1 0 6.8M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
    book:
      "M5 4.5A2.5 2.5 0 0 1 7.5 2H20v17H7.5A2.5 2.5 0 0 0 5 21.5v-17ZM5 4.5v17m4-15h7m-7 4h7",
    cap: "m2 10 10-5 10 5-10 5-10-5Zm4 2.5v4c2.4 2.1 9.6 2.1 12 0v-4M22 10v6",
    pause: "M8 5v14m8-14v14",
  };

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d={paths[name]}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export default function DashboardPage() {
  const students = useStudentData();

  const statistics = [
    {
      label: "Tổng số sinh viên",
      value: students.length,
      tone: "border-indigo-200 bg-indigo-50 text-indigo-700",
      icon: "students" as const,
    },
    ...(["studying", "graduated", "suspended"] as const).map((status) => ({
      label: statusDetails[status].label,
      value: students.filter((student) => student.status === status).length,
      tone: statusDetails[status].tone,
      icon: statusDetails[status].icon,
    })),
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        description="Theo dõi và quản lý hồ sơ sinh viên trong hệ thống."
        eyebrow="Student Management"
        title="Tổng quan"
        actions={
          <Link
            href="/dashboard/students/new"
            className="inline-flex min-h-10 items-center rounded-xl border border-indigo-600 bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:border-indigo-700 hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            + Thêm sinh viên
          </Link>
        }
      />

      <section
        aria-label="Thống kê sinh viên"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {statistics.map((statistic) => (
          <Card className="p-5 sm:p-6" key={statistic.label}>
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-slate-500">
                {statistic.label}
              </p>

              <span
                aria-hidden="true"
                className={`grid h-9 min-w-9 place-items-center rounded-xl border px-2 text-xs font-semibold ${statistic.tone}`}
              >
                <StatisticIcon name={statistic.icon} />
              </span>
            </div>

            <p className="mt-6 text-3xl font-semibold tracking-tight text-slate-900">
              {statistic.value}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Dữ liệu hiện có trong hệ thống
            </p>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="flex flex-col justify-between gap-7 p-6 sm:p-8">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-indigo-600">
              Không gian làm việc
            </p>

            <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Hồ sơ sinh viên, ở cùng một nơi.
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Tra cứu thông tin và quản lý hồ sơ sinh viên trong một giao diện
              tập trung.
            </p>
          </div>

          <Link
            href="/dashboard/students"
            className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-indigo-600 bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:border-indigo-700 hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            Quản lý sinh viên <span aria-hidden="true">&rarr;</span>
          </Link>
        </Card>

        <Card className="p-6 sm:p-8">
          <h2 className="text-base font-semibold text-slate-900">
            Thao tác nhanh
          </h2>

          <div className="mt-5 grid gap-3">
            <Link
              href="/dashboard/students"
              className="flex min-h-12 items-center justify-between rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              Xem danh sách sinh viên
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              href="/dashboard/students/new"
              className="flex min-h-12 items-center justify-between rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              Tạo hồ sơ sinh viên
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}
