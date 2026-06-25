import { isDirectVideoUrl, isYoutubeUrl } from "./youtube";

export function isVideoMedia(url: string): boolean {
  return isYoutubeUrl(url) || isDirectVideoUrl(url);
}

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE = 80 * 1024 * 1024; // 80 MB
