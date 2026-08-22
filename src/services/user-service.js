import apiClient from "../lib/api/client";

export const searchUsers = (query) =>
  apiClient.get("/users/search", { params: { q: query } }).then((r) => r.data);
