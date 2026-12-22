import EmptyState from "../EmptyState";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { useBooks } from "@/hooks/queries/useBooks";
import { hoursListened } from "@/lib/queries";
import { LoadingSpinner } from "../LoadingSpinner";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";
import { BookCard } from "./BooksPage/BookCard";

const MAX_DISPLAY_ITEMS = 20;

export default function BooksPage() {
  const query = useBooks();
  const view = usePageView(query);
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState error={view.error} onRetry={() => void query.refetch()} />
    );
  if (view.kind === "empty")
    return (
      <EmptyState
        title="No Books Listened To"
        message="No audiobooks were played in this timeframe. Press play on one and check back later!"
      />
    );
  const books = view.data;
  const hours = hoursListened(books);

  return (
    <PageContainer>
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              You Listened to {books.length}{" "}
              {books.length === 1 ? "Book" : "Books"}
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              {hours} {hours === 1 ? "hour" : "hours"} of audiobooks
            </p>
            {books.length > MAX_DISPLAY_ITEMS && (
              <p style={{ color: "var(--gray-12)" }}>
                Showing the {MAX_DISPLAY_ITEMS} you listened to most
              </p>
            )}
          </div>
          <Grid columns={{ initial: "2", sm: "3", md: "4", lg: "5" }} gap="4">
            {books.slice(0, MAX_DISPLAY_ITEMS).map((book) => (
              <BookCard key={book.item.id} book={book} />
            ))}
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
}
