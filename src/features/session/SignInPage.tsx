import { Box, Flex, Heading, Text } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { Container } from "@/components/ui/styled";
import { useSignInForm } from "./useSignInForm";
import { StyledCard, SubmitButton } from "./signInStyles";
import {
  AuthMethodToggle,
  CredentialFields,
  RememberMeField,
  ServerUrlField,
} from "./SignInFields";
import { AuthTokenHelp, MixedContentHelp, PrivacyNote } from "./SignInHelp";

export default function SignInPage() {
  const form = useSignInForm();

  return (
    <Container>
      <StyledCard asChild>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <form onSubmit={(e) => void form.submit(e)}>
            <Flex direction="column" gap="6">
              <Box>
                <Heading size="7" align="center" mb="4">
                  Connect to Jellyfin
                </Heading>
                <Text size="3" align="center" color="gray">
                  Enter your Jellyfin server details to get started
                </Text>
              </Box>

              {form.expired && (
                <Text role="status" size="2" color="amber" align="center">
                  Your session expired. Sign in again to continue.
                </Text>
              )}

              <Flex direction="column" gap="4">
                <ServerUrlField form={form} />
                <MixedContentHelp show={!form.serverUrlOverride} />
                <AuthMethodToggle form={form} />
                <CredentialFields form={form} />
                <RememberMeField form={form} />
              </Flex>

              {form.error && (
                <Text role="alert" size="2" color="red">
                  {form.error}
                </Text>
              )}
              <SubmitButton size="3" disabled={form.isSubmitting}>
                {form.isSubmitting ? "Connecting..." : "Connect to Server"}
              </SubmitButton>
            </Flex>
          </form>
          <AuthTokenHelp show={form.method === "token"} />
          <PrivacyNote />
        </motion.div>
      </StyledCard>
    </Container>
  );
}
