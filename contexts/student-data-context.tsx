"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getStudents,
  subscribeToStudentsChanges,
} from "@/services/student.service";
import type { Student } from "@/types/student";

const StudentDataContext = createContext<Student[] | undefined>(undefined);

interface StudentDataProviderProps {
  children: ReactNode;
}

export function StudentDataProvider({
  children,
}: StudentDataProviderProps) {
  const [students, setStudents] = useState<Student[]>(() => [...getStudents()]);

  useEffect(
    () =>
      subscribeToStudentsChanges(() => {
        setStudents([...getStudents()]);
      }),
    [],
  );

  return (
    <StudentDataContext.Provider value={students}>
      {children}
    </StudentDataContext.Provider>
  );
}

export function useStudentData(): Student[] {
  const students = useContext(StudentDataContext);
  if (students === undefined) {
    throw new Error("useStudentData must be used within StudentDataProvider.");
  }

  return students;
}
