# ChatApp

React/Vite frontend with an Express, MongoDB, Socket.IO, and Cloudinary backend.

## Run locally

Prerequisite: Node.js (the lockfiles are included, so use `npm ci`).

1. Create `backend/.env` by copying `backend/.env.example` and fill in the real MongoDB, JWT, and Cloudinary values. The real `.env` is deliberately excluded from Git.
2. In one terminal, run `cd backend`, `npm ci`, then `npm run dev`.
3. In another terminal, run `cd frontend`, `npm ci`, then `npm run dev`.
4. Open the Vite address shown in the terminal (normally `http://localhost:5173`). The API defaults to `http://localhost:5001`.

## Moving to another computer

Clone the repository, run the two `npm ci` commands above, then securely copy or recreate `backend/.env`. Do not commit or push that file; share its credentials through a password manager or another secure channel.
