import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { getSession } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, storedExtension, uploadRoot } from "@/lib/upload-storage";

const ALLOWED: Record<string, string[]> = {
  image: ["image/jpeg", "image/png", "image/gif", "image/webp", "image/avif"],
  product: ["application/pdf", "application/zip", "video/mp4", "video/webm", "video/quicktime", "application/octet-stream"],
  audio: ["audio/mpeg", "audio/mp4", "audio/wav", "audio/ogg", "audio/aac", "audio/x-wav"],
  chat: ["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf"],
  video: ["video/mp4", "video/webm", "video/quicktime", "video/ogg", "video/x-matroska", "video/avi", "video/x-m4v", "video/m4v", "video/3gpp"],
};

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const rawType = (formData.get("type") as string | null) ?? "image";
  const type = Object.hasOwn(ALLOWED, rawType) ? rawType : "image";

  if (!file || file.size === 0) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return Response.json(
      { error: `File too large (max ${MAX_UPLOAD_BYTES / 1024 / 1024} MB)` },
      { status: 413 }
    );
  }

  const allowed = ALLOWED[type];
  const rawExt = file.name.includes(".") ? file.name.split(".").pop()! : "";
  const cleanExt = rawExt.toLowerCase().replace(/[^a-z0-9]/g, "");

  const isVideoUpload = type === "video" || type === "product";
  const isVideoExt = ["mp4", "webm", "mov", "avi", "mkv", "m4v"].includes(cleanExt);
  const isAllowedMime = allowed.includes(file.type) || (isVideoUpload && (file.type.startsWith("video/") || isVideoExt));

  if (!isAllowedMime) {
    return Response.json(
      { error: `File type "${file.type || cleanExt}" is not allowed for upload type "${type}"` },
      { status: 400 }
    );
  }

  // Keep only safe characters — the extension comes from the user-supplied
  // file name and ends up in a filesystem path.
  const ext = storedExtension(cleanExt);
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  // Stored outside public/ (runtime writes there aren't served by `next start`);
  // served back at the same URL by src/app/uploads/[...path]/route.ts.
  const uploadDir = join(uploadRoot(), type);

  await mkdir(uploadDir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(join(uploadDir, safeName), buffer);

  return Response.json({ url: `/uploads/${type}/${safeName}` });
}
