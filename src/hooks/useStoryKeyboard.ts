import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const isTyping = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Left/right arrow keys move through the story, unless the user is typing. */
export function useStoryKeyboard(
  previous: string | undefined,
  next: string | undefined
) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isTyping(event.target)) return;
      if (event.key === "ArrowRight" && next) void navigate(next);
      if (event.key === "ArrowLeft" && previous) void navigate(previous);
    };
    window.addEventListener("keydown", onKey);
    // Lets tests wait for the keys to be live on this page instead of sleeping.
    document.documentElement.dataset.storyKeys = pathname;
    return () => {
      window.removeEventListener("keydown", onKey);
      delete document.documentElement.dataset.storyKeys;
    };
  }, [navigate, pathname, previous, next]);
}
