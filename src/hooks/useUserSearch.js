"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  sanitizeSearchQuery,
  searchableCharacterCount,
} from "../lib/chat/format";
import { searchUsers } from "../services/user-service";

const MIN_SEARCH_CHARACTERS = 3;

export function useUserSearch(query, excludedUserId) {
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const sanitizedQuery = useMemo(() => sanitizeSearchQuery(query), [query]);
  const isEligible =
    searchableCharacterCount(sanitizedQuery) >= MIN_SEARCH_CHARACTERS;
  const compactQuery = debouncedQuery.replace(/\s/g, "");

  const wasEligibleRef = useRef(isEligible);

  useEffect(() => {
    if (!isEligible) {
      wasEligibleRef.current = false;
    }

    const timer = window.setTimeout(
      () => {
        if (isEligible) {
          wasEligibleRef.current = true;
          setDebouncedQuery(sanitizedQuery);
        } else {
          setDebouncedQuery("");
        }
      },
      isEligible ? 500 : 0,
    );
    return () => window.clearTimeout(timer);
  }, [isEligible, sanitizedQuery]);

  const searchQuery = useQuery({
    queryKey: ["user-search", debouncedQuery],
    queryFn: () => searchUsers(debouncedQuery),
    enabled: Boolean(debouncedQuery),
  });

  const results = useMemo(() => {
    if (!searchQuery.data) return [];

    return searchQuery.data.filter((person) => {
      if (person._id === excludedUserId) return false;
      const nameMatches = person.name?.includes(debouncedQuery);
      const phoneMatches = sanitizeSearchQuery(person.phone || "")
        .replace(/\s/g, "")
        .includes(compactQuery);
      return nameMatches || phoneMatches;
    });
  }, [compactQuery, debouncedQuery, excludedUserId, searchQuery.data]);

  const hasSearched = Boolean(debouncedQuery) && Boolean(searchQuery.data);
  const hasError = Boolean(debouncedQuery) && Boolean(searchQuery.error);

  return {
    results,
    loading: searchQuery.isFetching,

    searched: hasSearched,
    failed: hasError,
    sanitizedQuery,
    isEligible,
  };
}
