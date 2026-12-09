import type { StudentStatus } from "@/types/student";

const studentStatusLabels: Record<StudentStatus, string> = {
  studying: "Đang học",
  graduated: "Đã tốt nghiệp",
  suspended: "Tạm ngưng",
};

export function getStudentStatusLabel(status: StudentStatus): string {
  return studentStatusLabels[status];
}
