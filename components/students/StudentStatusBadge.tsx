
import { getStudentStatusLabel } from "@/lib/student-status";
import type { StudentStatus } from "@/types/student";

interface StudentStatusBadgeProps {
  status: StudentStatus;
}

const statusClasses: Record<StudentStatus, string> = {
  studying: "border-emerald-200 bg-emerald-50 text-emerald-700",
  graduated: "border-indigo-200 bg-indigo-50 text-indigo-700",
  suspended: "border-amber-200 bg-amber-50 text-amber-700",
};

export default function StudentStatusBadge({
  status,
}: StudentStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses[status]}`}
    >
      <span
        aria-hidden="true"
        className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
          status === "studying"
            ? "bg-emerald-500"
            : status === "graduated"
              ? "bg-indigo-500"
              : "bg-amber-500"
        }`}
      />
      {getStudentStatusLabel(status)}
    </span>
  );
}
