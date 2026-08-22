# Chorus

Chorus is a responsive real-time chat application built for the **Frontend Developer Take-Home Assignment**.

It provides a complete messaging experience with phone-and-name login, automatic user registration, direct and group conversations, user search, message history, optimistic message sending, real-time Socket.IO updates, unread conversation states, intelligent auto-scroll, and a dedicated product landing page.

---

## 📚 Documentation

- [API Documentation](docs/api.md)
- [Part 3 — Thought Process & Implementation Notes](docs/part-3.md)

---

## 📁 Project Structure

```text
.
├── docs/
│   ├── api.md
│   └── part-3.md
│
├── public/
│
├── src/
│   ├── actions/
│   │   └── ...
│   │
│   ├── app/
│   │   ├── chat/
│   │   │   ├── conversation/
│   │   │   │   └── [id]/
│   │   │   │       └── messages/
│   │   │   │           └── page.js
│   │   │   ├── layout.js
│   │   │   └── page.js
│   │   │
│   │   ├── login/
│   │   │   └── ...
│   │   │
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   │
│   ├── components/
│   │   └── ...
│   │
│   ├── hooks/
│   │   └── ...
│   │
│   ├── lib/
│   │   └── ...
│   │
│   ├── providers/
│   │   └── ...
│   │
│   ├── schemas/
│   │   └── ...
│   │
│   ├── services/
│   │   └── ...
│   │
│   └── proxy.js
│
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.mjs
├── package.json
├── package-lock.json
└── README.md
```

## 🚀 Getting Started

### Requirements

- **Node.js 20 or newer**
- **npm**

### 1. Clone the repository

```bash
git clone https://github.com/EasinTanvir/frontend-engineer-technical-task
cd frontend-engineer-technical-task
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_BASE_URL=https://frontend-task-chatapp.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
```

Both variables are optional because the application has the provided API URLs configured as production fallbacks.

If you are using a different backend, provide the appropriate values through these environment variables.

### 4. Start the development server

```bash
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

---

## 🔨 Available Scripts

### Development

```bash
npm run dev
```

Starts the Next.js development server.

### Lint

```bash
npm run lint
```

Runs ESLint to identify code-quality and linting issues.

### Production Build

```bash
npm run build
```

Creates an optimized production build.

### Production Server

```bash
npm start
```

Starts the application using the production build.
