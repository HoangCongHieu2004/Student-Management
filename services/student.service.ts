import { mockStudents } from "../lib/mock-student";
import type { CreateStudentInput, Student } from "../types/student";

export function getStudents(): Student[] {
  return mockStudents;
}

export function getStudentById(id: string): Student | undefined {
  return mockStudents.find((student) => student.id === id);
}

export function createStudent(input: CreateStudentInput): Student {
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
    avatarUrl: null,
  };

  mockStudents.push(student);
  return student;
}

export function updateStudent(
  id: string,
  input: CreateStudentInput,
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
    avatarUrl: currentStudent.avatarUrl,
  };

  mockStudents[studentIndex] = updatedStudent;
  return updatedStudent;
}

export function deleteStudent(id: string): Student {
  const studentIndex = mockStudents.findIndex((student) => student.id === id);

  if (studentIndex === -1) {
    throw new Error("Không tìm thấy sinh viên.");
  }

  const deletedStudent = mockStudents[studentIndex];
  mockStudents.splice(studentIndex, 1);
  return deletedStudent;
}
