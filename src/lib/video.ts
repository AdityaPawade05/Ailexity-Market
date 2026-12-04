export function getVideoEmbedInfo(url: string): { isDirect: boolean; embedUrl: string } {
  if (!url) return { isDirect: false, embedUrl: "" };

  const trimmed = url.trim();

  // Local uploads, blob URLs, data URLs, or direct video file extensions
  if (
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:video") ||
    /\.(mp4|webm|mov|m4v|ogg|mkv)($|\?)/i.test(trimmed)
  ) {
    return { isDirect: true, embedUrl: trimmed };
  }

  // YouTube match: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      isDirect: false,
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }

  // Vimeo match: vimeo.com/ID
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?([0-9]+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      isDirect: false,
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
    };
  }

  // Google Drive match: drive.google.com/file/d/ID/view
  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return {
      isDirect: false,
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
    };
  }

  // Default fallback: Treat as direct video URL
  return { isDirect: true, embedUrl: trimmed };
}
