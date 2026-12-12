import EmptyState from "../EmptyState";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { useAudio, useTopAlbums } from "@/hooks/queries/useAudio";
import { MovieCard } from "./MoviesReviewPage/MovieCard";
import { LoadingSpinner } from "../LoadingSpinner";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import { AlbumPlayDto, AudioPlayDto } from "@/lib/queries";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";

const MAX_DISPLAY_ITEMS = 20;
const MAX_DISPLAY_ALBUMS = 5;

export default function AudioReviewPage() {
  const query = useAudio();
  const albums = useTopAlbums().data ?? [];
  const view = usePageView(query);
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={() => void query.refetch()}
        backgroundColor="var(--red-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState
        title="No Audio Listening History"
        backgroundColor="var(--red-8)"
      />
    );
  const audios = view.data;

  const totalPlays =
    audios?.reduce((sum, audio) => sum + audio.playCount, 0) ?? 0;

  return (
    <PageContainer backgroundColor="var(--red-8)">
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              You Listened to {audios.length} Songs
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              {totalPlays} plays across your music listening history
            </p>
            {audios.length > MAX_DISPLAY_ITEMS && (
              <p style={{ color: "var(--gray-12)" }}>
                Showing your {MAX_DISPLAY_ITEMS} most played songs
              </p>
            )}
          </div>

          {albums.length > 0 && (
            <section aria-labelledby="top-albums-heading">
              <h2
                id="top-albums-heading"
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "white",
                  textAlign: "center",
                  marginBottom: "1rem",
                }}
              >
                Your Top {albums.length === 1 ? "Album" : "Albums"}
              </h2>
              <Grid
                columns={{ initial: "2", sm: "3", md: "4", lg: "5" }}
                gap="4"
              >
                {albums
                  .slice(0, MAX_DISPLAY_ALBUMS)
                  .map((album: AlbumPlayDto) => (
                    <div key={album.item.id} data-testid="top-album">
                      <MovieCard
                        item={album.item}
                        playCount={album.playCount}
                      />
                    </div>
                  ))}
              </Grid>
            </section>
          )}

          <h2
            style={{
              fontSize: "1.5rem",
              fontWeight: "bold",
              color: "white",
              textAlign: "center",
            }}
          >
            Your Top Songs
          </h2>
          <Grid columns={{ initial: "2", sm: "3", md: "4", lg: "5" }} gap="4">
            {audios.slice(0, MAX_DISPLAY_ITEMS).map((audio: AudioPlayDto) => (
              <MovieCard
                key={audio.item.id}
                item={audio.item}
                playCount={audio.playCount}
              />
            ))}
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
}
