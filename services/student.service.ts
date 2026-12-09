import { mockStudents } from "../lib/mock-student";
import type {
  CreateStudentInput,
  Student,
  StudentAvatarData,
} from "../types/student";

export type StudentsChangeListener = () => void;

const studentsChangeListeners = new Set<StudentsChangeListener>();

export function subscribeToStudentsChanges(
  listener: StudentsChangeListener,
): () => void {
  studentsChangeListeners.add(listener);
  return () => {
    studentsChangeListeners.delete(listener);
  };
}

function notifyStudentsChanged(): void {
  for (const listener of [...studentsChangeListeners]) {
    listener();
  }
}

export function getStudents(): Student[] {
  return mockStudents;
}

export function getStudentById(id: string): Student | undefined {
  return mockStudents.find((student) => student.id === id);
}

export function createStudent(
  input: CreateStudentInput,
  avatar: StudentAvatarData = { avatarUrl: null, avatarPublicId: null },
): Student {
  const normalizedCode = input.studentCode.trim().toUpperCase();
  if (
    mockStudents.some(
      (student) =>
        student.studentCode.trim().toUpperCase() === normalizedCode,
    )
  ) {
    throw new Error("Mã sinh viên đã tồn tại.");
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  if (
    mockStudents.some(
      (student) => student.email.trim().toLowerCase() === normalizedEmail,
    )
  ) {
    throw new Error("Email đã tồn tại.");
  }

  let nextId = mockStudents.reduce((highestId, student) => {
    const numericId = Number(student.id);
    return Number.isSafeInteger(numericId) && numericId > highestId
      ? numericId
      : highestId;
  }, 0) + 1;

  while (mockStudents.some((student) => student.id === String(nextId))) {
    nextId += 1;
  }

  const student: Student = {
    ...input,
    studentCode: normalizedCode,
    email: normalizedEmail,
    id: String(nextId),
    avatarUrl: avatar.avatarUrl,
    avatarPublicId: avatar.avatarPublicId,
  };

  mockStudents.push(student);
  notifyStudentsChanged();
  return student;
}

export function updateStudent(
  id: string,
  input: CreateStudentInput,
  avatar?: StudentAvatarData | null,
): Student {
  const studentIndex = mockStudents.findIndex((student) => student.id === id);

  if (studentIndex === -1) {
    throw new Error("Không tìm thấy sinh viên.");
  }

  const normalizedCode = input.studentCode.trim().toUpperCase();
  if (
    mockStudents.some(
      (student) =>
        student.id !== id &&
        student.studentCode.trim().toUpperCase() === normalizedCode,
    )
  ) {
    throw new Error("Mã sinh viên đã tồn tại.");
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  if (
    mockStudents.some(
      (student) =>
        student.id !== id &&
        student.email.trim().toLowerCase() === normalizedEmail,
    )
  ) {
    throw new Error("Email đã tồn tại.");
  }

  const currentStudent = mockStudents[studentIndex];
  const updatedStudent: Student = {
    ...currentStudent,
    ...input,
    studentCode: normalizedCode,
    email: normalizedEmail,
    id: currentStudent.id,
    avatarUrl:
      avatar === undefined ? currentStudent.avatarUrl : avatar?.avatarUrl ?? null,
    avatarPublicId:
      avatar === undefined
        ? currentStudent.avatarPublicId
        : avatar?.avatarPublicId ?? null,
  };

  mockStudents[studentIndex] = updatedStudent;
  notifyStudentsChanged();
  return updatedStudent;
}

export function deleteStudent(id: string): Student {
  const studentIndex = mockStudents.findIndex((student) => student.id === id);

  if (studentIndex === -1) {
    throw new Error("Không tìm thấy sinh viên.");
  }

  const deletedStudent = mockStudents[studentIndex];
  mockStudents.splice(studentIndex, 1);
  notifyStudentsChanged();
  return deletedStudent;
}
