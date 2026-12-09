import Link from "next/link";
import StudentForm from "@/components/students/StudentForm";

export default function NewStudentPage() {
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
          Thêm sinh viên mới
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          Nhập thông tin để thêm sinh viên vào hệ thống.
        </p>
      </div>

      <StudentForm />
    </div>
  );
}