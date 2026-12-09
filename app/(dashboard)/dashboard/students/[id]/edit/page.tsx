"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import StudentForm from "@/components/students/StudentForm";
import { getStudentById } from "@/services/student.service";

export default function EditStudentPage() {
  const { id } = useParams<{ id: string }>();
  const student = getStudentById(id);

  if (!student) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-6 py-14 text-center shadow-xl shadow-black/10">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-xl text-rose-300">
          !
        </span>
        <p className="mt-4 text-lg font-semibold text-white">
          Không tìm thấy sinh viên cần chỉnh sửa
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
        href={`/dashboard/students/${student.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
      >
        <span aria-hidden="true">&larr;</span> Chi tiết sinh viên
      </Link>

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
          Hồ sơ sinh viên
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Chỉnh sửa sinh viên
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          Cập nhật thông tin của {student.fullName}.
        </p>
      </div>

      <StudentForm key={student.id} student={student} />
    </div>
  );
}
