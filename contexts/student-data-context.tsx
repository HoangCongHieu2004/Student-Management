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

interface StudentDataContextValue {
  students: Student[];
  isLoading: boolean;
  error: string | null;
}

const StudentDataContext = createContext<StudentDataContextValue | undefined>(
  undefined,
);

interface StudentDataProviderProps {
  children: ReactNode;
}

export function StudentDataProvider({
  children,
}: StudentDataProviderProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function refreshStudents(): Promise<void> {
      if (isActive) {
        setIsLoading(true);
        setError(null);
      }
      try {
        const nextStudents = await getStudents();
        if (isActive) {
          setStudents(nextStudents);
          setIsLoading(false);
        }
      } catch (caughtError: unknown) {
        if (isActive) {
          setStudents([]);
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : "Không thể tải danh sách sinh viên.",
          );
          setIsLoading(false);
        }
      }
    }

    void refreshStudents();
    const unsubscribe = subscribeToStudentsChanges(() => {
      void refreshStudents();
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  return (
    <StudentDataContext.Provider value={{ students, isLoading, error }}>
      {children}
    </StudentDataContext.Provider>
  );
}

export function useStudentData(): Student[] {
  const context = useContext(StudentDataContext);
  if (context === undefined) {
    throw new Error("useStudentData must be used within StudentDataProvider.");
  }

  return context.students;
}

export function useStudentDataStatus(): {
  isLoading: boolean;
  error: string | null;
} {
  const context = useContext(StudentDataContext);
  if (context === undefined) {
    throw new Error(
      "useStudentDataStatus must be used within StudentDataProvider.",
    );
  }

  return { isLoading: context.isLoading, error: context.error };
}
