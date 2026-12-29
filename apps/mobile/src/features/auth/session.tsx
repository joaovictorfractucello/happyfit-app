import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { connectSession } from "../../lib/api-client";
import { sessionStore } from "../../lib/session-store";
import { cancelReminders } from "../reminders/notifications";

type SessionState = { status: "loading" | "signedOut" | "signedIn" };

type SessionContextValue = SessionState & {
  signIn: (token: string, keepSignedIn?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const tokenRef = useRef<string | null>(null);
  const [status, setStatus] = useState<SessionState["status"]>("loading");

  const signOut = useCallback(async () => {
    tokenRef.current = null;
    queryClient.clear();
    setStatus("signedOut");
    void cancelReminders();
    await sessionStore.clear();
  }, [queryClient]);

  const signIn = useCallback(async (token: string, keepSignedIn = true) => {
    if (keepSignedIn) await sessionStore.save(token);
    else await sessionStore.clear();
    tokenRef.current = token;
    setStatus("signedIn");
  }, []);

  useEffect(() => {
    connectSession({ getToken: () => tokenRef.current, onUnauthorized: () => void signOut() });
    sessionStore
      .read()
      .catch(() => null)
      .then((token) => {
        tokenRef.current = token;
        setStatus(token ? "signedIn" : "signedOut");
      });
  }, [signOut]);

  const value = useMemo(() => ({ status, signIn, signOut }), [status, signIn, signOut]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession fora do SessionProvider");
  return context;
}
