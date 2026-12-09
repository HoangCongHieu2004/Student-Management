"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  createStudent,
  updateStudent,
} from "@/services/student.service";
import type {
  CreateStudentInput,
  Gender,
  Student,
  StudentStatus,
} from "@/types/student";

type FormErrors = Partial<Record<keyof CreateStudentInput, string>>;

interface StudentFormProps {
  student?: Student;
}

export default function StudentForm({ student }: StudentFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<CreateStudentInput>(() => ({
    studentCode: student?.studentCode ?? "",
    fullName: student?.fullName ?? "",
    email: student?.email ?? "",
    phone: student?.phone ?? "",
    dateOfBirth: student?.dateOfBirth ?? "",
    gender: student?.gender ?? "Nam",
    address: student?.address ?? "",
    status: student?.status ?? "studying",
  }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  function validateForm(): FormErrors {
    const newErrors: FormErrors = {};

    if (!formData.studentCode.trim()) {
      newErrors.studentCode = "Vui lòng nhập mã sinh viên.";
    }

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Vui lòng nhập họ và tên.";
    }

    const email = formData.email.trim();
    if (!email) {
      newErrors.email = "Vui lòng nhập email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Vui lòng nhập email hợp lệ.";
    }

    const phone = formData.phone.trim();
    if (!phone) {
      newErrors.phone = "Vui lòng nhập số điện thoại.";
    } else if (!/^0\d{9}$/.test(phone)) {
      newErrors.phone =
        "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.";
    }

    if (!formData.dateOfBirth.trim()) {
      newErrors.dateOfBirth = "Vui lòng nhập ngày sinh.";
    }

    if (!(["Nam", "Nữ", "Khác"] as const).includes(formData.gender)) {
      newErrors.gender = "Vui lòng chọn giới tính hợp lệ.";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Vui lòng nhập địa chỉ.";
    }

    if (
      !(["studying", "graduated", "suspended"] as const).includes(
        formData.status,
      )
    ) {
      newErrors.status = "Vui lòng chọn trạng thái hợp lệ.";
    }

    return newErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      if (student) {
        updateStudent(student.id, formData);
        router.replace(`/dashboard/students/${student.id}`);
      } else {
        createStudent(formData);
        router.replace("/dashboard/students");
      }
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : student
            ? "Không thể cập nhật sinh viên."
            : "Không thể thêm sinh viên.",
      );
    }
  }

  return (
    <form
      className="max-w-xl space-y-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl shadow-black/10"
      noValidate
      onSubmit={handleSubmit}
    >
      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-code"
        >
          Mã sinh viên
        </label>
        <input
          autoComplete="off"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          id="student-code"
          name="studentCode"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              studentCode: event.target.value,
            }))
          }
          placeholder="Nhập mã sinh viên"
          aria-invalid={Boolean(errors.studentCode)}
          aria-describedby={
            errors.studentCode ? "student-code-error" : undefined
          }
          value={formData.studentCode}
        />
        {errors.studentCode && (
          <p
            className="mt-2 text-sm text-rose-300"
            id="student-code-error"
            role="alert"
          >
            {errors.studentCode}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-full-name"
        >
          Họ và tên
        </label>
        <input
          autoComplete="name"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          id="student-full-name"
          name="fullName"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              fullName: event.target.value,
            }))
          }
          placeholder="Nhập họ và tên"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={
            errors.fullName ? "student-full-name-error" : undefined
          }
          value={formData.fullName}
        />
        {errors.fullName && (
          <p
            className="mt-2 text-sm text-rose-300"
            id="student-full-name-error"
            role="alert"
          >
            {errors.fullName}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-email"
        >
          Email
        </label>
        <input
          autoComplete="email"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          id="student-email"
          name="email"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              email: event.target.value,
            }))
          }
          placeholder="Nhập email"
          type="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "student-email-error" : undefined}
          value={formData.email}
        />
        {errors.email && (
          <p
            className="mt-2 text-sm text-rose-300"
            id="student-email-error"
            role="alert"
          >
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-phone"
        >
          Số điện thoại
        </label>
        <input
          autoComplete="tel"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          id="student-phone"
          name="phone"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              phone: event.target.value,
            }))
          }
          placeholder="Nhập số điện thoại"
          type="tel"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "student-phone-error" : undefined}
          value={formData.phone}
        />
        {errors.phone && (
          <p
            className="mt-2 text-sm text-rose-300"
            id="student-phone-error"
            role="alert"
          >
            {errors.phone}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-date-of-birth"
        >
          Ngày sinh
        </label>
        <input
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          id="student-date-of-birth"
          name="dateOfBirth"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              dateOfBirth: event.target.value,
            }))
          }
          type="date"
          aria-invalid={Boolean(errors.dateOfBirth)}
          aria-describedby={
            errors.dateOfBirth ? "student-date-of-birth-error" : undefined
          }
          value={formData.dateOfBirth}
        />
        {errors.dateOfBirth && (
          <p
            className="mt-2 text-sm text-rose-300"
            id="student-date-of-birth-error"
            role="alert"
          >
            {errors.dateOfBirth}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-gender"
        >
          Giới tính
        </label>
        <select
          className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          id="student-gender"
          name="gender"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              gender: event.target.value as Gender,
            }))
          }
          value={formData.gender}
          aria-invalid={Boolean(errors.gender)}
          aria-describedby={errors.gender ? "student-gender-error" : undefined}
        >
          <option value="Nam">Nam</option>
          <option value="Nữ">Nữ</option>
          <option value="Khác">Khác</option>
        </select>
        {errors.gender && (
          <p
            className="mt-2 text-sm text-rose-300"
            id="student-gender-error"
            role="alert"
          >
            {errors.gender}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-address"
        >
          Địa chỉ
        </label>
        <input
          autoComplete="street-address"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          id="student-address"
          name="address"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              address: event.target.value,
            }))
          }
          placeholder="Nhập địa chỉ"
          type="text"
          aria-invalid={Boolean(errors.address)}
          aria-describedby={errors.address ? "student-address-error" : undefined}
          value={formData.address}
        />
        {errors.address && (
          <p
            className="mt-2 text-sm text-rose-300"
            id="student-address-error"
            role="alert"
          >
            {errors.address}
          </p>
        )}
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-status"
        >
          Trạng thái
        </label>
        <select
          className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          id="student-status"
          name="status"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              status: event.target.value as StudentStatus,
            }))
          }
          value={formData.status}
          aria-invalid={Boolean(errors.status)}
          aria-describedby={errors.status ? "student-status-error" : undefined}
        >
          <option value="studying">Đang học</option>
          <option value="graduated">Đã tốt nghiệp</option>
          <option value="suspended">Tạm ngưng</option>
        </select>
        {errors.status && (
          <p
            className="mt-2 text-sm text-rose-300"
            id="student-status-error"
            role="alert"
          >
            {errors.status}
          </p>
        )}
      </div>

      {submitError && (
        <p
          className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          role="alert"
        >
          {submitError}
        </p>
      )}

      <button
        className="w-full rounded-xl bg-indigo-500 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 focus:ring-offset-slate-900"
        type="submit"
      >
        {student ? "Lưu thay đổi" : "Thêm sinh viên"}
      </button>
    </form>
  );
}