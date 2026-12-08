export interface User {
  username: string;
  password: string;
}

export interface Session {
  username: string;
}

const USERS_STORAGE_KEY = "student-management-users";
const SESSION_STORAGE_KEY = "student-management-session";

function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    "username" in value &&
    typeof value.username === "string" &&
    "password" in value &&
    typeof value.password === "string"
  );
}

function isSession(value: unknown): value is Session {
  return (
    typeof value === "object" &&
    value !== null &&
    "username" in value &&
    typeof value.username === "string" &&
    Boolean(value.username.trim())
  );
}

export function getUsers(): User[] {
  if (typeof window === "undefined") {
    throw new Error("Chỉ có thể gọi getUsers trong trình duyệt.");
  }

  const storedUsers = window.localStorage.getItem(USERS_STORAGE_KEY);
  if (storedUsers === null) {
    return [];
  }

  let parsedUsers: unknown;
  try {
    parsedUsers = JSON.parse(storedUsers);
  } catch {
    throw new Error("Dữ liệu người dùng đã lưu không đúng định dạng JSON.");
  }

  if (!Array.isArray(parsedUsers)) {
    throw new Error("Dữ liệu người dùng đã lưu phải là một danh sách.");
  }

  const users = parsedUsers.filter(isUser);
  if (users.length !== parsedUsers.length) {
    throw new Error("Dữ liệu người dùng đã lưu chứa tài khoản không hợp lệ.");
  }

  return users;
}

export function getUser(username: string): User | undefined {
  return getUsers().find((user) => user.username === username);
}

export function registerUser(user: User): boolean {
  if (typeof window === "undefined") {
    throw new Error("Chỉ có thể gọi registerUser trong trình duyệt.");
  }

  if (!isUser(user)) {
    throw new TypeError("Tài khoản phải có tên đăng nhập và mật khẩu.");
  }

  const username = user.username.trim();
  if (!username) {
    throw new Error("Tên đăng nhập không được để trống.");
  }
  if (username.length < 6) {
    throw new Error("Tên đăng nhập phải có ít nhất 6 ký tự.");
  }
  if (!user.password) {
    throw new Error("Mật khẩu không được để trống.");
  }

  const users = getUsers();
  if (users.some((existingUser) => existingUser.username === username)) {
    return false;
  }

  users.push({ username, password: user.password });
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  return true;
}
export function loginUser(
  username: string,
  password: string,
): User | null {
  if (typeof window === "undefined") {
    throw new Error("Chỉ có thể gọi loginUser trong trình duyệt.");
  }

  const user = getUser(username);

  if (!user || user.password !== password) {
    return null;
  }

  return user;
}

export function saveSession(user: User): void {
  if (typeof window === "undefined") {
    throw new Error("Chỉ có thể gọi saveSession trong trình duyệt.");
  }

  if (!isUser(user)) {
    throw new TypeError("Tài khoản phải có tên đăng nhập và mật khẩu.");
  }

  const session: Session = { username: user.username };
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

export function clearSession(): void {
  if (typeof window === "undefined") {
    throw new Error("Chỉ có thể gọi clearSession trong trình duyệt.");
  }

  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    throw new Error("Không thể xóa phiên đăng nhập khỏi LocalStorage.");
  }
}

function removeInvalidSession(): null {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    throw new Error("Không thể xóa phiên đăng nhập không hợp lệ khỏi LocalStorage.");
  }

  return null;
}

export function getSession(): Session | null {
  if (typeof window === "undefined") {
    throw new Error("Chỉ có thể gọi getSession trong trình duyệt.");
  }

  let storedSession: string | null;
  try {
    storedSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    throw new Error("Không thể truy cập LocalStorage để đọc phiên đăng nhập.");
  }

  if (storedSession === null) {
    return null;
  }

  let parsedSession: unknown;
  try {
    parsedSession = JSON.parse(storedSession);
  } catch {
    return removeInvalidSession();
  }

  if (!isSession(parsedSession)) {
    return removeInvalidSession();
  }

  return parsedSession;
}