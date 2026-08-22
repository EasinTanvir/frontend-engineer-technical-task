# Chorus Chat API Reference

This document describes the external API used by the Chorus frontend. The official request-focused Swagger documentation is available at:

<https://frontend-task-chatapp.onrender.com/docs/>

## Connection Details

| Item             | Value                                            |
| ---------------- | ------------------------------------------------ |
| REST base URL    | `https://frontend-task-chatapp.onrender.com/api` |
| Socket.io origin | `https://frontend-task-chatapp.onrender.com`     |
| Authentication   | JWT bearer token                                 |
| Content type     | `application/json`                               |

The Swagger specification documents requests but intentionally does not define complete response schemas or status codes. The response shapes below were observed from the live integration and are the shapes normalized by the frontend. Error status codes should therefore be treated as API-dependent and handled through the response body when available.

## Authentication

### `POST /auth/login`

Logs in an existing user or automatically registers a new phone number. There is no separate registration endpoint.

Authentication: none.

Request body:

```json
{
  "phone": "+15551234567",
  "name": "Ada Lovelace"
}
```

Observed success response:

```json
{
  "token": "<jwt>",
  "user": {
    "_id": "user-id",
    "name": "Ada Lovelace",
    "phone": "+15551234567",
    "createdAt": "2026-08-21T10:00:00.000Z"
  }
}
```

The frontend stores the token in an httpOnly session cookie through a Server Action and in `localStorage` for browser Axios requests. Tokens are never logged or committed.

### `GET /auth/me`

Returns the currently authenticated user.

Authentication: bearer token required.

Observed response:

```json
{
  "_id": "user-id",
  "name": "Ada Lovelace",
  "phone": "+15551234567",
  "createdAt": "2026-08-21T10:00:00.000Z"
}
```

## Users

### `GET /users/search`

Searches users by name or phone number.

Authentication: bearer token required.

Query parameters:

| Name | Type   | Required | Description                                                                  |
| ---- | ------ | -------- | ---------------------------------------------------------------------------- |
| `q`  | string | yes      | Search keyword. The frontend waits for at least three searchable characters. |

Observed response:

```json
[
  {
    "_id": "user-id",
    "name": "Grace Hopper",
    "phone": "+15550001111"
  }
]
```

The frontend debounces the request, caches results by normalized keyword, excludes the current user, and performs the final name/phone matching locally.

## Conversations

### `GET /conversations`

Returns all direct and group conversations available to the current user.

Authentication: bearer token required.

Observed response envelope:

```json
{
  "data": [
    {
      "_id": "conversation-id",
      "type": "direct",
      "participant": {
        "_id": "user-id",
        "name": "Grace Hopper",
        "phone": "+15550001111"
      },
      "lastMessage": {
        "_id": "message-id",
        "text": "Hello",
        "sender": "user-id",
        "createdAt": "2026-08-21T10:05:00.000Z"
      },
      "updatedAt": "2026-08-21T10:05:00.000Z"
    }
  ]
}
```

Group list items additionally include `name`, `createdBy`, `admins`, and populated `participants`.

### `POST /conversations`

Creates or opens a direct conversation.

Authentication: bearer token required.

Request body:

```json
{
  "userId": "other-user-id"
}
```

Observed response:

```json
{
  "_id": "conversation-id",
  "participants": ["current-user-id", "other-user-id"],
  "createdAt": "2026-08-21T10:00:00.000Z"
}
```

The response contains participant IDs rather than populated participant names. The creator keeps the selected search result locally until the conversation list is refreshed. Direct conversation creation does not emit `conversation:updated` to the recipient; the recipient first learns about the conversation through the first `message:new` event.

### `GET /conversations/{id}/messages`

Returns message history for a conversation.

Authentication: bearer token required.

Path parameter:

| Name | Type   | Required | Description      |
| ---- | ------ | -------- | ---------------- |
| `id` | string | yes      | Conversation ID. |

Query parameters:

| Name     | Type   | Required | Description                               |
| -------- | ------ | -------- | ----------------------------------------- |
| `limit`  | number | no       | Maximum number of messages to return.     |
| `before` | string | no       | Message ID used to request an older page. |

Observed response:

```json
{
  "messages": [
    {
      "_id": "message-id",
      "conversation": "conversation-id",
      "sender": "user-id",
      "text": "Hello",
      "createdAt": "2026-08-21T10:05:00.000Z"
    }
  ],
  "hasMore": false
}
```

The frontend caches initial history with TanStack Query and merges older pages into the cached chronological list.

### `POST /conversations/group`

Creates a group conversation. The creator becomes an admin. The API requires a group of at least three members, so the frontend asks the creator to select at least two other participants.

Authentication: bearer token required.

Request body:

```json
{
  "name": "Product crew",
  "participantIds": ["user-id-1", "user-id-2"]
}
```

Observed response shape:

```json
{
  "_id": "conversation-id",
  "type": "group",
  "name": "Product crew",
  "createdBy": "user-id",
  "admins": ["user-id"],
  "participants": [
    { "_id": "user-id", "name": "Ada Lovelace", "phone": "+15551234567" }
  ],
  "createdAt": "2026-08-21T10:00:00.000Z",
  "updatedAt": "2026-08-21T10:00:00.000Z"
}
```

### `POST /conversations/{id}/participants`

Adds members to a group. Admin only.

Request body:

```json
{
  "userIds": ["user-id"]
}
```

The observed response is the updated group object with populated participants.

### `DELETE /conversations/{id}/participants/{userId}`

Removes a member from a group. A member can pass their own ID to leave the group.

The observed response is the updated group object with populated participants.

### `POST /conversations/{id}/admins`

Promotes an existing group member to admin. Admin only.

Request body:

```json
{
  "userId": "user-id"
}
```

The observed response is the updated group object with the changed `admins` array.

### `PATCH /conversations/{id}`

Renames a group. Admin only.

Request body:

```json
{
  "name": "Updated group name"
}
```

The observed response is the updated group object.

## Messages

### `POST /messages`

Sends a message to a direct or group conversation.

Authentication: bearer token required.

Request body:

```json
{
  "conversationId": "conversation-id",
  "text": "Hello there"
}
```

Observed response:

```json
{
  "_id": "message-id",
  "conversation": "conversation-id",
  "sender": "user-id",
  "text": "Hello there",
  "createdAt": "2026-08-21T10:05:00.000Z"
}
```

The frontend rejects empty or whitespace-only messages before making this request.

## System

### `GET /health`

Unauthenticated service health check. The exact response body is not specified by the Swagger contract and is not required by the frontend.

## Real-time API

Socket.io is connected to the service root, not the REST `/api` path.

```js
const socket = io("https://frontend-task-chatapp.onrender.com", {
  auth: { token },
});
```

### Client to server: `message:send`

```json
{
  "conversationId": "conversation-id",
  "text": "Hello there"
}
```

### Server to client: `message:new`

Observed payload:

```json
{
  "message": {
    "id": "message-id",
    "conversation": "conversation-id",
    "sender": "user-id",
    "text": "Hello there",
    "createdAt": "2026-08-21T10:05:00.000Z"
  }
}
```

### Server to client: `conversation:updated`

Observed payload:

```json
{
  "conversation": {
    "_id": "conversation-id",
    "type": "group",
    "name": "Product crew",
    "admins": ["user-id"],
    "participants": [
      { "_id": "user-id", "name": "Ada Lovelace", "phone": "+15551234567" }
    ]
  }
}
```

This event is emitted for group creation and group changes, including rename, membership, and admin updates. The frontend uses the participant list to remove access for removed members, restore access for rejoined members, and update member counts for remaining members.
