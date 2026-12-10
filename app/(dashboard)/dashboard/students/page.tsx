"use client";

import Link from "next/link";
import { useState } from "react";
import { useStudentData } from "@/contexts/student-data-context";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import Select from "@/components/ui/Select";
import { useToast } from "@/contexts/toast-context";
import StudentTable from "@/components/students/StudentTable";
import { deleteStudent, getStudentById } from "@/services/student.service";
import { deleteStudentAvatar } from "@/services/cloudinary.service";
import type { Gender, StudentStatus } from "@/types/student";

export default function StudentsPage() {
  const students = useStudentData();
  const showToast = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StudentStatus | "all">(
    "all",
  );
  const [genderFilter, setGenderFilter] = useState<Gender | "all">("all");

  const normalizedSearch = search.trim().toLowerCase();
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      !normalizedSearch ||
      [student.studentCode, student.fullName, student.email].some((value) =>
        value.toLowerCase().includes(normalizedSearch),
      );
    const matchesStatus =
      statusFilter === "all" || student.status === statusFilter;
    const matchesGender =
      genderFilter === "all" || student.gender === genderFilter;

    return matchesSearch && matchesStatus && matchesGender;
  });
  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== "all" ||
    genderFilter !== "all";

  async function handleDeleteStudent(id: string): Promise<void> {
    const student = getStudentById(id);
    if (!student) {
      throw new Error("Không tìm thấy sinh viên.");
    }

    if (student.avatarPublicId) {
      await deleteStudentAvatar(student.avatarPublicId);
    }

    deleteStudent(id);
    showToast(`Đã xóa sinh viên ${student.fullName}.`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Link
            href="/dashboard/students/new"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-indigo-400/25 bg-indigo-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            <span aria-hidden="true" className="text-lg leading-none">+</span>
            Thêm sinh viên
          </Link>
        }
        description="Tìm kiếm, lọc và quản lý hồ sơ sinh viên."
        title="Quản lý sinh viên"
      />

      <Card className="p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(16rem,1fr)_12rem_12rem_auto] lg:items-end">
          <FormField id="student-search" label="Tìm kiếm" required={false}>
            <Input
              className="mt-2"
              id="student-search"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Mã, họ tên hoặc email"
              type="search"
              value={search}
            />
          </FormField>
          <FormField id="student-status-filter" label="Trạng thái" required={false}>
            <Select
              className="mt-2"
              id="student-status-filter"
              onChange={(event) =>
                setStatusFilter(event.target.value as StudentStatus | "all")
              }
              value={statusFilter}
            >
              <option value="all">Tất cả</option>
              <option value="studying">Đang học</option>
              <option value="graduated">Đã tốt nghiệp</option>
              <option value="suspended">Tạm ngưng</option>
            </Select>
          </FormField>
          <FormField id="student-gender-filter" label="Giới tính" required={false}>
            <Select
              className="mt-2"
              id="student-gender-filter"
              onChange={(event) =>
                setGenderFilter(event.target.value as Gender | "all")
              }
              value={genderFilter}
            >
              <option value="all">Tất cả</option>
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
              <option value="Khác">Khác</option>
            </Select>
          </FormField>
          {hasActiveFilters && (
            <button
              className="min-h-11 rounded-xl px-3 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setGenderFilter("all");
              }}
              type="button"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-100">
          Danh sách sinh viên
        </h2>
        <p aria-live="polite" className="text-sm text-slate-400">
          {filteredStudents.length} / {students.length} sinh viên
        </p>
      </div>

      {filteredStudents.length > 0 || students.length === 0 ? (
        <StudentTable
          students={filteredStudents}
          onDeleteStudent={handleDeleteStudent}
        />
      ) : (
        <Card className="px-6 py-14 text-center" role="status">
          <h3 className="text-base font-semibold text-slate-100">
            Không tìm thấy sinh viên phù hợp
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Hãy thử thay đổi từ khóa hoặc bộ lọc.
          </p>
          <button
            className="mt-5 rounded-lg px-3 py-2 text-sm font-medium text-indigo-300 transition hover:bg-indigo-400/10 hover:text-indigo-200"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setGenderFilter("all");
            }}
            type="button"
          >
            Xóa bộ lọc
          </button>
        </Card>
      )}
    </div>
  );
}
