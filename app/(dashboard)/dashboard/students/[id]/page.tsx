"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getStudentStatusLabel } from "@/lib/student-status";
import { getStudentById } from "@/services/student.service";

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const student = getStudentById(id);

  if (!student) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-6 py-14 text-center shadow-xl shadow-black/10">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-xl text-rose-300">
          !
        </span>
        <p className="mt-4 text-lg font-semibold text-white">
          Không tìm thấy sinh viên
        </p>
        <Link
          href="/dashboard/students"
          className="mt-6 inline-flex rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
        >
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <Link
        href="/dashboard/students"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
      >
        <span aria-hidden="true">&larr;</span> Danh sách sinh viên
      </Link>

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
          Hồ sơ sinh viên
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Chi tiết sinh viên
        </h1>
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70 shadow-2xl shadow-black/20">
        <div className="flex flex-col gap-5 border-b border-slate-800 bg-linear-to-r from-slate-900 to-indigo-950/40 p-6 sm:flex-row sm:items-center sm:p-8">
          {student.avatarUrl ? (
            <Image
              src={student.avatarUrl}
              alt={`Ảnh đại diện của ${student.fullName}`}
              width={72}
              height={72}
              unoptimized
              className="h-18 w-18 rounded-2xl border border-slate-700 object-cover"
            />
          ) : (
            <span className="grid h-18 w-18 place-items-center rounded-2xl border border-indigo-400/20 bg-indigo-400/10 text-lg font-semibold text-indigo-200">
              {student.fullName
                .split(/\s+/)
                .slice(-2)
                .map((part) => part[0])
                .join("")
                .toUpperCase()}
            </span>
          )}
          <div>
            <p className="text-sm text-slate-400">{student.studentCode}</p>
            <h2 className="mt-1 text-2xl font-semibold text-white">
              {student.fullName}
            </h2>
            <span className="mt-3 inline-flex rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-300">
              {getStudentStatusLabel(student.status)}
            </span>
          </div>
        </div>

        <dl className="grid gap-3 p-5 sm:grid-cols-2 sm:p-8">
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Mã sinh viên
            </dt>
            <dd className="mt-2 text-sm font-medium text-slate-200">
              {student.studentCode}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Họ tên
            </dt>
            <dd className="mt-2 text-sm font-medium text-slate-200">
              {student.fullName}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Email
            </dt>
            <dd className="mt-2 break-all text-sm font-medium text-slate-200">
              {student.email}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Số điện thoại
            </dt>
            <dd className="mt-2 text-sm font-medium text-slate-200">
              {student.phone}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ngày sinh
            </dt>
            <dd className="mt-2 text-sm font-medium text-slate-200">
              {student.dateOfBirth}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Giới tính
            </dt>
            <dd className="mt-2 text-sm font-medium text-slate-200">
              {student.gender}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Địa chỉ
            </dt>
            <dd className="mt-2 text-sm font-medium text-slate-200">
              {student.address}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}