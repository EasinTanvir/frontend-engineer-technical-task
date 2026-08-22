# Chorus

Chorus is a responsive real-time chat application built for the frontend take-home assignment. It supports phone-and-name login with automatic registration, direct and group conversations, user search, message history, optimistic sending, Socket.io updates, unread states, intelligent auto-scroll, and a public product landing page.

## Documentation

- [API reference](docs/api.md)
- [Part 3 write-up](docs/part-3.md)

## Setup

Requirements: Node.js 20 or newer and npm.

```bash
npm install
```

Optional environment variables:

```env
NEXT_PUBLIC_API_BASE_URL=https://frontend-task-chatapp.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
```

The application uses these production defaults when the variables are not provided.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npm run lint
npm run build
npm start
```

## Tech stack

- Next.js App Router and Server component
- JavaScript
- Tailwind CSS v4
- Axios
- TanStack React Query for caching
- Socket.io client for realtime events
- React Hook Form and Zod for login validation
- Sonner for notifications
- Lucide React for interface icons
- libphonenumber-js with react-phone-number-input for phone validation

## Application routes

- `/` — public Chorus landing page
- `/login` — phone-and-name login/automatic registration
- `/chat` — conversation workspace
- `/chat/conversation/[id]/messages` — selected conversation and message history
