import { MAX_PHOTO_BYTES } from "@happyfit/shared";
import { InvalidPhotoError } from "./errors";

export type Photo = { base64: string; mimeType: "image/jpeg" | "image/png" | "image/webp" };

const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function detectMimeType(bytes: Buffer): Photo["mimeType"] | null {
  const startsWith = (signature: Buffer) => bytes.subarray(0, signature.length).equals(signature);
  if (startsWith(JPEG_SIGNATURE)) return "image/jpeg";
  if (startsWith(PNG_SIGNATURE)) return "image/png";
  const isWebp =
    bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP";
  return isWebp ? "image/webp" : null;
}

export function readPhoto(base64: string): Photo {
  const bytes = Buffer.from(base64, "base64");
  const mimeType = detectMimeType(bytes);
  if (!mimeType || bytes.length > MAX_PHOTO_BYTES) throw new InvalidPhotoError();
  return { base64: bytes.toString("base64"), mimeType };
}
