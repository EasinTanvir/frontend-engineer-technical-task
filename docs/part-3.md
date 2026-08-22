# Part 3 — Thought Process Write-up

## Part 1 — Architecture, Libraries, and Approach

### Architecture

Since the application is built with Next.js, I chose the **App Router** architecture. I separated the chat experience into its own layout so that the chat-related UI and navigation can remain consistent while users move between conversations.

The main chat structure is organized around:

- A dedicated chat layout for the authenticated chat experience.
- A conversation list for direct and group conversations.
- A dynamic conversation route for viewing message history.
- Client-side data fetching and caching for conversations, users, and messages.
- Socket.io for real-time message and conversation updates.
- Reusable custom hooks for shared client-side logic.
- A centralized Axios instance for consistent API communication.
- Server and client components where appropriate to keep the application structure clean and maintainable.

The conversation message page uses a dynamic route based on the conversation ID, allowing each conversation to have its own URL while sharing the same chat layout.

### Custom Hooks and Reusable Logic

I used **custom React hooks** to extract reusable client-side logic from UI components.

Instead of keeping API-related logic, Socket.io subscriptions, conversation handling, or other state-related logic directly inside components, I moved reusable behavior into dedicated hooks where appropriate.

This provides a few benefits:

- Keeps UI components focused primarily on presentation.
- Makes complex components easier to read and maintain.
- Allows the same logic to be reused across multiple components.
- Makes individual pieces of functionality easier to test and reason about.
- Keeps the overall architecture cleaner as the application grows.

This separation also makes it easier to change the underlying implementation without heavily modifying the components that consume the logic.

### API Client and Axios Instance

For API communication, I use **Axios** with a centralized Axios instance instead of repeatedly defining the API base URL and common configuration for every request.

The Axios instance contains the shared API configuration, such as the base URL and common request behavior.

This provides a single place to manage API configuration and keeps individual API calls concise.

Instead of repeatedly defining the API base URL for every request, the application can use the configured Axios instance directly.

This improves consistency and makes it easier to change the API configuration later without updating every individual request.

### Authentication Approach

After a successful login, the backend returns a JWT token rather than automatically setting an authentication cookie.

Because of this, I use two mechanisms:

1. **HttpOnly cookie** — used for server-side authentication and private route protection.
2. **localStorage** — used by the client-side application where the JWT is required for API requests and Socket.io authentication.

The HttpOnly cookie cannot be accessed directly by JavaScript, which provides better protection for the server-side authentication mechanism and allows the application to determine whether a user is authenticated before rendering protected pages.

When the user logs out, the application clears the authentication state and removes the stored credentials.

This approach has a trade-off. Ideally, the backend would set the authentication cookie itself using a secure `Set-Cookie` response. Since the provided API only returns the JWT in the response body, the frontend needs to synchronize the authentication state between the cookie and client-side storage. This introduces additional complexity and requires careful handling during login and logout.

I also recognize that keeping the JWT in localStorage means it can potentially be accessed by JavaScript in the event of an XSS vulnerability. Therefore, the HttpOnly cookie provides an important server-side protection mechanism, but the overall architecture still depends on maintaining strong frontend security practices.

### Data Fetching and Client-Side Caching

I used **TanStack Query** primarily for **client-side caching**, request lifecycle handling, and synchronization of API data with the UI.

The main reasons were:

- Avoiding unnecessary API requests.
- Caching previously fetched conversations and user searches.
- Managing loading and error states consistently.
- Keeping fetched data available across components.
- Supporting cursor-based message pagination.
- Making it easier to update cached data when real-time Socket.io events arrive.

For example, when a user searches for another user, the result can be stored in the query cache so that repeating the same search does not always require another request.

Similarly, conversation and message data can be cached and updated rather than rebuilding the entire application state manually.

This provides a better user experience while also reducing unnecessary requests to the backend.

### Real-Time Communication

For real-time functionality, I used **Socket.io Client**. The real-time architecture handles both direct conversations and group conversations, with the frontend reacting to server events and updating the UI without requiring a page reload.

#### Direct Conversation Real-Time Behavior

For direct conversations, there is an important limitation in the provided backend event system.

For example, if **User A** is currently on the `/chat` page and **User B** adds User A as a friend and sends a message, the new conversation is received in real time and is immediately added to User A's conversation list without requiring a page reload.

I also maintain the **unread message count on the client side**, because the provided backend does not expose unread-count data. When a new message arrives, the frontend updates the local unread state. When the user opens the conversation, the conversation is considered read and the local unread count is cleared.

However, when a new direct conversation is created, the backend does not provide a dedicated conversation-creation event. Because of this, User A cannot immediately know that a new direct conversation has been created until User B sends a message.

Therefore, the flow is:

1. User B creates a direct conversation with User A.
2. User A does not receive a dedicated conversation-created event.
3. Once User B sends a message, User A receives the real-time message event.
4. The conversation is then immediately added/updated in User A's conversation list.
5. The unread count is updated locally.

This behavior is documented as a backend limitation rather than something that can be completely solved from the frontend.

#### Group Conversation Real-Time Behavior

Group conversations have more complete real-time event support through the `conversation:update` event.

For example, if **User A** adds another user to a group, the `conversation:update` event is received by the relevant group members. The frontend can then update the conversation data immediately without requiring a page reload.

This allows the sidebar and group conversation UI to reflect changes such as:

- A new member being added.
- Group member count changes.
- Group membership changes.
- Other conversation metadata updates.

For example, when a new member is added to a group, the **group member count is immediately updated for the existing members** without requiring them to refresh the page.

### Group Removal Handling

I also handled the real-time case where a user is removed from a group.

For example, if User A is currently viewing:

`/chat/conversation/:id/messages`

and the group administrator removes User A from the group, the frontend reacts to the real-time conversation update immediately.

The UI then:

- Shows that you have been removed from this group.
- Disables the ability to send new messages in that conversation.
- Removes the group conversation from User A's conversation list.
- Prevents User A from continuing to interact with the removed conversation.

This avoids leaving the user on a conversation where they no longer have access.

### User Leaving a Group

The same behavior is handled when a user voluntarily leaves a group.

When User A leaves the group:

1. The group conversation is removed from User A's conversation list.
2. If User A is currently viewing the group conversation, they are redirected back to `/chat`.
3. The user can no longer send messages to that group.
4. The conversation disappears immediately from the current user's conversation list without requiring a page reload.

This keeps the UI consistent with the user's current membership status.

### Group Member Count Synchronization

Group membership changes are also reflected in real time.

For example, if an administrator adds a new member to a group, the backend sends the appropriate conversation update event. The frontend processes this event and updates the cached conversation data.

As a result, all relevant group members can immediately see the updated **group member count** without refreshing the page.

This demonstrates how Socket.io events and TanStack Query's client-side cache work together:

### Form and Validation

I used **React Hook Form** for form management and **Zod** for schema-based validation.

This is used for validating user input such as:

- Login information.
- Group creation forms.
- Message-related input.
- Other client-side form requirements.

For phone numbers specifically, I used **libphonenumber-js** together with **react-phone-number-input** to provide a better phone-number input experience and validation.

Using validation on the client prevents obviously invalid data from being submitted and provides immediate feedback to the user.

### Component and UI Architecture

I tried to keep UI components focused on their specific responsibilities rather than placing all application logic inside large components.

Reusable UI elements are separated where appropriate, while business and data-fetching logic is extracted into hooks and supporting modules.

This makes the component hierarchy easier to understand and helps avoid unnecessary duplication.

I also used **Framer Motion** for UI animations and transitions while keeping the animations separate from the core application logic.

### Routing Architecture

The chat interface uses nested routes through the Next.js App Router.

The general structure separates:

- The main chat page.
- The conversation list.
- Individual conversation views.
- Shared chat layout components.

The dynamic conversation route allows the conversation ID to determine which conversation is displayed without duplicating the overall chat UI.

This also makes direct navigation to a specific conversation possible through its URL.

### Other Libraries

The main libraries used in Part 1 include:

- **TanStack Query** — client-side caching, request lifecycle handling, and pagination.
- **Axios** — HTTP API communication through a centralized Axios instance.
- **React Hook Form** — form state management.
- **Zod** — schema validation.
- **libphonenumber-js** — phone-number validation and parsing.
- **react-phone-number-input** — phone-number input UI.
- **Socket.io Client** — real-time messaging and conversation updates.
- **Framer Motion** — UI animations and transitions.
- **Lucide React** — consistent iconography.
- **Sonner** — toast notifications.
- **@hookform/resolvers** — integration between React Hook Form and Zod.

### Trade-offs

The main trade-off in the architecture was balancing simplicity with a production-like structure.

Using TanStack Query, Socket.io, custom hooks, centralized API configuration, form validation, and separate authentication mechanisms introduces more moving parts than a simple React state-based implementation.

However, these choices make the application easier to maintain and provide better handling for caching, asynchronous requests, real-time updates, reusable logic, API communication, and validation.

One of the important trade-offs was also working within the capabilities of the provided backend API. Some real-time behaviors, particularly direct-conversation creation, could not be handled immediately because the backend does not provide a dedicated event for that action. Rather than introducing unnecessary polling or workarounds, I handled the available events carefully and documented the limitation.

For a small prototype, some of these abstractions could be considered unnecessary. For this assignment, I preferred an architecture that could reasonably scale beyond the initial implementation while keeping individual components and responsibilities manageable.

---

## Part 2 — Landing Page Design

I treated the landing page as the **first impression of the application** rather than simply another route.

A user visiting the landing page should be able to understand what the application is and what they can do with it before entering the actual chat experience.

The design therefore focuses on visually communicating the core functionality of the application, including:

- One-to-one conversations.
- Group conversations.
- Real-time messaging.
- A modern chat experience.
- Responsive behavior across different screen sizes.

I intentionally kept the visual direction relatively simple and focused rather than filling the page with unnecessary sections.

The goal was to create a positive first impression while maintaining visual consistency with the actual chat application.

I also considered responsiveness throughout the design so that the landing page and chat experience remain usable across desktop and smaller screen sizes.

Given more time, I would continue refining the visual system, animations, spacing, and micro-interactions to make the overall experience feel even more polished.

---

## Part 3 — AI Usage

I used AI tools during the development process, primarily **Claude** and **OpenAI/ChatGPT**. (Free Version)

I used AI for tasks such as:

- Exploring UI and design ideas.
- Drafting and refining API documentation.
- Reviewing implementation approaches.
- Refactoring suggestions.
- Debugging assistance.
- Exploring possible solutions when I encountered implementation issues.

However, I did not blindly copy and paste AI-generated code into the project.

I treated the AI output as a development aid rather than as the source of truth. I reviewed the suggestions, tested them against the actual project and API behavior, identified incorrect assumptions, and either modified the solution myself or provided additional context and prompts to obtain a more appropriate solution.

For the API documentation in particular, I used the AI to help structure and improve the documentation, but I verified the actual API behavior against the provided Swagger documentation and the live API responses.

The final implementation and architectural decisions were therefore based on my own understanding of the application requirements and the behavior I observed while integrating with the API.

---

## Part 4 — What I Would Improve With More Time

The first area I would improve is the **UI and visual polish**.

With additional time, I would refine:

- Animation and transition details.
- Micro-interactions.
- Message-list interactions.
- Responsive layouts.
- Empty and loading states.
- Accessibility details.
- Overall visual consistency.

The second major area would be **testing**.

I would add more automated tests covering:

- Authentication flows.
- User search.
- Direct conversation creation.
- Group creation and membership changes.
- Message sending.
- Cursor-based message pagination.
- Real-time Socket.io events.
- Error and loading states.
- Authentication and logout behavior.

I would also test the application specifically for unnecessary API requests to ensure that caching and real-time updates are working as intended and that the frontend does not repeatedly request data that is already available locally.

Finally, with more time I would improve resilience around real-time communication, including reconnect behavior, synchronization after temporary network failures, and more robust handling of edge cases when multiple clients modify the same conversation simultaneously.

---

## API Issues and Observations

During integration with the provided API, I identified several behaviors and inconsistencies that required frontend-side handling or workarounds.

### 1. Inconsistent Phone Number Formatting

Phone-number formatting is not completely consistent across API endpoints. Some responses include the `+` prefix, while others return the phone number without it.

To make the frontend behavior consistent, I normalize phone numbers before performing operations such as search and comparison.

### 2. Phone Number Search Does Not Work

The `/user/search?q=` endpoint does not appear to support searching by phone number correctly.

I tested multiple approaches, including removing the `+` prefix from the search query. In the current implementation, if a user searches with a number such as `+880...`, the frontend automatically removes the `+` and sends only the numeric portion (for example, `880...`). However, the API still does not return the expected user when searching by phone number.

As a result, this appears to be an API-side limitation rather than a frontend formatting issue.

### 3. User Name Search Is Case-Sensitive

The `/user/search?q=` endpoint also appears to perform case-sensitive name matching.

For example, if a user is registered as `Easin`, searching for `easin` does not return the user.

For a production chat application, case-insensitive search would provide a much better user experience. Ideally, the API should normalize or perform case-insensitive matching for name searches.

### 4. Inconsistent Real-Time Conversation Updates

There is an inconsistency in the real-time conversation update behavior.

When a **group conversation** is created, participants receive a `conversation:update` event, allowing their conversation list to update immediately.

However, when a **direct conversation** is created, the recipient does not appear to receive a corresponding `conversation:update` event. As a result, the recipient cannot immediately see the newly created conversation.

The conversation only becomes visible to the recipient after a message is sent and the recipient receives the corresponding `message:new` event.

I handled this behavior on the frontend by relying on the incoming message event to update the conversation state when necessary.

### Summary

These behaviors did not prevent the application from functioning, but they required additional frontend handling. In a production environment, I would recommend addressing phone-number normalization, making user search case-insensitive, supporting phone-number search consistently, and ensuring that direct and group conversation creation trigger consistent real-time events.

Overall, the implementation prioritized a clean user experience, predictable client-side state management, efficient API usage, and real-time synchronization while keeping the architecture maintainable.
