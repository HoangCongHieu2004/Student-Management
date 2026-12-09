import { mockStudents } from "../lib/mock-student";
import type { Student } from "../types/student";

export function getStudents(): Student[] {
  return mockStudents;
}

export function getStudentById(id: string): Student | undefined {
  return mockStudents.find((student) => student.id === id);
}
