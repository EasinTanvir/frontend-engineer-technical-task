import apiClient from "../lib/api/client";

export const getCurrentUser = () =>
  apiClient.get("/auth/me").then((r) => r.data);

export const getConversations = () =>
  apiClient.get("/conversations").then((r) => r.data.data || []);

export const startConversation = (userId) =>
  apiClient.post("/conversations", { userId }).then((r) => r.data);

export const getMessages = (id, params) =>
  apiClient
    .get(`/conversations/${id}/messages`, { params })
    .then((r) => r.data);

export const sendMessage = (conversationId, text) =>
  apiClient.post("/messages", { conversationId, text }).then((r) => r.data);

export const createGroup = (name, participantIds) =>
  apiClient
    .post("/conversations/group", { name, participantIds })
    .then((r) => r.data);

export const renameGroup = (id, name) =>
  apiClient.patch(`/conversations/${id}`, { name }).then((r) => r.data);

export const addParticipants = (id, userIds) =>
  apiClient
    .post(`/conversations/${id}/participants`, { userIds })
    .then((r) => r.data);

export const removeParticipant = (id, userId) =>
  apiClient
    .delete(`/conversations/${id}/participants/${userId}`)
    .then((r) => r.data);

export const promoteAdmin = (id, userId) =>
  apiClient.post(`/conversations/${id}/admins`, { userId }).then((r) => r.data);
