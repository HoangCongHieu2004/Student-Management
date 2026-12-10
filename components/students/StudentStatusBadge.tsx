import { getStudentStatusLabel } from "@/lib/student-status";
import type { StudentStatus } from "@/types/student";

interface StudentStatusBadgeProps {
  status: StudentStatus;
}

const statusClasses: Record<StudentStatus, string> = {
  studying: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
  graduated: "border-indigo-500/20 bg-indigo-500/10 text-indigo-300",
  suspended: "border-amber-500/20 bg-amber-500/10 text-amber-300",
};

export default function StudentStatusBadge({
  status,
}: StudentStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses[status]}`}
    >
      {getStudentStatusLabel(status)}
    </span>
  );
}
