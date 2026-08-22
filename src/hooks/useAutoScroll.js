"use client";

import { useEffect, useRef, useState } from "react";

export function useAutoScroll(items, resetKey) {
  const containerRef = useRef(null);
  const [atBottom, setAtBottom] = useState(true);
  const [unread, setUnread] = useState(0);
  const previousCount = useRef(0);

  function scrollToBottom(behavior = "smooth") {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior,
    });
    setUnread(0);
  }

  useEffect(() => {
    previousCount.current = 0;
    setUnread(0);
    setAtBottom(true);
  }, [resetKey]);

  function onScroll() {
    const element = containerRef.current;
    if (!element) return;
    const isNearBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight < 96;
    setAtBottom(isNearBottom);
    if (isNearBottom) setUnread(0);
  }

  useEffect(() => {
    if (!items.length) return;
    if (previousCount.current === 0 || atBottom)
      scrollToBottom(previousCount.current === 0 ? "auto" : "smooth");
    else if (items.length > previousCount.current)
      setUnread((count) => count + 1);
    previousCount.current = items.length;
  }, [items.length, atBottom]);

  return { containerRef, unread, onScroll, scrollToBottom };
}
