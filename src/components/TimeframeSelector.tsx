import { useEffect, useState } from "react";
import { styled } from "@stitches/react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useTimeframe } from "@/features/timeframe/useTimeframe";
import { historyStartsLate } from "@/state/timeframe";

/** Picks the review window. Both copies (splash, side nav) share the Timeframe machine. */
const TimeframeSelector = () => {
  const { selected, options, firstPlay, select } = useTimeframe();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".timeframe-selector")) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <SelectorContainer className="timeframe-selector" data-testid="timeframe">
      <CurrentSelection
        role="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{selected.name}</span>
        <TimeframeDescription>{selected.description}</TimeframeDescription>
        <DropdownIcon isOpen={isOpen}>▼</DropdownIcon>
      </CurrentSelection>
      {firstPlay && historyStartsLate(selected, firstPlay) && (
        <Hint>
          History starts {format(firstPlay, "MMM d, yyyy")}. If that looks too
          recent, ask the server owner to check the Playback Reporting
          retention.
        </Hint>
      )}

      {isOpen && (
        <DropdownMenu
          as={motion.div}
          role="listbox"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {options.map((timeframe) => (
            <DropdownItem
              key={timeframe.id}
              role="option"
              aria-selected={timeframe.id === selected.id}
              isSelected={timeframe.id === selected.id}
              onClick={() => {
                select(timeframe.id);
                setIsOpen(false);
              }}
            >
              <span>{timeframe.name}</span>
              <TimeframeDescription>
                {timeframe.description}
              </TimeframeDescription>
            </DropdownItem>
          ))}
        </DropdownMenu>
      )}
    </SelectorContainer>
  );
};

const SelectorContainer = styled("div", {
  position: "relative",
  width: "100%",
  maxWidth: "300px",
  margin: "0 auto 20px",
  zIndex: 100,
});

const CurrentSelection = styled("div", {
  display: "flex",
  flexDirection: "column",
  padding: "10px 15px",
  backgroundColor: "rgba(255, 255, 255, 0.15)",
  borderRadius: "8px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  position: "relative",

  "&:hover": {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },

  span: {
    fontWeight: "bold",
    color: "white",
  },
});

const TimeframeDescription = styled("small", {
  color: "rgba(255, 255, 255, 0.7)",
  fontSize: "0.8rem",
  marginTop: "2px",
});

const Hint = styled("small", {
  display: "block",
  color: "rgba(255, 255, 255, 0.8)",
  fontSize: "0.75rem",
  marginTop: "6px",
  lineHeight: 1.3,
});

const DropdownIcon = styled("div", {
  position: "absolute",
  right: "15px",
  top: "50%",
  transform: "translateY(-50%)",
  color: "white",
  fontSize: "0.8rem",
  transition: "transform 0.2s ease",

  variants: {
    isOpen: {
      true: {
        transform: "translateY(-50%) rotate(180deg)",
      },
    },
  },
});

const DropdownMenu = styled("div", {
  position: "absolute",
  top: "calc(100% + 5px)",
  left: 0,
  right: 0,
  backgroundColor: "rgba(45, 0, 247, 0.95)",
  backdropFilter: "blur(10px)",
  borderRadius: "8px",
  boxShadow: "0 5px 15px rgba(0, 0, 0, 0.3)",
  maxHeight: "300px",
  overflowY: "auto",
  border: "1px solid rgba(255, 255, 255, 0.1)",
});

const DropdownItem = styled("div", {
  padding: "10px 15px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  display: "flex",
  flexDirection: "column",

  "&:hover": {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },

  span: {
    color: "white",
  },

  variants: {
    isSelected: {
      true: {
        backgroundColor: "rgba(255, 215, 0, 0.2)",

        "&:hover": {
          backgroundColor: "rgba(255, 215, 0, 0.3)",
        },

        span: {
          fontWeight: "bold",
        },
      },
    },
  },
});

export default TimeframeSelector;
