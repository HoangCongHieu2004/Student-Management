
"use client";

import { useEffect, useRef, useState } from "react";
import type { Student } from "@/types/student";

interface DeleteStudentDialogProps {
  student: Student;
  onCancel: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export default function DeleteStudentDialog({
  student,
  onCancel,
  onConfirm,
}: DeleteStudentDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const previouslyFocusedElement = document.activeElement;
    cancelButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isDeleting) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocusedElement instanceof HTMLElement) {
        previouslyFocusedElement.focus();
      }
    };
  }, [isDeleting, onCancel]);

  async function handleConfirm() {
    if (isDeleting) {
      return;
    }

    setError(null);
    setIsDeleting(true);

    try {
      await onConfirm(student.id);
      onCancel();
    } catch (caughtError: unknown) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Không thể xóa sinh viên.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-8 backdrop-blur-sm">
      <section
        aria-describedby="delete-student-description"
        aria-labelledby="delete-student-title"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/15"
        role="dialog"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-red-200 bg-red-50 text-xl font-semibold text-red-600"
          >
            !
          </span>

          <div>
            <h2
              className="text-lg font-semibold text-slate-800"
              id="delete-student-title"
            >
              Xác nhận xóa sinh viên
            </h2>

            <p
              className="mt-2 text-sm leading-6 text-slate-600"
              id="delete-student-description"
            >
              Bạn có chắc chắn muốn xóa sinh viên{" "}
              <span className="font-semibold text-slate-800">
                {student.fullName}
              </span>
              ? Hồ sơ sẽ được chuyển vào thùng rác.
            </p>
          </div>
        </div>

        {error && (
          <p
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="mt-7 flex justify-end gap-3">
          <button
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDeleting}
            onClick={onCancel}
            ref={cancelButtonRef}
            type="button"
          >
            Hủy
          </button>

          <button
            className="rounded-xl border border-red-600 bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-red-700 hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDeleting}
            onClick={handleConfirm}
            type="button"
          >
            {isDeleting ? "Đang xóa..." : "Xác nhận xóa"}
          </button>
        </div>
      </section>
    </div>
  );
}
