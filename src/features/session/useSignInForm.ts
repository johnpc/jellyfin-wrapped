import { useCallback, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { getEnvVar } from "@/lib/jellyfin-api";
import { useSession } from "./useSession";
import { useAutoSignIn } from "./useAutoSignIn";
import {
  isRemembered,
  loadStoredCredentials,
  setRemembered,
} from "./sessionStorage";

export type AuthMethod = "password" | "token";

const NEXT_PAGE = "/loading";

/** Form fields and the submit flow of the sign-in page. The Session machine owns the outcome. */
export function useSignInForm() {
  const navigate = useNavigate();
  const { session, signInWithPassword, signInWithToken } = useSession();
  const stored = loadStoredCredentials();
  const serverUrlOverride = getEnvVar("JELLYFIN_SERVER_URL");

  const [serverUrl, setServerUrl] = useState(
    () => serverUrlOverride ?? stored.serverUrl ?? ""
  );
  const [username, setUsername] = useState(() => stored.username ?? "");
  // Held in memory only. Never written to storage.
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [remember, setRemember] = useState(isRemembered);
  const [method, setMethod] = useState<AuthMethod>("password");
  useAutoSignIn(useCallback(() => void navigate(NEXT_PAGE), [navigate]));

  const field =
    (set: (value: string) => void) => (e: ChangeEvent<HTMLInputElement>) =>
      set(e.target.value);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRemembered(remember);
    const url = (serverUrlOverride ?? serverUrl).replace(/\/+$/, "");
    const ok =
      method === "token"
        ? await signInWithToken(url, token.trim())
        : await signInWithPassword(url, username.trim(), password);
    if (ok) void navigate(NEXT_PAGE);
  };

  return {
    serverUrl,
    serverUrlOverride,
    username,
    password,
    token,
    method,
    remember,
    onRemember: (e: ChangeEvent<HTMLInputElement>) =>
      setRemember(e.target.checked),
    toggleMethod: () => setMethod(method === "password" ? "token" : "password"),
    onServerUrl: field(setServerUrl),
    onUsername: field(setUsername),
    onPassword: field(setPassword),
    onToken: field(setToken),
    submit,
    isSubmitting: session.status === "signingIn",
    error: session.status === "failed" ? session.message : "",
    expired: session.status === "signedOut" && session.reason === "expired",
  };
}
