import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Container } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { Title } from "../ui/styled";
import PageContainer from "../PageContainer";
import { usePrefetch } from "@/hooks/usePrefetch";
import { storyStart } from "@/state/story";
import { useLibraryKinds } from "@/hooks/queries/useLibraryKinds";

// Pause on 100% so the bar is seen finishing before the next page opens.
const FINISH_DELAY_MS = 600;

export function LoadingPage() {
  const navigate = useNavigate();
  const progress = usePrefetch();
  const { data: kinds } = useLibraryKinds();
  const finished = progress.phase === "finished";

  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(
      () => void navigate(storyStart(kinds)),
      FINISH_DELAY_MS
    );
    return () => clearTimeout(timer);
  }, [finished, kinds, navigate]);

  const percent = progress.phase === "loading" ? progress.percent : 100;
  const message = progress.phase === "loading" ? progress.message : "All done!";

  return (
    <PageContainer backgroundColor="var(--purple-8)" shareable={false}>
      <Container
        size="4"
        style={{ minHeight: "100vh", paddingTop: "20vh", textAlign: "center" }}
      >
        <Title as={motion.h1} style={{ marginBottom: "2rem" }}>
          {message}
        </Title>
        <div style={{ maxWidth: "400px", margin: "0 auto" }}>
          <div
            role="progressbar"
            aria-label="Loading your stats"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            data-phase={progress.phase}
            style={{
              width: "100%",
              height: "8px",
              backgroundColor: "rgba(255, 255, 255, 0.2)",
              borderRadius: "4px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                backgroundColor: "white",
                width: `${percent}%`,
                transition: "width 0.4s ease-out",
              }}
            />
          </div>
          <p style={{ color: "white", marginTop: "1rem", fontSize: "1.2rem" }}>
            {percent}%
          </p>
        </div>
      </Container>
    </PageContainer>
  );
}
