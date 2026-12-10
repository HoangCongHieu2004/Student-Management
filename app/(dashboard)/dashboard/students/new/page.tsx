import Link from "next/link";
import StudentForm from "@/components/students/StudentForm";
import PageHeader from "@/components/ui/PageHeader";

export default function NewStudentPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Link
            href="/dashboard/students"
            className="inline-flex min-h-10 items-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            Quay lại danh sách
          </Link>
        }
        description="Nhập thông tin để tạo hồ sơ sinh viên mới."
        eyebrow="Hồ sơ sinh viên"
        title="Thêm sinh viên"
      />
      <StudentForm />
    </div>
  );
}