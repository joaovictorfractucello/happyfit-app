import { todayInReferenceZone } from "@happyfit/shared";
import { useMutation } from "@tanstack/react-query";
import { Directory } from "expo-file-system";
import { api } from "../../lib/api-client";

const PICKER_CANCELLED = "ERR_PICKER_CANCELLED";

async function pickFolder(): Promise<Directory | null> {
  try {
    return await Directory.pickDirectoryAsync();
  } catch (error) {
    if ((error as { code?: string }).code === PICKER_CANCELLED) return null;
    throw error;
  }
}

async function saveMyData(): Promise<string | null> {
  const folder = await pickFolder();
  if (!folder) return null;
  const data = await api.get<object>("/me/export");
  const file = folder.createFile(
    `happyfit-meus-dados-${todayInReferenceZone()}.json`,
    "application/json",
  );
  await file.write(JSON.stringify(data, null, 2));
  return file.name;
}

export function useSaveMyData() {
  return useMutation({ mutationFn: saveMyData, gcTime: 0 });
}
