import { styled } from "@stitches/react";
import { Button, Card } from "@radix-ui/themes";
import type { Variants } from "framer-motion";

export const HelpText = styled("p", {
  fontSize: "0.75rem",
  color: "#666",
  marginTop: "0.25rem",
  marginBottom: "0.5rem",
});

export const Note = styled("div", {
  fontSize: "0.875rem",
  color: "#2D00F7",
  marginTop: "2rem",
  opacity: 0.9,
});

export const StyledCard = styled(Card, {
  width: "100%",
  maxWidth: "500px",
  padding: "40px",
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  // The page's text is white for its dark background. The card is white, so text on it
  // that sets no colour of its own (the heading, the field labels) needs a dark one.
  color: "#1c2024",
  backdropFilter: "blur(10px)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  borderRadius: "16px",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
});

export const SubmitButton = styled(Button, {
  backgroundColor: "#FFD700 !important",
  color: "#2D00F7 !important",
  fontWeight: "bold",
  cursor: "pointer",
  transition: "all 0.2s ease",
  boxShadow: "0 0 20px rgba(255, 215, 0, 0.3)",
  border: "none",
  width: "100%",
  "&:hover": {
    backgroundColor: "#FFF000 !important",
    transform: "scale(1.02)",
    boxShadow: "0 0 30px rgba(255, 215, 0, 0.5)",
  },
  "&:disabled": { opacity: 0.7, cursor: "not-allowed", transform: "none" },
});

export const inputStyle = {
  width: "100%",
  padding: "10px",
  fontSize: "16px",
  borderRadius: "6px",
  border: "1px solid #ccc",
};

export const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};
