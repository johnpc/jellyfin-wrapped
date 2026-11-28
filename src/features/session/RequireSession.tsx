import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "./useSession";

/** Story pages need a signed-in session; otherwise the sign-in form is shown. */
export function RequireSession() {
  const { session } = useSession();
  if (session.status !== "signedIn") {
    return <Navigate to="/configure" replace />;
  }
  return <Outlet />;
}
