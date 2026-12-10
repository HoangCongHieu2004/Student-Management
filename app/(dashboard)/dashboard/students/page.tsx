"use client";

import Link from "next/link";
import { useStudentData } from "@/contexts/student-data-context";
import StudentTable from "@/components/students/StudentTable";
import { deleteStudent, getStudentById } from "@/services/student.service";
import { deleteStudentAvatar } from "@/services/cloudinary.service";

export default function StudentsPage() {
  const students = useStudentData();

  async function handleDeleteStudent(id: string): Promise<void> {
    const student = getStudentById(id);
    if (!student) {
      throw new Error("Không tìm thấy sinh viên.");
    }

    if (student.avatarPublicId) {
      await deleteStudentAvatar(student.avatarPublicId);
    }

    deleteStudent(id);
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">
            Danh sách sinh viên
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Quản lý thông tin sinh viên trong hệ thống.
          </p>
        </div>
        <Link
          href="/dashboard/students/new"
          className="rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-indigo-400"
        >
          + Thêm sinh viên
        </Link>
      </div>
      <StudentTable
        students={students}
        onDeleteStudent={handleDeleteStudent}
      />
    </div>
  );
}
