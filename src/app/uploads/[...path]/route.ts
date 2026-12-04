import { createReadStream } from "fs";
import { stat } from "fs/promises";
import path from "path";
import { Readable } from "stream";
import {
  contentTypeFor,
  legacyUploadRoot,
  safeUploadPath,
  uploadRoot,
} from "@/lib/upload-storage";

// GET /uploads/<type>/<name> — serves files saved by /api/upload. Same public
// URLs as before (they were previously static files in public/uploads), so
// existing links in the database keep working. Supports HTTP Range requests so
// audio/video can seek. In production Nginx can serve UPLOAD_DIR directly
// instead (see deploy/nginx.conf.example); this route is the fallback.

async function findFile(relative: string): Promise<{ file: string; size: number } | null> {
  for (const root of [uploadRoot(), legacyUploadRoot()]) {
    const file = path.join(root, relative);
    try {
      const s = await stat(file);
      if (s.isFile()) return { file, size: s.size };
    } catch {
      // not in this root — try the next
    }
  }
  return null;
}

function parseRange(header: string, size: number): { start: number; end: number } | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return null;
  let start: number;
  let end: number;
  if (m[1] === "") {
    // suffix range: last N bytes
    const n = Number(m[2]);
    start = Math.max(size - n, 0);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start > end || start >= size) return null;
  return { start, end };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const relative = safeUploadPath((await params).path);
  if (!relative) return new Response("Not found", { status: 404 });

  const found = await findFile(relative);
  if (!found) return new Response("Not found", { status: 404 });

  const headers = new Headers({
    "Content-Type": contentTypeFor(relative),
    "Accept-Ranges": "bytes",
    // File names are unique per upload, so the content never changes.
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  });

  const rangeHeader = request.headers.get("range");
  if (rangeHeader) {
    const range = parseRange(rangeHeader, found.size);
    if (!range) {
      headers.set("Content-Range", `bytes */${found.size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${range.start}-${range.end}/${found.size}`);
    headers.set("Content-Length", String(range.end - range.start + 1));
    const stream = createReadStream(found.file, { start: range.start, end: range.end });
    return new Response(Readable.toWeb(stream) as ReadableStream, { status: 206, headers });
  }

  headers.set("Content-Length", String(found.size));
  const stream = createReadStream(found.file);
  return new Response(Readable.toWeb(stream) as ReadableStream, { status: 200, headers });
}
