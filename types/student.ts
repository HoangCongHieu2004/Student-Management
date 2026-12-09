export type Gender = "Nam" | "Nữ" | "Khác";

export type StudentStatus = "studying" | "graduated" | "suspended";

export interface Student {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender;
  address: string;
  status: StudentStatus;
  avatarUrl: string | null;
}

export type CreateStudentInput = Omit<Student, "id" | "avatarUrl">;