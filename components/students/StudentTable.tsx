"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useState } from "react";
import DeleteStudentDialog from "@/components/students/DeleteStudentDialog";
import { getStudentStatusLabel } from "@/lib/student-status";
import type { Student, StudentStatus } from "@/types/student";

interface StudentTableProps {
  students: Student[];
  onDeleteStudent: (id: string) => void;
}

const statusClasses: Record<StudentStatus, string> = {
  studying: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  graduated: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
  suspended: "border-amber-500/20 bg-amber-500/10 text-amber-300",
};

export default function StudentTable({
  students,
  onDeleteStudent,
}: StudentTableProps) {
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const handleCancelDelete = useCallback(() => {
    setStudentToDelete(null);
  }, []);

  if (students.length === 0) {
    return (
      <div
        className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 px-6 py-16 text-center"
        role="status"
      >
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-slate-700 bg-slate-800 text-sm font-semibold text-indigo-300">
          SV
        </span>
        <h2 className="mt-5 text-lg font-semibold text-white">
          Chưa có sinh viên nào
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Hãy thêm sinh viên đầu tiên vào hệ thống.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 shadow-xl shadow-black/10">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-800 text-left">
            <caption className="sr-only">Danh sách sinh viên</caption>
            <thead className="bg-slate-900/90">
              <tr>
                <th
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Ảnh
                </th>
                <th
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Mã sinh viên
                </th>
                <th
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Họ tên
                </th>
                <th
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Email
                </th>
                <th
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Số điện thoại
                </th>
                <th
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Trạng thái
                </th>
                <th
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="transition-colors hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    {student.avatarUrl ? (
                      <Image
                        src={student.avatarUrl}
                        alt={`Ảnh đại diện của ${student.fullName}`}
                        width={48}
                        height={48}
                        unoptimized
                        className="h-11 w-11 rounded-full border border-slate-700 object-cover"
                      />
                    ) : (
                      <span
                        className="grid h-11 w-11 place-items-center rounded-full border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-500"
                        aria-label="Chưa có ảnh đại diện"
                      >
                        --
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-mono text-sm text-slate-400">
                    {student.studentCode}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <Link
                      href={`/dashboard/students/${student.id}`}
                      className="font-medium text-slate-100 transition hover:text-indigo-300 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                    >
                      {student.fullName}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                    {student.email}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                    {student.phone}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses[student.status]}`}
                    >
                      {getStudentStatusLabel(student.status)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/students/${student.id}/edit`}
                        className="inline-flex rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-indigo-400/50 hover:bg-indigo-400/10 hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                        aria-label={`Chỉnh sửa ${student.fullName}`}
                      >
                        Chỉnh sửa
                      </Link>
                      <button
                        type="button"
                        onClick={() => setStudentToDelete(student)}
                        className="inline-flex rounded-lg border border-rose-400/20 px-3 py-2 text-sm font-medium text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                        aria-label={`Xóa ${student.fullName}`}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {studentToDelete && (
        <DeleteStudentDialog
          student={studentToDelete}
          onCancel={handleCancelDelete}
          onConfirm={onDeleteStudent}
        />
      )}
    </>
  );
}