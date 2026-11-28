import { motion } from "framer-motion";
import { itemVariants, Note } from "./signInStyles";

export function MixedContentHelp({ show }: { show: boolean }) {
  if (!show || !window.location.protocol.includes("https")) return null;
  const { protocol, hostname, port } = window.location;
  const currentUrl = `${protocol}//${hostname}${port ? ":" + port : ""}`;
  return (
    <Note as={motion.div} variants={itemVariants}>
      You are accessing Jellyfin Wrapped via https. You must either use an https
      server url or follow these steps:
      <ol>
        <li>Click the lock icon next to the URL in the address bar</li>
        <li>Click "Site Settings"</li>
        <li>
          Find "Insecure content" and change it to "Allow" for {currentUrl}
        </li>
      </ol>
    </Note>
  );
}

export function AuthTokenHelp({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <Note as={motion.div} variants={itemVariants}>
      Auth token can be found by following these steps:
      <ol>
        <li>Log into your Jellyfin web interface</li>
        <li>
          Open your browser's Developer Tools (usually F12 or right-click then
          Inspect)
        </li>
        <li>Go to the "Network" tab in Developer Tools</li>
        <li>Look for requests to your Jellyfin server</li>
        <li>
          In the request headers, find "X-MediaBrowser-Token" or "Authorization"
        </li>
      </ol>
    </Note>
  );
}

export function PrivacyNote() {
  return (
    <Note as={motion.div} variants={itemVariants}>
      Jellyfin Wrapped is an entirely client-side application. Your data stays
      private and is never sent to any external service.
    </Note>
  );
}
