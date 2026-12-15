export type Gender = "Nam" | "Nữ" | "Khác";

export type StudentStatus = "studying" | "graduated" | "suspended";

export interface Student {
  id: string;
  userId?: string;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender;
  address: string;
  status: StudentStatus;
  avatarUrl: string | null;
  avatarPublicId: string | null;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type StudentAvatarData = Pick<Student, "avatarUrl" | "avatarPublicId">;

export type CreateStudentInput = Omit<
  Student,
  | "id"
  | "userId"
  | "avatarUrl"
  | "avatarPublicId"
  | "isDeleted"
  | "deletedAt"
  | "createdAt"
  | "updatedAt"
>;