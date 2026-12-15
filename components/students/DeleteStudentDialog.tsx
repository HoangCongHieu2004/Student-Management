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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-8 backdrop-blur-sm">
      <section
        aria-describedby="delete-student-description"
        aria-labelledby="delete-student-title"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl shadow-black/40"
        role="dialog"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-rose-400/20 bg-rose-400/10 text-lg font-semibold text-rose-300"
          >
            !
          </span>
          <div>
            <h2
              className="text-lg font-semibold text-slate-100"
              id="delete-student-title"
            >
              Xác nhận xóa sinh viên
            </h2>
            <p
              className="mt-2 text-sm leading-6 text-slate-400"
              id="delete-student-description"
            >
              Bạn có chắc chắn muốn xóa sinh viên{" "}
              <span className="font-medium text-slate-200">
                {student.fullName}
              </span>
              ? Hồ sơ sẽ được chuyển vào thùng rác.
            </p>
          </div>
        </div>

        {error && (
          <p
            className="mt-5 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-300"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="mt-7 flex justify-end gap-3">
          <button
            className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300"
            disabled={isDeleting}
            onClick={onCancel}
            ref={cancelButtonRef}
            type="button"
          >
            {isDeleting ? "Đang xử lý..." : "Hủy"}
          </button>
          <button
            className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-200 transition hover:border-rose-400/50 hover:bg-rose-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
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
