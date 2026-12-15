import {
  cloudinary,
  configureCloudinary,
  STUDENT_AVATAR_FOLDER,
  STUDENT_AVATAR_FORMATS,
} from "@/lib/cloudinary";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const noStoreHeaders = { "Cache-Control": "no-store, max-age=0" };

export async function POST(request: Request) {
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

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return Response.json(
      { error: "Vui lòng đăng nhập để tải ảnh lên." },
      { status: 401, headers: noStoreHeaders },
    );
  }

  const credentials = configureCloudinary();
  if (!credentials) {
    return Response.json(
      { error: "Cloudinary chưa được cấu hình đầy đủ." },
      { status: 503, headers: noStoreHeaders },
    );
  }

  const parameters = {
    timestamp: Math.floor(Date.now() / 1000),
    folder: STUDENT_AVATAR_FOLDER,
    allowed_formats: [...STUDENT_AVATAR_FORMATS],
    return_delete_token: true,
  };
  const signature = cloudinary.utils.api_sign_request(
    parameters,
    credentials.apiSecret,
  );

  return Response.json(
    {
      cloudName: credentials.cloudName,
      apiKey: credentials.apiKey,
      ...parameters,
      signature,
    },
    { headers: noStoreHeaders },
  );
}
