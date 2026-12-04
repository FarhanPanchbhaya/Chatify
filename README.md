# Chatify (ChatApp)

Instagram DM-inspired real-time messaging app built with React, Vite, Tailwind CSS, DaisyUI, Zustand, Express, MongoDB, Socket.IO, and Cloudinary.

## Live Deployment

The live deployment can be found here: [Chatify Live App](https://chatify-bj0a.onrender.com/) *(hosted on Render's free tier — the first load may take ~30–50 seconds to wake up after inactivity).*

## Features

- **Authentication**: Sign up, login, logout, and persistent JWT HTTP-only cookies.
- **Real-Time Messaging (Socket.IO)**: Instant message delivery, live online presence ("Active Now" bar & green indicators), and live typing indicators.
- **Instagram DM-Style Experience**:
  - Conversation sidebar sorted by most recent message with previews, relative timestamps, unread counts, search, and "Online only" filter.
  - Photo sharing with Cloudinary uploads, upload previews, and click-to-zoom lightbox.
  - Double-click messages to quick-heart (`❤️`), hover emoji reaction bar, grouped reaction pills, and quick heart send button.
  - Live `Seen` / `Sent` read receipts.
- **Profile & Customization**:
  - Upload profile photo, edit display name & bio, and view account info.
  - 32 selectable DaisyUI themes with a live chat preview in Settings.

## Run locally

Prerequisite: [Node.js](https://nodejs.org/) (LTS recommended).

1. Create `backend/.env` by copying `backend/.env.example` and fill in your MongoDB, JWT, and Cloudinary values.
2. In one terminal, run `cd backend`, `npm install`, then `npm run dev`.
3. In another terminal, run `cd frontend`, `npm install`, then `npm run dev`.
4. Open the Vite address shown in the terminal (normally `http://localhost:5173`). The API defaults to `http://localhost:5001`.

### to do
- Create live deployment 
- test