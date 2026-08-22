# Chorus Chat API Reference

This document describes the external API used by the Chorus frontend.

The official request-focused Swagger documentation is available at:

https://frontend-task-chatapp.onrender.com/docs/

---

## Connection Details

| Item             | Value                                            |
| ---------------- | ------------------------------------------------ |
| REST base URL    | `https://frontend-task-chatapp.onrender.com/api` |
| Socket.io origin | `https://frontend-task-chatapp.onrender.com`     |
| Authentication   | JWT Bearer token                                 |
| Content type     | `application/json`                               |

The Swagger documentation primarily describes the available requests. The response shapes documented below are based on the observed live API responses and the shapes normalized by the frontend.

Unless otherwise stated, endpoints under `/api` require a valid JWT Bearer token.

---

## Authentication

### `POST /auth/login`

Logs in an existing user or automatically registers a new user using their phone number.

There is no separate registration endpoint.

**Authentication:** None

#### Request Body

```json
{
  "phone": "+15551234567",
  "name": "Ada Lovelace"
}
```

#### Observed Success Response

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

The returned JWT token is used to authenticate subsequent API requests.

---

### `GET /auth/me`

Returns the currently authenticated user.

**Authentication:** Bearer token required

#### Observed Response

```json
{
  "_id": "user-id",
  "name": "Ada Lovelace",
  "phone": "+15551234567",
  "createdAt": "2026-08-21T10:00:00.000Z"
}
```

---

## Users

### `GET /users/search`

Searches for users by name or phone number.

**Authentication:** Bearer token required

#### Query Parameters

| Name | Type   | Required | Description                                                                                                                   |
| ---- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `q`  | string | Yes      | Search keyword. The frontend waits until at least three searchable characters have been entered before performing the search. |

#### Observed Response

```json
[
  {
    "_id": "user-id",
    "name": "Grace Hopper",
    "phone": "15550001111"
  }
]
```

### Phone Number Formatting

The API does not consistently return phone numbers with the `+` prefix.

For example, `GET /auth/me` may return:

```json
{
  "phone": "+15551234567"
}
```

while `GET /users/search` may return:

```json
{
  "phone": "15551234567"
}
```

Therefore, the frontend should not assume that the `+` prefix is always present in API responses.

---

## Conversations

### `GET /conversations`

Returns all direct and group conversations available to the currently authenticated user.

**Authentication:** Bearer token required

#### Observed Response

```json
{
  "data": [
    {
      "_id": "6a89264be5d6aac97526efa8",
      "type": "group",
      "lastMessage": {
        "text": "heeelllllooo",
        "sender": "6a892083e5d6aac97526b9e6",
        "createdAt": "2026-08-22T04:37:34.230Z"
      },
      "updatedAt": "2026-08-22T04:44:53.857Z",
      "name": "FriendsUpdate",
      "createdBy": "6a89260fe5d6aac97526ece5",
      "admins": ["6a89260fe5d6aac97526ece5"],
      "participants": [
        {
          "_id": "6a89260fe5d6aac97526ece5",
          "name": "Online101",
          "phone": "+8801641707070"
        },
        {
          "_id": "6a892621e5d6aac97526edc3",
          "name": "Online501",
          "phone": "+8801257840801"
        },
        {
          "_id": "6a892083e5d6aac97526b9e6",
          "name": "tanvir",
          "phone": "01614081442"
        }
      ]
    },
    {
      "_id": "6a89262de5d6aac97526ee4e",
      "type": "direct",
      "lastMessage": {
        "text": "ho",
        "sender": "6a892621e5d6aac97526edc3",
        "createdAt": "2026-08-22T04:34:31.767Z"
      },
      "updatedAt": "2026-08-22T04:34:32.002Z",
      "participant": {
        "_id": "6a892621e5d6aac97526edc3",
        "name": "Online501",
        "phone": "+8801257840801"
      }
    }
  ]
}
```

### Conversation Types

- `direct` — A one-to-one conversation between two users.
- `group` — A group conversation containing multiple participants.

Group conversations additionally include:

- `name`
- `createdBy`
- `admins`
- `participants`

The `participants` array contains populated user objects.

---

### `POST /conversations`

Creates or opens a direct conversation with another user.

**Authentication:** Bearer token required

#### Request Body

```json
{
  "userId": "other-user-id"
}
```

#### Observed Response

```json
{
  "_id": "conversation-id",
  "participants": ["current-user-id", "other-user-id"],
  "createdAt": "2026-08-21T10:00:00.000Z"
}
```

The response contains participant IDs rather than populated participant objects.

The frontend keeps the selected search result locally until the conversation list is refreshed.

Creating a direct conversation does not emit a `conversation:updated` event to the recipient. The recipient first learns about the conversation when the first `message:new` event is emitted.

---

### `GET /conversations/{id}/messages`

Returns messages for a specific conversation using **cursor-based pagination**.

**Authentication:** Bearer token required

#### Path Parameters

| Name | Type   | Required | Description                                                    |
| ---- | ------ | -------- | -------------------------------------------------------------- |
| `id` | string | Yes      | The ID of the conversation whose messages should be retrieved. |

#### Query Parameters

| Name     | Type    | Required | Description                                                                                                                        | Example      |
| -------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `limit`  | integer | No       | Maximum number of messages to return per page.                                                                                     | `20`         |
| `before` | string  | No       | Cursor used to fetch messages older than the specified message. Pass the message ID returned from the previous page as the cursor. | `message-id` |

### Cursor-Based Pagination

This endpoint uses **cursor-based pagination** rather than page-number pagination.

The initial request does not require a `before` cursor:

```http
GET /api/conversations/{id}/messages?limit=20
```

The API returns the first page of messages along with a `hasMore` flag:

```json
{
  "messages": [
    {
      "_id": "message-id-20",
      "conversation": "conversation-id",
      "sender": "user-id",
      "text": "Hello",
      "createdAt": "2026-08-21T10:05:00.000Z"
    }
  ],
  "hasMore": true
}
```

If `hasMore` is `true`, the frontend can request the next older page by passing the ID of the appropriate message as the `before` cursor:

```http
GET /api/conversations/{id}/messages?limit=20&before=message-id-20
```

The API then returns messages older than the message identified by the cursor.

### Pagination Flow

```text
Initial request
      │
      ▼
GET /conversations/{id}/messages?limit=20
      │
      ▼
20 messages + hasMore
      │
      ├── hasMore = false → No more messages
      │
      └── hasMore = true
              │
              ▼
GET /conversations/{id}/messages
    ?limit=20
    &before=<previous-cursor>
              │
              ▼
       Next older page
```

This approach allows the frontend to load older messages incrementally without relying on page numbers.

#### Example Response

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

| Field      | Type    | Description                                                                                                  |
| ---------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| `messages` | array   | Messages returned for the requested page.                                                                    |
| `hasMore`  | boolean | Indicates whether older messages are available. `true` means another page can be requested using the cursor. |

### `POST /conversations/group`

Creates a new group conversation.

The creator automatically becomes an admin.

The API requires at least three group members in total, so the frontend asks the creator to select at least two additional participants.

**Authentication:** Bearer token required

#### Request Body

```json
{
  "name": "Product crew",
  "participantIds": ["user-id-1", "user-id-2"]
}
```

#### Observed Response

```json
{
  "_id": "conversation-id",
  "type": "group",
  "name": "Product crew",
  "createdBy": "user-id",
  "admins": ["user-id"],
  "participants": [
    {
      "_id": "user-id",
      "name": "Ada Lovelace",
      "phone": "+15551234567"
    }
  ],
  "createdAt": "2026-08-21T10:00:00.000Z",
  "updatedAt": "2026-08-21T10:00:00.000Z"
}
```

---

### `POST /conversations/{id}/participants`

Adds one or more members to an existing group.

**Authentication:** Bearer token required

**Authorization:** Admin only

#### Request Body

```json
{
  "userIds": ["user-id"]
}
```

The observed response is the updated group object with populated participants.

---

### `DELETE /conversations/{id}/participants/{userId}`

Removes a member from a group.

**Authentication:** Bearer token required

**Authorization:**

- An admin can remove another member from the group.
- A user can remove themselves by leaving the group.

#### Path Parameters

| Name     | Type   | Required | Description                          |
| -------- | ------ | -------- | ------------------------------------ |
| `id`     | string | Yes      | Group conversation ID.               |
| `userId` | string | Yes      | User ID of the member being removed. |

The observed response is the updated group object with populated participants.

#### Group Owner/Admin Succession

If the group owner leaves the group, the first participant added by an admin automatically becomes an admin.

---

### `POST /conversations/{id}/admins`

Promotes an existing group member to admin.

**Authentication:** Bearer token required

**Authorization:** Admin only

A group can have multiple admins.

#### Request Body

```json
{
  "userId": "user-id"
}
```

The observed response is the updated group object with the modified `admins` array.

---

### `PATCH /conversations/{id}`

Renames an existing group.

**Authentication:** Bearer token required

**Authorization:** Admin only

#### Request Body

```json
{
  "name": "Updated group name"
}
```

The observed response is the updated group object.

---

## Messages

### `POST /messages`

Sends a message to either a direct or group conversation.

**Authentication:** Bearer token required

#### Request Body

```json
{
  "conversationId": "conversation-id",
  "text": "Hello there"
}
```

#### Observed Response

```json
{
  "_id": "message-id",
  "conversation": "conversation-id",
  "sender": "user-id",
  "text": "Hello there",
  "createdAt": "2026-08-21T10:05:00.000Z"
}
```

---

## System

### `GET /health`

Returns the health status of the backend service.

**Authentication:** None

> **Important:** This endpoint is outside the `/api` prefix.

The URL is:

`https://frontend-task-chatapp.onrender.com/health`

#### Observed Response

```json
{
  "status": "ok"
}
```

The health endpoint is an unauthenticated service health check and does not require a JWT token.

---

# Real-Time API

The application uses Socket.io for real-time messaging and conversation updates.

Socket.io connects to the service root rather than the REST `/api` path.

### Connection

```js
const socket = io("https://frontend-task-chatapp.onrender.com", {
  auth: {
    token,
  },
});
```

The JWT token is passed through the Socket.io authentication payload.

---

## Client → Server Events

### `message:send`

Sends a new message through the real-time connection.

#### Payload

```json
{
  "conversationId": "conversation-id",
  "text": "Hello there"
}
```

---

## Server → Client Events

### `message:new`

Emitted when a new message is received.

#### Observed Payload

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

The frontend uses this event to update the active conversation and conversation list in real time.

---

### `conversation:updated`

Emitted when a conversation is created or modified.

#### Observed Payload

```json
{
  "conversation": {
    "_id": "conversation-id",
    "type": "group",
    "name": "Product crew",
    "admins": ["user-id"],
    "participants": [
      {
        "_id": "user-id",
        "name": "Ada Lovelace",
        "phone": "+15551234567"
      }
    ]
  }
}
```

This event is emitted for group creation and group changes, including:

- Group rename
- Member additions
- Member removals
- Admin changes

The frontend uses the populated participant list to:

- Remove access for users who have been removed from a group.
- Restore access for users who rejoin a group.
- Update participant/member counts.
- Synchronize group metadata across connected clients.

---

## Authentication Format

For authenticated REST API requests, send the JWT token using the standard Bearer authentication header:

```http
Authorization: Bearer <jwt>
```

For Socket.io connections, pass the JWT through the Socket.io `auth` option:

```js
const socket = io("https://frontend-task-chatapp.onrender.com", {
  auth: {
    token,
  },
});
```

---

## API Endpoint Summary

| Method   | Endpoint                                        | Authentication | Purpose                         |
| -------- | ----------------------------------------------- | -------------- | ------------------------------- |
| `POST`   | `/api/auth/login`                               | No             | Login or register a user        |
| `GET`    | `/api/auth/me`                                  | Yes            | Get current user                |
| `GET`    | `/api/users/search`                             | Yes            | Search users                    |
| `GET`    | `/api/conversations`                            | Yes            | Get conversations               |
| `POST`   | `/api/conversations`                            | Yes            | Create/open direct conversation |
| `GET`    | `/api/conversations/{id}/messages`              | Yes            | Get conversation messages       |
| `POST`   | `/api/conversations/group`                      | Yes            | Create group                    |
| `POST`   | `/api/conversations/{id}/participants`          | Yes / Admin    | Add group members               |
| `DELETE` | `/api/conversations/{id}/participants/{userId}` | Yes            | Remove member / leave group     |
| `POST`   | `/api/conversations/{id}/admins`                | Yes / Admin    | Promote member to admin         |
| `PATCH`  | `/api/conversations/{id}`                       | Yes / Admin    | Rename group                    |
| `POST`   | `/api/messages`                                 | Yes            | Send message                    |
| `GET`    | `/health`                                       | No             | Service health check            |

### Socket.io Events

| Direction       | Event                  | Purpose                            |
| --------------- | ---------------------- | ---------------------------------- |
| Client → Server | `message:send`         | Send a message                     |
| Server → Client | `message:new`          | Receive a new message              |
| Server → Client | `conversation:updated` | Receive conversation/group updates |
