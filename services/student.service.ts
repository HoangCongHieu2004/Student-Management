import { createSupabaseBrowserClient } from "../lib/supabase/client";
import { deleteStudentAvatar } from "./cloudinary.service";
import type {
  CreateStudentInput,
  Student,
  StudentAvatarData,
} from "../types/student";

export type StudentsChangeListener = () => void;

const studentsChangeListeners = new Set<StudentsChangeListener>();
type StudentRow = Record<string, unknown>;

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

function rowValue(
  row: StudentRow,
  snakeCaseName: string,
  camelCaseName: string,
): unknown {
  return row[snakeCaseName] ?? row[camelCaseName];
}

function stringValue(
  row: StudentRow,
  snakeCaseName: string,
  camelCaseName: string,
  fallback = "",
): string {
  const value = rowValue(row, snakeCaseName, camelCaseName);
  return typeof value === "string" ? value : fallback;
}

function nullableStringValue(
  row: StudentRow,
  snakeCaseName: string,
  camelCaseName: string,
): string | null {
  const value = rowValue(row, snakeCaseName, camelCaseName);
  return typeof value === "string" && value.trim() ? value : null;
}

function mapStudentRow(row: StudentRow): Student {
  const gender = stringValue(row, "gender", "gender", "Khác");
  const status = stringValue(row, "status", "status", "studying");
  const isDeletedValue = rowValue(row, "is_deleted", "isDeleted");

  return {
    id: String(rowValue(row, "id", "id") ?? ""),
    userId:
      typeof rowValue(row, "user_id", "userId") === "string"
        ? String(rowValue(row, "user_id", "userId"))
        : undefined,
    studentCode: stringValue(row, "student_code", "studentCode"),
    fullName: stringValue(row, "full_name", "fullName"),
    email: stringValue(row, "email", "email"),
    phone: stringValue(row, "phone", "phone"),
    dateOfBirth: stringValue(row, "date_of_birth", "dateOfBirth"),
    gender:
      gender === "Nam" || gender === "Nữ" || gender === "Khác"
        ? gender
        : "Khác",
    address: stringValue(row, "address", "address"),
    status:
      status === "graduated" || status === "suspended"
        ? status
        : "studying",
    avatarUrl: nullableStringValue(row, "avatar_url", "avatarUrl"),
    avatarPublicId: nullableStringValue(
      row,
      "avatar_public_id",
      "avatarPublicId",
    ),
    isDeleted: typeof isDeletedValue === "boolean" ? isDeletedValue : false,
    deletedAt: nullableStringValue(row, "deleted_at", "deletedAt"),
    createdAt:
      stringValue(row, "created_at", "createdAt") || undefined,
    updatedAt:
      stringValue(row, "updated_at", "updatedAt") || undefined,
  };
}

function databaseErrorMessage(error: {
  code?: string;
  message?: string;
}): Error {
  if (error.code === "PGRST116") {
    return new Error("Không tìm thấy sinh viên.");
  }
  if (error.code === "23505") {
    return new Error("Mã sinh viên hoặc email đã tồn tại.");
  }
  if (error.code === "42501") {
    return new Error("Không có quyền truy cập dữ liệu sinh viên.");
  }
  if (error.code === "PGRST125") {
    return new Error("Cấu hình Supabase không hợp lệ.");
  }
  if (!error.message) {
    return new Error("Không thể truy cập dữ liệu sinh viên.");
  }
  return new Error(error.message);
}

function assertStudentInput(input: CreateStudentInput): void {
  const studentCode = input.studentCode.trim();
  const email = input.email.trim();

  if (!studentCode) {
    throw new Error("Mã sinh viên không được để trống.");
  }
  if (!email) {
    throw new Error("Email không được để trống.");
  }
}

function toStudentRow(
  input: CreateStudentInput,
  avatar?: StudentAvatarData | null,
): StudentRow {
  const row: StudentRow = {
    student_code: input.studentCode.trim().toUpperCase(),
    full_name: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    date_of_birth: input.dateOfBirth,
    gender: input.gender,
    address: input.address.trim(),
    status: input.status,
  };

  if (avatar !== undefined) {
    row.avatar_url = avatar?.avatarUrl ?? null;
    row.avatar_public_id = avatar?.avatarPublicId ?? null;
  }

  return row;
}

async function findDuplicate(
  field: "student_code" | "email",
  value: string,
  excludedId?: string,
): Promise<boolean> {
  const supabase = createSupabaseBrowserClient();
  let query = supabase
    .from("students")
    .select("id")
    .eq("is_deleted", false)
    .limit(1);

  query =
    field === "student_code"
      ? query.ilike(field, value)
      : query.ilike(field, value);

  if (excludedId) {
    query = query.neq("id", excludedId);
  }

  const { data, error } = await query;
  if (error) {
    throw databaseErrorMessage(error);
  }
  return (data ?? []).length > 0;
}

export async function getStudents(): Promise<Student[]> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData, error: userError } =
    await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Vui lòng đăng nhập để xem danh sách sinh viên.");
  }

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("is_deleted", false)
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw databaseErrorMessage(error);
  }
  return (data ?? []).map((row) => mapStudentRow(row as StudentRow));
}

export async function getDeletedStudents(): Promise<Student[]> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData, error: userError } =
    await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Vui lòng đăng nhập để xem thùng rác.");
  }

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("is_deleted", true)
    .eq("user_id", userData.user.id)
    .order("deleted_at", { ascending: false });

  if (error) {
    throw databaseErrorMessage(error);
  }
  return (data ?? []).map((row) => mapStudentRow(row as StudentRow));
}

export async function getStudentById(
  id: string,
): Promise<Student | undefined> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData, error: userError } =
    await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Vui lòng đăng nhập để xem sinh viên.");
  }

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (error) {
    throw databaseErrorMessage(error);
  }
  return data ? mapStudentRow(data as StudentRow) : undefined;
}

export async function createStudent(
  input: CreateStudentInput,
  avatar: StudentAvatarData = { avatarUrl: null, avatarPublicId: null },
): Promise<Student> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData, error: userError } =
    await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Vui lòng đăng nhập để tạo sinh viên.");
  }

  assertStudentInput(input);
  const studentCode = input.studentCode.trim().toUpperCase();
  const email = input.email.trim().toLowerCase();

  if (await findDuplicate("student_code", studentCode)) {
    throw new Error("Mã sinh viên đã tồn tại.");
  }
  if (await findDuplicate("email", email)) {
    throw new Error("Email đã tồn tại.");
  }

  const { data, error } = await supabase
    .from("students")
    .insert({
      ...toStudentRow(input, avatar),
      user_id: userData.user.id,
      is_deleted: false,
      deleted_at: null,
    })
    .select("*")
    .single();

  if (error) {
    throw databaseErrorMessage(error);
  }
  const student = mapStudentRow(data as StudentRow);
  notifyStudentsChanged();
  return student;
}

export async function updateStudent(
  id: string,
  input: CreateStudentInput,
  avatar?: StudentAvatarData | null,
): Promise<Student> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData, error: userError } =
    await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Vui lòng đăng nhập để cập nhật sinh viên.");
  }

  assertStudentInput(input);
  const studentCode = input.studentCode.trim().toUpperCase();
  const email = input.email.trim().toLowerCase();

  if (await findDuplicate("student_code", studentCode, id)) {
    throw new Error("Mã sinh viên đã tồn tại.");
  }
  if (await findDuplicate("email", email, id)) {
    throw new Error("Email đã tồn tại.");
  }

  const { data, error } = await supabase
    .from("students")
    .update(toStudentRow(input, avatar))
    .eq("id", id)
    .eq("is_deleted", false)
    .eq("user_id", userData.user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw databaseErrorMessage(error);
  }
  if (!data) {
    throw new Error("Không tìm thấy sinh viên.");
  }

  const student = mapStudentRow(data as StudentRow);
  notifyStudentsChanged();
  return student;
}

export async function deleteStudent(id: string): Promise<Student> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData, error: userError } =
    await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Vui lòng đăng nhập để xóa sinh viên.");
  }

  const { data, error } = await supabase
    .from("students")
    .update({
      is_deleted: true,
      deleted_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("is_deleted", false)
    .eq("user_id", userData.user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw databaseErrorMessage(error);
  }
  if (!data) {
    throw new Error("Không tìm thấy sinh viên.");
  }

  const student = mapStudentRow(data as StudentRow);
  notifyStudentsChanged();
  return student;
}

export async function restoreStudent(id: string): Promise<Student> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData, error: userError } =
    await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Vui lòng đăng nhập để khôi phục sinh viên.");
  }

  const { data: deletedData, error: deletedError } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", true)
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (deletedError) {
    throw databaseErrorMessage(deletedError);
  }
  if (!deletedData) {
    throw new Error("Không tìm thấy sinh viên trong thùng rác.");
  }

  const deletedStudent = mapStudentRow(deletedData as StudentRow);

  if (
    await findDuplicate(
      "student_code",
      deletedStudent.studentCode,
      deletedStudent.id,
    )
  ) {
    throw new Error(
      "Không thể khôi phục: mã sinh viên đã được sử dụng bởi sinh viên đang hoạt động.",
    );
  }
  if (
    await findDuplicate("email", deletedStudent.email, deletedStudent.id)
  ) {
    throw new Error(
      "Không thể khôi phục: email đã được sử dụng bởi sinh viên đang hoạt động.",
    );
  }

  const { data, error } = await supabase
    .from("students")
    .update({
      is_deleted: false,
      deleted_at: null,
    })
    .eq("id", id)
    .eq("is_deleted", true)
    .eq("user_id", userData.user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw databaseErrorMessage(error);
  }
  if (!data) {
    throw new Error("Không thể khôi phục sinh viên.");
  }

  const student = mapStudentRow(data as StudentRow);
  notifyStudentsChanged();
  return student;
}

export async function permanentlyDeleteStudent(id: string): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  const { data: userData, error: userError } =
    await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Vui lòng đăng nhập để xóa vĩnh viễn sinh viên.");
  }

  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", true)
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (error) {
    throw databaseErrorMessage(error);
  }
  if (!data) {
    throw new Error("Không tìm thấy sinh viên trong thùng rác.");
  }

  const student = mapStudentRow(data as StudentRow);
  if (student.avatarPublicId) {
    await deleteStudentAvatar(student.avatarPublicId, student.id);
  }

  const { error: deleteError } = await supabase
    .from("students")
    .delete()
    .eq("id", id)
    .eq("is_deleted", true)
    .eq("user_id", userData.user.id);

  if (deleteError) {
    throw databaseErrorMessage(deleteError);
  }

  notifyStudentsChanged();
}
