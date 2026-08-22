"use client";

import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "../services/chat-service";

export function useCurrentUser(enabled = true) {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
    enabled,
  });
}
