import { memo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const STAR_COUNT = 20;

type StarPosition = { left: string; top: string };

function randomStarPositions(): StarPosition[] {
  return Array.from({ length: STAR_COUNT }, () => ({
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
  }));
}

function BlinkingStars() {
  // Positions are picked once per mount so the stars stay put across renders.
  const [stars] = useState(randomStarPositions);

  return (
    <AnimatePresence>
      {stars.map((position, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 0.7, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "reverse",
            delay: i * 0.1,
          }}
          className="absolute w-2 h-2 bg-yellow-200 rounded-full"
          style={position}
        />
      ))}
    </AnimatePresence>
  );
}

export default memo(BlinkingStars);
