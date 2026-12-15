
"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import DeleteStudentDialog from "@/components/students/DeleteStudentDialog";
import StudentAvatar from "@/components/students/StudentAvatar";
import StudentStatusBadge from "@/components/students/StudentStatusBadge";
import type { Student } from "@/types/student";

interface StudentTableProps {
  students: Student[];
  onDeleteStudent: (id: string) => Promise<void>;
}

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
        className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"
        role="status"
      >
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-indigo-100 bg-indigo-50 text-sm font-semibold text-indigo-600">
          SV
        </span>

        <h2 className="mt-5 text-lg font-semibold text-slate-800">
          Chưa có sinh viên nào
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Hãy thêm sinh viên đầu tiên vào hệ thống.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/50">
        <div
          aria-label="Bảng sinh viên, có thể cuộn ngang trên màn hình nhỏ"
          className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          role="region"
          tabIndex={0}
        >
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <caption className="sr-only">Danh sách sinh viên</caption>

            <thead className="bg-slate-50">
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

            <tbody className="divide-y divide-slate-100">
              {students.map((student) => (
                <tr
                  key={student.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <StudentAvatar
                      fullName={student.fullName}
                      avatarUrl={student.avatarUrl}
                    />
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-mono text-sm text-slate-600">
                    {student.studentCode}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <Link
                      href={`/dashboard/students/${student.id}`}
                      className="font-medium text-slate-800 transition hover:text-indigo-600 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                    >
                      {student.fullName}
                    </Link>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                    {student.email}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                    {student.phone}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <StudentStatusBadge status={student.status} />
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/students/${student.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700 transition hover:border-amber-300 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                        aria-label={`Chỉnh sửa ${student.fullName}`}
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-4 w-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m16.5 3.5 4 4M4 20l4.2-.9L19.6 7.7a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z"
                          />
                        </svg>
                        Chỉnh sửa
                      </Link>

                      <button
                        type="button"
                        onClick={() => setStudentToDelete(student)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:border-red-300 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                        aria-label={`Xóa ${student.fullName}`}
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-4 w-4"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 7h16M10 11v6m4-6v6M5.5 7l1 13h11l1-13M9 7V4h6v3"
                          />
                        </svg>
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
