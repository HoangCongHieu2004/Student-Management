import {
  cloudinary,
  configureCloudinary,
  STUDENT_AVATAR_FOLDER,
} from "@/lib/cloudinary";

const noStoreHeaders = { "Cache-Control": "no-store, max-age=0" };

function isStudentAvatarPublicId(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    value.length > 255 ||
    !value.startsWith(`${STUDENT_AVATAR_FOLDER}/`)
  ) {
    return false;
  }

  const resourcePath = value.slice(STUDENT_AVATAR_FOLDER.length + 1);
  const segments = resourcePath.split("/");

  return (
    segments.length > 0 &&
    segments.every(
      (segment) =>
        segment.length > 0 &&
        segment !== "." &&
        segment !== ".." &&
        !/[\\?#%\u0000-\u001f]/.test(segment),
    )
  );
}

export async function DELETE(request: Request) {
  const origin = request.headers.get("origin");
  let originMatchesRequest = false;
  if (origin) {
    try {
      originMatchesRequest = new URL(origin).origin === new URL(request.url).origin;
    } catch {
      originMatchesRequest = false;
    }
  }

  if (!originMatchesRequest) {
    return Response.json(
      { error: "Yêu cầu không hợp lệ." },
      { status: 403, headers: noStoreHeaders },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Dữ liệu yêu cầu không hợp lệ." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const publicId =
    typeof body === "object" && body !== null && "publicId" in body
      ? body.publicId
      : undefined;
  if (!isStudentAvatarPublicId(publicId)) {
    return Response.json(
      { error: "Mã ảnh đại diện không hợp lệ." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const credentials = configureCloudinary();
  if (!credentials) {
    return Response.json(
      { error: "Cloudinary chưa được cấu hình đầy đủ." },
      { status: 503, headers: noStoreHeaders },
    );
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      invalidate: true,
      resource_type: "image",
    });

    if (result.result === "ok" || result.result === "not found") {
      return Response.json(
        { success: true, alreadyMissing: result.result === "not found" },
        { headers: noStoreHeaders },
      );
    }

    return Response.json(
      { error: "Cloudinary không xác nhận đã xóa ảnh." },
      { status: 502, headers: noStoreHeaders },
    );
  } catch {
    return Response.json(
      { error: "Không thể xóa ảnh khỏi Cloudinary. Vui lòng thử lại." },
      { status: 502, headers: noStoreHeaders },
    );
  }
}
