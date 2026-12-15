"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  useStudentData,
  useStudentDataStatus,
} from "@/contexts/student-data-context";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import Select from "@/components/ui/Select";
import { useToast } from "@/contexts/toast-context";
import StudentTable from "@/components/students/StudentTable";
import {
  deleteStudent,
  getDeletedStudents,
  permanentlyDeleteStudent,
  restoreStudent,
} from "@/services/student.service";
import type { Gender, Student, StudentStatus } from "@/types/student";

export default function StudentsPage() {
  const students = useStudentData();
  const { isLoading, error } = useStudentDataStatus();
  const showToast = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StudentStatus | "all">(
    "all",
  );
  const [genderFilter, setGenderFilter] = useState<Gender | "all">("all");
  const [showTrash, setShowTrash] = useState(false);
  const [deletedStudents, setDeletedStudents] = useState<Student[]>([]);
  const [trashError, setTrashError] = useState<string | null>(null);
  const [trashLoading, setTrashLoading] = useState(false);

  useEffect(() => {
    if (!showTrash) {
      return;
    }

    let isActive = true;
    async function loadTrash(): Promise<void> {
      setTrashLoading(true);
      setTrashError(null);
      try {
        const nextDeletedStudents = await getDeletedStudents();
        if (isActive) {
          setDeletedStudents(nextDeletedStudents);
        }
      } catch (caughtError: unknown) {
        if (isActive) {
          setTrashError(
            caughtError instanceof Error
              ? caughtError.message
              : "Không thể tải thùng rác.",
          );
        }
      } finally {
        if (isActive) {
          setTrashLoading(false);
        }
      }
    }

    void loadTrash();
    return () => {
      isActive = false;
    };
  }, [showTrash]);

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
    const student = students.find((currentStudent) => currentStudent.id === id);
    if (!student) {
      throw new Error("Không tìm thấy sinh viên.");
    }

    await deleteStudent(id);
    showToast(`Đã xóa sinh viên ${student.fullName}.`);
  }

  async function handleRestoreStudent(student: Student): Promise<void> {
    try {
      await restoreStudent(student.id);
      setDeletedStudents((current) =>
        current.filter((item) => item.id !== student.id),
      );
      showToast(`Đã khôi phục sinh viên ${student.fullName}.`);
    } catch (caughtError: unknown) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Không thể khôi phục sinh viên.";
      setTrashError(message);
      showToast(message, "error");
    }
  }

  async function handlePermanentDelete(student: Student): Promise<void> {
    if (
      !window.confirm(
        `Xóa vĩnh viễn sinh viên ${student.fullName}? Thao tác này không thể hoàn tác.`,
      )
    ) {
      return;
    }

    try {
      await permanentlyDeleteStudent(student.id);
      setDeletedStudents((current) =>
        current.filter((item) => item.id !== student.id),
      );
      showToast(`Đã xóa vĩnh viễn sinh viên ${student.fullName}.`);
    } catch (caughtError: unknown) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "Không thể xóa vĩnh viễn sinh viên.";
      setTrashError(message);
      showToast(message, "error");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <>
            <button
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-medium text-slate-300 transition hover:border-indigo-400/40 hover:bg-slate-800"
              onClick={() => setShowTrash((current) => !current)}
              type="button"
            >
              {showTrash ? "Danh sách sinh viên" : "Thùng rác"}
            </button>
            <Link
              href="/dashboard/students/new"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-indigo-400/25 bg-indigo-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            >
              <span aria-hidden="true" className="text-lg leading-none">+</span>
              Thêm sinh viên
            </Link>
          </>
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

      {error && (
        <p
          className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-300"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-100">
          {showTrash ? "Thùng rác" : "Danh sách sinh viên"}
        </h2>
        <p aria-live="polite" className="text-sm text-slate-400">
          {showTrash
            ? `${deletedStudents.length} sinh viên đã xóa`
            : `${filteredStudents.length} / ${students.length} sinh viên`}
        </p>
      </div>

      {showTrash ? (
        <>
          {trashError && (
            <p
              className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-300"
              role="alert"
            >
              {trashError}
            </p>
          )}
          {trashLoading ? (
            <Card className="px-6 py-14 text-center" role="status">
              <p className="text-sm text-slate-400">Đang tải thùng rác...</p>
            </Card>
          ) : deletedStudents.length === 0 ? (
            <Card className="px-6 py-14 text-center" role="status">
              <h3 className="text-base font-semibold text-slate-100">
                Thùng rác trống
              </h3>
            </Card>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-800 text-left">
                  <thead className="bg-slate-900/90">
                    <tr>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Mã sinh viên</th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Họ tên</th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Email</th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {deletedStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-800/40">
                        <td className="whitespace-nowrap px-5 py-4 font-mono text-sm text-slate-400">{student.studentCode}</td>
                        <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-100">{student.fullName}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">{student.email}</td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <div className="flex gap-2">
                            <button
                              className="rounded-lg border border-emerald-400/20 px-3 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-400/10"
                              onClick={() => void handleRestoreStudent(student)}
                              type="button"
                            >
                              Khôi phục
                            </button>
                            <button
                              className="rounded-lg border border-rose-400/20 px-3 py-2 text-sm font-medium text-rose-300 hover:bg-rose-400/10"
                              onClick={() => void handlePermanentDelete(student)}
                              type="button"
                            >
                              Xóa vĩnh viễn
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : isLoading ? (
        <Card className="px-6 py-14 text-center" role="status">
          <p className="text-sm text-slate-400">Đang tải danh sách sinh viên...</p>
        </Card>
      ) : filteredStudents.length > 0 || students.length === 0 ? (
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
