
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm, useWatch } from "react-hook-form";
import StudentAvatar from "@/components/students/StudentAvatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useToast } from "@/contexts/toast-context";
import {
  studentSchema,
  type StudentFormValues,
} from "@/schemas/student.schema";
import {
  cleanupUnlinkedStudentAvatar,
  deleteStudentAvatar,
  uploadStudentAvatar,
  validateStudentAvatarFile,
  type UploadedStudentAvatar,
} from "@/services/cloudinary.service";
import { createStudent, updateStudent } from "@/services/student.service";
import type {
  Student,
  StudentAvatarData,
} from "@/types/student";

type PendingAvatarCleanup =
  | { kind: "uploaded"; avatar: UploadedStudentAvatar }
  | { kind: "stored"; publicId: string };

interface StudentFormProps {
  student?: Student;
}

export default function StudentForm({ student }: StudentFormProps) {
  const router = useRouter();
  const showToast = useToast();

  const {
    register,
    handleSubmit: handleFormSubmit,
    control,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: yupResolver(studentSchema),
    defaultValues: {
      studentCode: student?.studentCode ?? "",
      fullName: student?.fullName ?? "",
      email: student?.email ?? "",
      phone: student?.phone ?? "",
      dateOfBirth: student?.dateOfBirth ?? "",
      gender: student?.gender ?? "Nam",
      address: student?.address ?? "",
      status: student?.status ?? "studying",
    },
  });

  const watchedFullName = useWatch({
    control,
    name: "fullName",
  });

  const [currentAvatar, setCurrentAvatar] = useState<StudentAvatarData>(() => ({
    avatarUrl: student?.avatarUrl ?? null,
    avatarPublicId: student?.avatarPublicId ?? null,
  }));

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

  async function handleSubmit(values: StudentFormValues): Promise<void> {
    if (submitLockRef.current || pendingAvatarCleanup) {
      return;
    }

    setSubmitError(null);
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
            values,
            avatarData ?? (removeCurrentAvatar ? null : undefined),
          );
        } else {
          savedStudent = await createStudent(values, avatarData);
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
            setPendingAvatarCleanup({
              kind: "uploaded",
              avatar: uploadedAvatar,
            });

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

  const inputClassName =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

  const selectClassName =
    "w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

  const labelClassName =
    "mb-2 block text-sm font-medium text-slate-700";

  const errorClassName = "mt-2 text-sm text-red-600";

  return (
    <form
      className="max-w-4xl space-y-5"
      noValidate
      onSubmit={handleFormSubmit(handleSubmit)}
    >
      <fieldset
        className="space-y-5"
        disabled={isSubmitting || pendingAvatarCleanup !== null}
      >
        {/* Avatar */}
        <Card className="p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-800">
              Ảnh đại diện
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Tùy chọn; ảnh chỉ được tải lên khi lưu hồ sơ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <StudentAvatar
              fullName={watchedFullName ?? ""}
              avatarUrl={
                previewUrl ??
                (removeCurrentAvatar ? null : currentAvatar.avatarUrl)
              }
              variant="form"
            />

            <div className="min-w-0 flex-1">
              <label
                className="block text-sm font-medium text-slate-700"
                htmlFor="student-avatar"
              >
                Chọn ảnh
              </label>

              <input
                ref={avatarInputRef}
                accept="image/jpeg,image/png,image/webp"
                aria-describedby={
                  avatarError ? "student-avatar-error" : undefined
                }
                aria-invalid={Boolean(avatarError)}
                className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100 disabled:opacity-50"
                disabled={isSubmitting}
                id="student-avatar"
                name="avatar"
                onChange={handleAvatarChange}
                type="file"
              />

              <p className="mt-2 text-xs text-slate-500">
                JPG, JPEG, PNG hoặc WebP; dung lượng tối đa 5 MB.
              </p>

              {isUploading && (
                <p className="mt-2 text-sm text-indigo-600" role="status">
                  Đang tải ảnh lên Cloudinary...
                </p>
              )}

              {avatarError && (
                <p
                  className={errorClassName}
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

        {/* Student information */}
        <Card className="space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-800">
              Thông tin sinh viên
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Các trường có dấu * là bắt buộc.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Student code */}
            <div>
              <label className={labelClassName} htmlFor="student-code">
                Mã sinh viên <span className="text-red-600">*</span>
              </label>

              <input
                {...register("studentCode")}
                autoComplete="off"
                className={inputClassName}
                disabled={isSubmitting}
                id="student-code"
                placeholder="Nhập mã sinh viên"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.studentCode)}
                aria-describedby={
                  errors.studentCode ? "student-code-error" : undefined
                }
              />

              {errors.studentCode && (
                <p className={errorClassName} id="student-code-error" role="alert">
                  {errors.studentCode.message}
                </p>
              )}
            </div>

            {/* Full name */}
            <div>
              <label className={labelClassName} htmlFor="student-full-name">
                Họ và tên <span className="text-red-600">*</span>
              </label>

              <input
                {...register("fullName")}
                autoComplete="name"
                className={inputClassName}
                disabled={isSubmitting}
                id="student-full-name"
                placeholder="Nhập họ và tên"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? "student-full-name-error" : undefined
                }
              />

              {errors.fullName && (
                <p
                  className={errorClassName}
                  id="student-full-name-error"
                  role="alert"
                >
                  {errors.fullName.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className={labelClassName} htmlFor="student-email">
                Email <span className="text-red-600">*</span>
              </label>

              <input
                {...register("email")}
                autoComplete="email"
                className={inputClassName}
                disabled={isSubmitting}
                id="student-email"
                placeholder="Nhập email"
                type="email"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "student-email-error" : undefined
                }
              />

              {errors.email && (
                <p className={errorClassName} id="student-email-error" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className={labelClassName} htmlFor="student-phone">
                Số điện thoại <span className="text-red-600">*</span>
              </label>

              <input
                {...register("phone")}
                autoComplete="tel"
                className={inputClassName}
                disabled={isSubmitting}
                id="student-phone"
                placeholder="Nhập số điện thoại"
                type="tel"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "student-phone-error" : undefined
                }
              />

              {errors.phone && (
                <p className={errorClassName} id="student-phone-error" role="alert">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Date of birth */}
            <div>
              <label
                className={labelClassName}
                htmlFor="student-date-of-birth"
              >
                Ngày sinh <span className="text-red-600">*</span>
              </label>

              <input
                {...register("dateOfBirth")}
                className={inputClassName}
                disabled={isSubmitting}
                id="student-date-of-birth"
                type="date"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.dateOfBirth)}
                aria-describedby={
                  errors.dateOfBirth
                    ? "student-date-of-birth-error"
                    : undefined
                }
              />

              {errors.dateOfBirth && (
                <p
                  className={errorClassName}
                  id="student-date-of-birth-error"
                  role="alert"
                >
                  {errors.dateOfBirth.message}
                </p>
              )}
            </div>

            {/* Gender */}
            <div>
              <label className={labelClassName} htmlFor="student-gender">
                Giới tính <span className="text-red-600">*</span>
              </label>

              <select
                {...register("gender")}
                className={selectClassName}
                disabled={isSubmitting}
                id="student-gender"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.gender)}
                aria-describedby={
                  errors.gender ? "student-gender-error" : undefined
                }
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>

              {errors.gender && (
                <p className={errorClassName} id="student-gender-error" role="alert">
                  {errors.gender.message}
                </p>
              )}
            </div>

            {/* Address */}
            <div>
              <label className={labelClassName} htmlFor="student-address">
                Địa chỉ <span className="text-red-600">*</span>
              </label>

              <input
                {...register("address")}
                autoComplete="street-address"
                className={inputClassName}
                disabled={isSubmitting}
                id="student-address"
                placeholder="Nhập địa chỉ"
                type="text"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={
                  errors.address ? "student-address-error" : undefined
                }
              />

              {errors.address && (
                <p className={errorClassName} id="student-address-error" role="alert">
                  {errors.address.message}
                </p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className={labelClassName} htmlFor="student-status">
                Trạng thái <span className="text-red-600">*</span>
              </label>

              <select
                {...register("status")}
                className={selectClassName}
                disabled={isSubmitting}
                id="student-status"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.status)}
                aria-describedby={
                  errors.status ? "student-status-error" : undefined
                }
              >
                <option value="studying">Đang học</option>
                <option value="graduated">Đã tốt nghiệp</option>
                <option value="suspended">Tạm ngưng</option>
              </select>

              {errors.status && (
                <p className={errorClassName} id="student-status-error" role="alert">
                  {errors.status.message}
                </p>
              )}
            </div>
          </div>
        </Card>
      </fieldset>

      {/* Submit error */}
      {submitError && (
        <p
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {submitError}
        </p>
      )}

      {/* Avatar cleanup */}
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

      {/* Form actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Link
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          href={
            student
              ? `/dashboard/students/${student.id}`
              : "/dashboard/students"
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
