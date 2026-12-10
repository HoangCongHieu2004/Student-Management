"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import StudentForm from "@/components/students/StudentForm";
import { getStudentById } from "@/services/student.service";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";

export default function EditStudentPage() {
  const { id } = useParams<{ id: string }>();
  const student = getStudentById(id);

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
