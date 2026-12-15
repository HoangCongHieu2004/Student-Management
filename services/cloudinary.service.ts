const MAX_AVATAR_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_AVATAR_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

interface UploadSignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  allowed_formats: string[];
  return_delete_token: boolean;
  signature: string;
}

export interface UploadedStudentAvatar {
  avatarUrl: string;
  avatarPublicId: string;
  cloudName: string;
  deleteToken?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isUploadSignature(value: unknown): value is UploadSignature {
  return (
    isRecord(value) &&
    typeof value.cloudName === "string" &&
    typeof value.apiKey === "string" &&
    typeof value.timestamp === "number" &&
    typeof value.folder === "string" &&
    Array.isArray(value.allowed_formats) &&
    value.allowed_formats.every((format) => typeof format === "string") &&
    value.return_delete_token === true &&
    typeof value.signature === "string"
  );
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
  }
}

function apiErrorMessage(payload: unknown, fallback: string): string {
  if (!isRecord(payload)) {
    return fallback;
  }

  if (typeof payload.error === "string") {
    return payload.error;
  }

  if (isRecord(payload.error) && typeof payload.error.message === "string") {
    return payload.error.message;
  }

  return fallback;
}

async function fetchWithNetworkMessage(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch {
    throw new Error("Không thể kết nối dịch vụ tải ảnh. Vui lòng thử lại.");
  }
}

export function validateStudentAvatarFile(file: File): string | null {
  if (!ALLOWED_AVATAR_MIME_TYPES.some((mimeType) => mimeType === file.type)) {
    return "Ảnh phải có định dạng JPG, JPEG, PNG hoặc WebP.";
  }

  if (file.size > MAX_AVATAR_FILE_SIZE) {
    return "Kích thước ảnh không được vượt quá 5 MB.";
  }

  return null;
}

export async function uploadStudentAvatar(
  file: File,
): Promise<UploadedStudentAvatar> {
  const fileError = validateStudentAvatarFile(file);
  if (fileError) {
    throw new Error(fileError);
  }

  const signatureResponse = await fetchWithNetworkMessage(
    "/api/cloudinary/signature",
    { method: "POST" },
  );
  const signaturePayload = await readJson(signatureResponse);
  if (!signatureResponse.ok) {
    throw new Error(
      apiErrorMessage(
        signaturePayload,
        "Không thể khởi tạo quá trình tải ảnh lên.",
      ),
    );
  }
  if (!isUploadSignature(signaturePayload)) {
    throw new Error("Thông tin ký tải ảnh từ máy chủ không hợp lệ.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signaturePayload.apiKey);
  formData.append("timestamp", String(signaturePayload.timestamp));
  formData.append("folder", signaturePayload.folder);
  formData.append(
    "allowed_formats",
    signaturePayload.allowed_formats.join(","),
  );
  formData.append(
    "return_delete_token",
    String(signaturePayload.return_delete_token),
  );
  formData.append("signature", signaturePayload.signature);

  const uploadResponse = await fetchWithNetworkMessage(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(signaturePayload.cloudName)}/image/upload`,
    { method: "POST", body: formData },
  );
  const uploadPayload = await readJson(uploadResponse);
  if (!uploadResponse.ok) {
    throw new Error(
      apiErrorMessage(uploadPayload, "Không thể tải ảnh lên Cloudinary."),
    );
  }

  if (
    !isRecord(uploadPayload) ||
    typeof uploadPayload.secure_url !== "string" ||
    typeof uploadPayload.public_id !== "string"
  ) {
    throw new Error("Cloudinary trả về thông tin ảnh không hợp lệ.");
  }

  return {
    avatarUrl: uploadPayload.secure_url,
    avatarPublicId: uploadPayload.public_id,
    cloudName: signaturePayload.cloudName,
    ...(typeof uploadPayload.delete_token === "string"
      ? { deleteToken: uploadPayload.delete_token }
      : {}),
  };
}

export async function deleteUploadedStudentAvatar(
  avatar: UploadedStudentAvatar,
): Promise<void> {
  if (!avatar.deleteToken) {
    throw new Error("Cloudinary không trả về mã xóa tạm cho ảnh vừa tải lên.");
  }

  const formData = new FormData();
  formData.append("token", avatar.deleteToken);

  const response = await fetchWithNetworkMessage(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(avatar.cloudName)}/delete_by_token`,
    { method: "POST", body: formData },
  );
  const payload = await readJson(response);
  if (!response.ok) {
    throw new Error(
      apiErrorMessage(payload, "Không thể dọn ảnh tải lên chưa được liên kết."),
    );
  }

  if (
    !isRecord(payload) ||
    (payload.result !== "ok" && payload.result !== "not found")
  ) {
    throw new Error("Cloudinary không xác nhận đã dọn ảnh chưa được liên kết.");
  }
}

export async function deleteStudentAvatar(
  publicId: string,
  studentId?: string,
): Promise<void> {
  if (!publicId.trim()) {
    throw new Error("Mã ảnh đại diện không hợp lệ.");
  }

  const response = await fetchWithNetworkMessage("/api/cloudinary/delete", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publicId, ...(studentId ? { studentId } : {}) }),
  });
  const payload = await readJson(response);

  if (!response.ok) {
    throw new Error(
      apiErrorMessage(payload, "Không thể xóa ảnh khỏi Cloudinary."),
    );
  }

  if (!isRecord(payload) || payload.success !== true) {
    throw new Error("Máy chủ không xác nhận đã xóa ảnh Cloudinary.");
  }
}

export async function cleanupUnlinkedStudentAvatar(
  avatar: UploadedStudentAvatar,
): Promise<void> {
  if (!avatar.deleteToken) {
    await deleteStudentAvatar(avatar.avatarPublicId);
    return;
  }

  try {
    await deleteUploadedStudentAvatar(avatar);
  } catch {
    await deleteStudentAvatar(avatar.avatarPublicId);
  }
}
