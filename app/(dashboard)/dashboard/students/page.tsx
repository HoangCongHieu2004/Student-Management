"use client";

import { useState } from "react";
import StudentTable from "@/components/students/StudentTable";
import { getStudents } from "@/services/student.service";
import type { Student } from "@/types/student";

export default function StudentsPage() {
  const [students] = useState<Student[]>(() => getStudents());

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-300">
            Hồ sơ
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Danh sách sinh viên
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            Tra cứu thông tin và hồ sơ sinh viên trong hệ thống.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-slate-300">
          <span className="mr-2 h-2 w-2 rounded-full bg-indigo-400" />
          {students.length} sinh viên
        </span>
      </div>
      <StudentTable students={students} />
    </div>
  );
}
