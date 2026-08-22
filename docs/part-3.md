# Part 3: Thought Process Write-up

## Part 1: Architecture and technical decisions

Chorus is a frontend-only Next.js App Router application. The backend remains an external dependency and all business logic, persistence, authentication validation, conversations, and messages stay in the provided API.

The application uses a persistent `/chat` layout containing `ChatProvider` and the chat shell. This keeps the conversation list, current user, unread state, membership state, and Socket.io connection alive while the selected conversation route changes. The UI is split into focused components for the sidebar, conversation screen, group details, dialogs, avatars, and reusable hooks.

Axios is centralized in `src/lib/api/client.js`, where the browser interceptor attaches the bearer token from `localStorage`. Login is handled through a normal Server Action: the API response is stored in a secure cookie for route protection and in `localStorage` for browser API requests. The Next.js proxy checks only the presence of the cookie; the external API remains responsible for token validity and authorization.

TanStack Query is used for GET requests only. Current-user data, conversations, conversation messages, and user-search results have deterministic query keys and deliberate cache lifetimes. Message history is cached by conversation ID, older pages merge into the cached chronological list, and logout clears the query cache. POST, PATCH, and DELETE requests remain explicit service calls because they represent mutations rather than reusable reads.

Socket.io is deliberately kept outside React Query's request lifecycle. The context owns one socket connection and handles `message:new` and `conversation:updated`. Incoming messages update the open conversation immediately, patch message cache entries by ID, move conversation previews, and increment unread counts when appropriate. Unknown direct conversations trigger one guarded conversations reconciliation because direct creation does not emit a recipient-side conversation event. Group membership events update or remove conversations based on the authoritative participant list.

The message composer uses optimistic rendering: a temporary message appears immediately, the successful REST response replaces it, and failures roll it back while restoring the text. The auto-scroll hook follows new messages when the reader is near the bottom, but exposes an unread-message control instead of forcing a jump when the reader is reviewing history.

### Trade-offs

- React Context keeps the state model understandable for this assignment, but a larger product could separate server state, session state, and UI state more formally.
- Direct cache patching avoids unnecessary refetches and preserves realtime responsiveness, but it requires careful de-duplication and payload normalization.
- The client-side route guard improves navigation UX, but authorization still belongs to the external API.

## Part 2: Design decisions

The landing page uses the same token system as the authenticated product: the existing canvas, surface, ink, muted, line, brand, accent, danger, radius, and shadow tokens from `globals.css`. This keeps the marketing surface credible as part of the same product rather than presenting a separate visual identity.

The visual direction is deliberately product-led. The hero uses a live-look chat workspace mockup with conversation rows, avatars, timestamps, sender/receiver bubbles, composer, and connection status. Supporting sections explain the actual workflow: phone-and-name onboarding, user search, direct and group conversations, realtime delivery, smart auto-scroll, and loading/empty/error states. The final CTA routes into the real `/login` flow.

The layout is mobile-first. At smaller widths the page stacks content and keeps mockups readable; larger widths use balanced two-column sections. Links and controls have semantic labels, visible focus states, and sufficient contrast using existing tokens.

## AI usage

I used AI tools as implementation support, but the overall plan and architectural direction were mine. I decided the application structure, state boundaries, API approach, realtime strategy, caching policy, responsive behavior, and feature priorities first, then instructed the tools to implement or review specific parts of that plan.

I used the free version of Codex for repository exploration, implementation assistance, debugging, refactoring, documentation drafts, and validation feedback. I also used Claude Web for selected architecture discussions and code review. The tools helped with:

- Inspecting the existing project structure and local instructions.
- Drafting and refining implementation prompts.
- Reviewing the API contract and organizing the API documentation.
- Implementing focused React/Next.js changes from the planned architecture.
- Debugging JSX, responsive layout, React Query caching, Socket.io synchronization, and build/lint issues.
- Reviewing component structure, landing-page organization, and reusable UI primitives.

I reviewed every suggestion against the repository, the live API behavior, and the assignment requirements. I rejected or corrected suggestions when they could change existing behavior, especially around optimistic messages, membership updates, Socket.io lifecycle, and cache synchronization. The architecture, implementation plan, trade-offs, and final product decisions were made by me; the tools were used to accelerate execution and review rather than to determine the product direction.

## Improvements with more time

- Add integration-level tests around the Socket.io and React Query cache interaction, especially reconnect resynchronization and duplicate-message de-duplication, since these were the hardest issues to catch through manual testing alone.
- Split the single `ChatContext` into smaller contexts, such as isolating high-frequency latest-message values, to reduce unnecessary re-renders across unrelated consumers.
- Add differentiated retry and error handling in the query client, including skipping retries for authentication failures instead of applying the same retry behavior to every query type.
- Revisit the client-side re-filtering in user search to confirm whether it duplicates the server's actual matching behavior, and remove it if the API already guarantees the required filtering.
- Add stronger focus management and Escape-key handling for dialogs.
- Improve message virtualization and pagination for very large histories.
- Run a full accessibility audit and browser matrix test before deployment.

## API issues encountered

The Swagger documentation is intentionally request-focused. It lists endpoints, methods, parameters, and request bodies, but not complete response schemas or status codes. I inspected the available live response shapes and documented the observed contracts in `docs/api.md` without recording credentials or JWTs.

The most important behavior difference was direct conversation creation: creating a direct conversation does not emit `conversation:updated` to the recipient, and the create response contains participant IDs without populated names. The client therefore waits for the first `message:new` event and performs a guarded conversation-list reconciliation only when that conversation is unknown.

There is also a representation mismatch between REST and Socket.io messages: REST uses `_id`, while the socket payload uses `id`. The client normalizes both before rendering and de-duplicating messages.

Group membership updates arrive through `conversation:updated` rather than a separate membership endpoint event. The frontend treats the event's `participants` array as authoritative: removed users lose the conversation and composer access, users who leave are redirected, rejoined users regain access, and remaining users see updated member counts.

## Verification status

The application has been validated with `npm run lint`, `npm run build`, and `git diff --check` during implementation. Live two-account testing is still recommended before submission for the direct first-message flow, group membership changes, realtime delivery, and deployment-specific environment configuration.
