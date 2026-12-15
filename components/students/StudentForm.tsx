"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import StudentAvatar from "@/components/students/StudentAvatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useToast } from "@/contexts/toast-context";
import {
  cleanupUnlinkedStudentAvatar,
  deleteStudentAvatar,
  uploadStudentAvatar,
  validateStudentAvatarFile,
  type UploadedStudentAvatar,
} from "@/services/cloudinary.service";
import { createStudent, updateStudent } from "@/services/student.service";
import type {
  CreateStudentInput,
  Gender,
  Student,
  StudentAvatarData,
  StudentStatus,
} from "@/types/student";

type FormErrors = Partial<Record<keyof CreateStudentInput, string>>;
type PendingAvatarCleanup =
  | { kind: "uploaded"; avatar: UploadedStudentAvatar }
  | { kind: "stored"; publicId: string };

interface StudentFormProps {
  student?: Student;
}

export default function StudentForm({ student }: StudentFormProps) {
  const router = useRouter();
  const showToast = useToast();
  const [currentAvatar, setCurrentAvatar] = useState<StudentAvatarData>(() => ({
    avatarUrl: student?.avatarUrl ?? null,
    avatarPublicId: student?.avatarPublicId ?? null,
  }));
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
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(
    null,
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeCurrentAvatar, setRemoveCurrentAvatar] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [pendingAvatarCleanup, setPendingAvatarCleanup] =
    useState<PendingAvatarCleanup | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const submitLockRef = useRef(false);

  useEffect(() => {
    if (!previewUrl) {
      return;
    }

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const fileError = validateStudentAvatarFile(file);
    if (fileError) {
      setSelectedAvatarFile(null);
      setPreviewUrl(null);
      setRemoveCurrentAvatar(false);
      setAvatarError(fileError);
      event.target.value = "";
      return;
    }

    try {
      const nextPreviewUrl = URL.createObjectURL(file);
      setSelectedAvatarFile(file);
      setPreviewUrl(nextPreviewUrl);
      setRemoveCurrentAvatar(false);
      setAvatarError(null);
    } catch {
      setAvatarError("Không thể tạo ảnh xem trước.");
    }
  }

  function handleRemoveAvatar() {
    setAvatarError(null);
    if (selectedAvatarFile) {
      setSelectedAvatarFile(null);
      setPreviewUrl(null);
      setRemoveCurrentAvatar(false);
      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
      return;
    }

    setRemoveCurrentAvatar(true);
  }

  async function retryAvatarCleanup() {
    if (!pendingAvatarCleanup || submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      if (pendingAvatarCleanup.kind === "uploaded") {
        await cleanupUnlinkedStudentAvatar(pendingAvatarCleanup.avatar);
      } else {
        await deleteStudentAvatar(
          pendingAvatarCleanup.publicId,
          student?.id,
        );
      }

      const completedCleanup = pendingAvatarCleanup;
      setPendingAvatarCleanup(null);
      showToast(
        completedCleanup.kind === "stored"
          ? "Ảnh cũ đã được dọn. Thông tin sinh viên đã được lưu."
          : "Đã dọn ảnh tải lên chưa được liên kết.",
      );
      if (student && completedCleanup.kind === "stored") {
        router.replace(`/dashboard/students/${student.id}`);
      }
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error
          ? `Chưa thể dọn ảnh trên Cloudinary: ${error.message}`
          : "Chưa thể dọn ảnh trên Cloudinary. Vui lòng thử lại.",
      );
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLockRef.current || pendingAvatarCleanup) {
      return;
    }
    setSubmitError(null);

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    let uploadedAvatar: UploadedStudentAvatar | null = null;

    try {
      if (selectedAvatarFile) {
        setIsUploading(true);
        try {
          uploadedAvatar = await uploadStudentAvatar(selectedAvatarFile);
        } finally {
          setIsUploading(false);
        }
      }

      const avatarData: StudentAvatarData | undefined = uploadedAvatar
        ? {
            avatarUrl: uploadedAvatar.avatarUrl,
            avatarPublicId: uploadedAvatar.avatarPublicId,
          }
        : undefined;

      let savedStudent: Student;
      try {
        if (student) {
          savedStudent = await updateStudent(
            student.id,
            formData,
            avatarData ?? (removeCurrentAvatar ? null : undefined),
          );
        } else {
          savedStudent = await createStudent(formData, avatarData);
        }
      } catch (error: unknown) {
        let message =
          error instanceof Error
            ? error.message
            : student
              ? "Không thể cập nhật sinh viên."
              : "Không thể thêm sinh viên.";

        if (uploadedAvatar) {
          try {
            await cleanupUnlinkedStudentAvatar(uploadedAvatar);
          } catch {
            setPendingAvatarCleanup({ kind: "uploaded", avatar: uploadedAvatar });
            message +=
              " Không thể dọn ảnh mới chưa được liên kết. Có thể thử dọn lại bên dưới.";
          }
        }

        setSubmitError(message);
        showToast(message, "error");
        return;
      }

      if (student) {
        const previousPublicId = currentAvatar.avatarPublicId;
        setCurrentAvatar({
          avatarUrl: savedStudent.avatarUrl,
          avatarPublicId: savedStudent.avatarPublicId,
        });

        if (
          previousPublicId &&
          previousPublicId !== savedStudent.avatarPublicId
        ) {
          setSelectedAvatarFile(null);
          setPreviewUrl(null);
          setRemoveCurrentAvatar(false);
          if (avatarInputRef.current) {
            avatarInputRef.current.value = "";
          }

          try {
            await deleteStudentAvatar(previousPublicId, student.id);
          } catch {
            setPendingAvatarCleanup({
              kind: "stored",
              publicId: previousPublicId,
            });
            setSubmitError(
              savedStudent.avatarPublicId
                ? "Thông tin và ảnh mới đã được lưu, nhưng ảnh Cloudinary cũ chưa được dọn. Có thể thử dọn lại bên dưới."
                : "Ảnh đã được gỡ khỏi hồ sơ, nhưng tài nguyên Cloudinary chưa được xóa. Có thể thử dọn lại bên dưới.",
            );
            showToast(
              "Thông tin đã lưu, nhưng ảnh Cloudinary cũ chưa được dọn.",
              "warning",
            );
            return;
          }
        }
      }

      showToast(
        student
          ? "Đã cập nhật thông tin sinh viên."
          : "Đã thêm sinh viên mới.",
      );
      router.replace(
        student ? `/dashboard/students/${student.id}` : "/dashboard/students",
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : student
            ? "Không thể cập nhật sinh viên."
            : "Không thể thêm sinh viên.";
      setSubmitError(message);
      showToast(message, "error");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
      setIsUploading(false);
    }
  }

  return (
    <form
      className="max-w-4xl space-y-5"
      noValidate
      onSubmit={handleSubmit}
    >
      <fieldset
        className="space-y-5"
        disabled={isSubmitting || pendingAvatarCleanup !== null}
      >
        <Card className="p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-100">
              Ảnh đại diện
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Tùy chọn; ảnh chỉ được tải lên khi lưu hồ sơ.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <StudentAvatar
              fullName={formData.fullName}
              avatarUrl={
                previewUrl ??
                (removeCurrentAvatar ? null : currentAvatar.avatarUrl)
              }
              variant="form"
            />
            <div className="min-w-0 flex-1">
              <label
                className="block text-sm font-medium text-slate-300"
                htmlFor="student-avatar"
              >
                Chọn ảnh
              </label>
              <input
                ref={avatarInputRef}
                accept="image/jpeg,image/png,image/webp"
                aria-describedby={avatarError ? "student-avatar-error" : undefined}
                aria-invalid={Boolean(avatarError)}
                className="mt-2 block w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-500/15 file:px-4 file:py-2 file:font-medium file:text-indigo-200 hover:file:bg-indigo-500/25 disabled:opacity-50"
                disabled={isSubmitting}
                id="student-avatar"
                name="avatar"
                onChange={handleAvatarChange}
                type="file"
              />
              <p className="mt-2 text-xs text-slate-400">
                JPG, JPEG, PNG hoặc WebP; dung lượng tối đa 5 MB.
              </p>
              {isUploading && (
                <p className="mt-2 text-sm text-indigo-300" role="status">
                  Đang tải ảnh lên Cloudinary...
                </p>
              )}
              {avatarError && (
                <p
                  className="mt-2 text-sm text-rose-300"
                  id="student-avatar-error"
                  role="alert"
                >
                  {avatarError}
                </p>
              )}
            </div>
            {(selectedAvatarFile ||
              (currentAvatar.avatarUrl && !removeCurrentAvatar)) && (
              <Button
                disabled={isSubmitting}
                onClick={handleRemoveAvatar}
                size="sm"
                type="button"
                variant="danger"
              >
                {selectedAvatarFile ? "Bỏ ảnh đã chọn" : "Xóa ảnh đại diện"}
              </Button>
            )}
          </div>
        </Card>

        <Card className="space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Thông tin sinh viên
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Các trường có dấu * là bắt buộc.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          htmlFor="student-code"
        >
          Mã sinh viên <span className="text-rose-300">*</span>
        </label>
        <input
          autoComplete="off"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          disabled={isSubmitting}
          id="student-code"
          name="studentCode"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              studentCode: event.target.value,
            }))
          }
          placeholder="Nhập mã sinh viên"
          required
          aria-required="true"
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
          Họ và tên <span className="text-rose-300">*</span>
        </label>
        <input
          autoComplete="name"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          disabled={isSubmitting}
          id="student-full-name"
          name="fullName"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              fullName: event.target.value,
            }))
          }
          placeholder="Nhập họ và tên"
          required
          aria-required="true"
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
          Email <span className="text-rose-300">*</span>
        </label>
        <input
          autoComplete="email"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          disabled={isSubmitting}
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
          required
          aria-required="true"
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
          Số điện thoại <span className="text-rose-300">*</span>
        </label>
        <input
          autoComplete="tel"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          disabled={isSubmitting}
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
          required
          aria-required="true"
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
          Ngày sinh <span className="text-rose-300">*</span>
        </label>
        <input
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          disabled={isSubmitting}
          id="student-date-of-birth"
          name="dateOfBirth"
          onChange={(event) =>
            setFormData((prev) => ({
              ...prev,
              dateOfBirth: event.target.value,
            }))
          }
          type="date"
          required
          aria-required="true"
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
          Giới tính <span className="text-rose-300">*</span>
        </label>
        <select
          className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          disabled={isSubmitting}
          id="student-gender"
          name="gender"
          required
          aria-required="true"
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
          Địa chỉ <span className="text-rose-300">*</span>
        </label>
        <input
          autoComplete="street-address"
          className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          disabled={isSubmitting}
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
          required
          aria-required="true"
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
          Trạng thái <span className="text-rose-300">*</span>
        </label>
        <select
          className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-400/10"
          disabled={isSubmitting}
          id="student-status"
          name="status"
          required
          aria-required="true"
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
          </div>
        </Card>
      </fieldset>
      {submitError && (
        <p
          className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
          role="alert"
        >
          {submitError}
        </p>
      )}
      {pendingAvatarCleanup && (
        <Button
          className="w-full"
          disabled={isSubmitting}
          onClick={retryAvatarCleanup}
          type="button"
          variant="danger"
        >
          {isSubmitting ? "Đang dọn ảnh..." : "Thử dọn ảnh Cloudinary"}
        </Button>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
      <Link
        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-4 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        href={
          student ? `/dashboard/students/${student.id}` : "/dashboard/students"
        }
      >
        Hủy
      </Link>
      <Button
        disabled={isSubmitting || pendingAvatarCleanup !== null}
        loading={isSubmitting}
        size="md"
        type="submit"
        variant="primary"
      >
        {isUploading
          ? "Đang tải ảnh lên..."
          : isSubmitting
            ? "Đang lưu..."
            : student
              ? "Lưu thay đổi"
              : "Thêm sinh viên"}
      </Button>
      </div>
    </form>
  );
}