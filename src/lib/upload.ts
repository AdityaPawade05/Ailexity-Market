export type UploadType = "image" | "product" | "audio" | "chat" | "video";

export async function uploadFile(file: File, type: UploadType): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  body.append("type", type);

  const res = await fetch("/api/upload", { method: "POST", body });
  // Nginx answers an oversized body with an HTML 413 page, not JSON.
  const data = await res.json().catch(() => ({}));

  if (res.status === 413) throw new Error(data.error || "File too large (max 100 MB)");
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data.url as string;
}
