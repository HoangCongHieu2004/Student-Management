"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import StudentForm from "@/components/students/StudentForm";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import {
  useStudentData,
  useStudentDataStatus,
} from "@/contexts/student-data-context";

export default function EditStudentPage() {
  const { id } = useParams<{ id: string }>();
  const students = useStudentData();
  const { isLoading, error } = useStudentDataStatus();
  const student = students.find((currentStudent) => currentStudent.id === id);

  if (isLoading) {
    return (
      <Card className="px-6 py-14 text-center" role="status">
        <p className="text-sm text-slate-400">Đang tải hồ sơ sinh viên...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="px-6 py-14 text-center">
        <p className="text-sm text-rose-300" role="alert">{error}</p>
      </Card>
    );
  }

  if (!student) {
    return (
      <Card className="px-6 py-14 text-center">
        <p className="text-lg font-semibold text-slate-100">
          Không tìm thấy sinh viên cần chỉnh sửa
        </p>
        <Link
          href="/dashboard/students"
          className="mt-6 inline-flex min-h-10 items-center rounded-xl border border-slate-700 bg-slate-800 px-4 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
        >
          Quay lại danh sách
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Link
            href={`/dashboard/students/${student.id}`}
            className="inline-flex min-h-10 items-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            Quay lại hồ sơ
          </Link>
        }
        description={`Cập nhật thông tin của ${student.fullName}.`}
        eyebrow="Hồ sơ sinh viên"
        title="Chỉnh sửa sinh viên"
      />
      <StudentForm key={student.id} student={student} />
    </div>
  );
}
