import { z } from "zod";

const semanticVersion = z.string().regex(/^\d+\.\d+\.\d+$/);

export const publishedVersionsSchema = z.object({
  latest: semanticVersion,
  minimum: semanticVersion,
});

export type UpdateStatus = "current" | "available" | "required";

export function updateStatus(installed: string, published: unknown): UpdateStatus {
  const versions = publishedVersionsSchema.safeParse(published);
  if (!versions.success || !semanticVersion.safeParse(installed).success) return "current";
  if (isOlder(installed, versions.data.minimum)) return "required";
  return isOlder(installed, versions.data.latest) ? "available" : "current";
}

function isOlder(version: string, reference: string) {
  return version.localeCompare(reference, "en", { numeric: true }) < 0;
}
