import { Button, Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { Title } from "./ui/styled";
import PageContainer from "./PageContainer";

/** One page's query failed. The rest of the story still works. */
export default function ErrorState({
  error,
  onRetry,
  backgroundColor = "var(--gray-8)",
}: {
  error: Error;
  onRetry: () => void;
  backgroundColor?: string;
}) {
  return (
    <PageContainer backgroundColor={backgroundColor}>
      <Container size="4" p="4">
        <Grid gap="4" style={{ textAlign: "center", paddingTop: "20vh" }}>
          <motion.div
            role="alert"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Title as={motion.h1}>This page could not load</Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                margin: "1rem 0",
              }}
            >
              {error.message}
            </p>
            <Button size="3" onClick={onRetry}>
              Try again
            </Button>
          </motion.div>
        </Grid>
      </Container>
    </PageContainer>
  );
}
