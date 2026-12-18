import type { Request } from "express";

export function getClientIp(request: Request): string {
  const realIp = request.headers["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) return realIp.trim();
  const forwardedFor = request.headers["x-forwarded-for"];
  const firstForwarded = typeof forwardedFor === "string" ? forwardedFor.split(",")[0]?.trim() : "";
  return firstForwarded || request.socket.remoteAddress || "unknown";
}
