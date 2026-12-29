import { useState } from "react";
import { UpdateSheet } from "./UpdateSheet";
import { useUpdateStatus } from "./useUpdateStatus";

export function UpdateNotice() {
  const status = useUpdateStatus();
  const [dismissed, setDismissed] = useState(false);

  if (status !== "available") return null;
  return <UpdateSheet open={!dismissed} onClose={() => setDismissed(true)} />;
}
