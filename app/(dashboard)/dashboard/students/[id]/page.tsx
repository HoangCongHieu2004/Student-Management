
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import StudentAvatar from "@/components/students/StudentAvatar";
import StudentStatusBadge from "@/components/students/StudentStatusBadge";
import DeleteStudentDialog from "@/components/students/DeleteStudentDialog";
import {
  useStudentData,
  useStudentDataStatus,
} from "@/contexts/student-data-context";
import { useToast } from "@/contexts/toast-context";
import { deleteStudent } from "@/services/student.service";

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const showToast = useToast();
  const students = useStudentData();
  const { isLoading, error } = useStudentDataStatus();

  const student = students.find((currentStudent) => currentStudent.id === id);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  async function handleDeleteStudent(studentId: string): Promise<void> {
    if (!student || student.id !== studentId) {
      throw new Error("Không tìm thấy sinh viên.");
    }

    await deleteStudent(studentId);
    showToast(`Đã xóa sinh viên ${student.fullName}.`);
    router.replace("/dashboard/students");
  }

  if (isLoading) {
    return (
      <Card className="px-6 py-14 text-center" role="status">
        <p className="text-sm text-slate-500">
          Đang tải hồ sơ sinh viên...
        </p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="px-6 py-14 text-center">
        <p className="text-sm text-rose-600" role="alert">
          {error}
        </p>
      </Card>
    );
  }

  if (!student) {
    return (
      <Card className="px-6 py-14 text-center">
        <p className="text-lg font-semibold text-slate-900">
          Không tìm thấy sinh viên
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Hồ sơ có thể đã bị xóa hoặc không còn khả dụng.
        </p>

        <Link
          href="/dashboard/students"
          className="mt-6 inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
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
          <>
            <Link
              className="inline-flex min-h-10 items-center rounded-xl border border-indigo-600 bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:border-indigo-700 hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              href={`/dashboard/students/${student.id}/edit`}
            >
              Chỉnh sửa
            </Link>

            <Button
              onClick={() => setIsDeleteDialogOpen(true)}
              variant="danger"
            >
              Xóa sinh viên
            </Button>
          </>
        }
        description={`Hồ sơ sinh viên ${student.studentCode}`}
        eyebrow="Hồ sơ sinh viên"
        title="Chi tiết sinh viên"
      />

      <Card className="overflow-hidden">
        {/* Student overview */}
        <div className="flex flex-col gap-5 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:p-7">
          <StudentAvatar
            fullName={student.fullName}
            avatarUrl={student.avatarUrl}
            variant="detail"
          />

          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Mã sinh viên
            </p>

            <p className="mt-1 font-mono text-sm text-slate-600">
              {student.studentCode}
            </p>

            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {student.fullName}
            </h2>

            <div className="mt-3">
              <StudentStatusBadge status={student.status} />
            </div>
          </div>
        </div>

        {/* Student information */}
        <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-2">
          {/* Basic information */}
          <section aria-labelledby="student-basic-info">
            <h3
              className="text-sm font-semibold text-slate-900"
              id="student-basic-info"
            >
              Thông tin cơ bản
            </h3>

            <dl className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 px-4">
              <div className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-sm text-slate-500">
                  Ngày sinh
                </dt>

                <dd className="text-sm font-medium text-slate-800">
                  {student.dateOfBirth}
                </dd>
              </div>

              <div className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-sm text-slate-500">
                  Giới tính
                </dt>

                <dd className="text-sm font-medium text-slate-800">
                  {student.gender}
                </dd>
              </div>
            </dl>
          </section>

          {/* Contact information */}
          <section aria-labelledby="student-contact-info">
            <h3
              className="text-sm font-semibold text-slate-900"
              id="student-contact-info"
            >
              Thông tin liên hệ
            </h3>

            <dl className="mt-3 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 px-4">
              <div className="py-3">
                <dt className="text-sm text-slate-500">
                  Email
                </dt>

                <dd className="mt-1 break-all text-sm font-medium text-slate-800">
                  {student.email}
                </dd>
              </div>

              <div className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-sm text-slate-500">
                  Số điện thoại
                </dt>

                <dd className="text-sm font-medium text-slate-800">
                  {student.phone}
                </dd>
              </div>

              <div className="py-3">
                <dt className="text-sm text-slate-500">
                  Địa chỉ
                </dt>

                <dd className="mt-1 text-sm font-medium text-slate-800">
                  {student.address}
                </dd>
              </div>
            </dl>
          </section>

          {/* Other information */}
          <section
            aria-labelledby="student-other-info"
            className="sm:col-span-2"
          >
            <h3
              className="text-sm font-semibold text-slate-900"
              id="student-other-info"
            >
              Thông tin khác
            </h3>

            <dl className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="text-sm text-slate-500">
                  Trạng thái hồ sơ
                </dt>

                <dd>
                  <StudentStatusBadge status={student.status} />
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </Card>

      {isDeleteDialogOpen && (
        <DeleteStudentDialog
          onCancel={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDeleteStudent}
          student={student}
        />
      )}
    </div>
  );
}
