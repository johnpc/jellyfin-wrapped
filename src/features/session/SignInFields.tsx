import { Button, Flex, Text } from "@radix-ui/themes";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HelpText, inputStyle } from "./signInStyles";
import type { useSignInForm } from "./useSignInForm";

type Form = ReturnType<typeof useSignInForm>;

export function ServerUrlField({ form }: { form: Form }) {
  if (form.serverUrlOverride) {
    return (
      <div className="space-y-1">
        <Text size="2" color="gray">
          Server URL: {form.serverUrlOverride}
        </Text>
        <HelpText>Server URL is configured via environment variables</HelpText>
      </div>
    );
  }
  return (
    <div className="space-y-1">
      <Label htmlFor="server-url">Server URL</Label>
      <Input
        id="server-url"
        type="url"
        placeholder="http://192.168.1.100:8096"
        value={form.serverUrl}
        onChange={form.onServerUrl}
        required
        style={inputStyle}
      />
      <HelpText>
        The full URL of your Jellyfin server including http:// or https:// and
        port number
      </HelpText>
    </div>
  );
}

export function AuthMethodToggle({ form }: { form: Form }) {
  return (
    <Flex justify="between" align="center">
      <Text size="2" weight="medium">
        Authentication Method
      </Text>
      <Button type="button" variant="soft" size="1" onClick={form.toggleMethod}>
        {form.method === "token" ? "Use Username/Password" : "Use Auth Token"}
      </Button>
    </Flex>
  );
}

export function CredentialFields({ form }: { form: Form }) {
  if (form.method === "token") {
    return (
      <div className="space-y-1">
        <Label htmlFor="auth-token">Auth Token</Label>
        <Input
          id="auth-token"
          type="text"
          placeholder="MediaBrowser_abcdef123456..."
          value={form.token}
          onChange={form.onToken}
          required
          style={inputStyle}
        />
        <HelpText>
          Your Jellyfin authentication token. See instructions below to find it.
        </HelpText>
      </div>
    );
  }
  return (
    <>
      <div className="space-y-1">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          type="text"
          placeholder="admin"
          value={form.username}
          onChange={form.onUsername}
          required
          style={inputStyle}
        />
        <HelpText>Your Jellyfin username</HelpText>
      </div>
      <div className="space-y-1">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          value={form.password}
          onChange={form.onPassword}
          style={inputStyle}
        />
        <HelpText>
          Your Jellyfin password (leave empty if no password is set)
        </HelpText>
      </div>
    </>
  );
}

export function RememberMeField({ form }: { form: Form }) {
  return (
    <div className="space-y-1">
      <label
        htmlFor="remember-me"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          minHeight: 44,
          cursor: "pointer",
        }}
      >
        <input
          id="remember-me"
          type="checkbox"
          checked={form.remember}
          onChange={form.onRemember}
          aria-describedby="remember-me-hint"
        />
        Remember me
      </label>
      <HelpText id="remember-me-hint">
        Keeps the server, username and sign-in on this device. Your password is
        never saved. Off by default: closing the tab signs you out.
      </HelpText>
    </div>
  );
}
