<div align="center">

# 🌍 AroundU

**Bringing People Offline — Through an Online Experience**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-5.2-000000?logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socket.io&logoColor=white)](https://socket.io)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-7.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white)](https://leafletjs.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

AroundU is a location-based social platform that connects people in real life. Discover nearby groups based on shared interests — sports, fitness, social — join communities, chat in real-time, find meeting points, and get matched with like-minded people near you. All powered by maps, live geolocation, and real-time messaging.

[🚀 Live Demo](https://aroundu-psi.vercel.app/) · [📡 API Health](https://aroundu-application.onrender.com/health) · [🐛 Report Bug](https://github.com/Ankit-Shekhar/AroundU-Application/issues)

</div>

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Real-Time Events (Socket.IO)](#-real-time-events-socketio)
- [Database Models](#-database-models)
- [Authentication](#-authentication)
- [Deployment](#-deployment)
- [Screenshots](#-screenshots)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [Testing](#-testing)
- [Security](#-security)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)
- [Contact](#-contact)

---

## ✨ Features

### 🔐 Authentication & Authorization
- **Multi-provider OAuth** — Sign in with **Google** or **GitHub** (Passport.js)
- **Email/Password** registration with bcrypt hashing
- **JWT** access + refresh token rotation
- **HttpOnly cookie** support for secure token storage
- **Role-based access** — User / Super Admin roles

### 🗺️ Location & Maps
- **Interactive Leaflet maps** showing nearby groups on the dashboard
- **Geolocation** — Auto-detect user's position via browser API
- **Geo-spatial queries** — MongoDB `2dsphere` indexes for proximity search
- **Route & distance** display from you to nearby groups
- **Meeting point suggestions** via Overpass API (within 10 km)

### 👥 Groups & Communities
- **Create groups** by category (Sports, Fitness, Social) with subcategories
- **Discover nearby groups** based on your real-time location
- **Join / Leave groups** with membership tracking
- **3 global communities** — Sports, Fitness, Social (auto-created)
- **Community feed & chat** for each category

### 💬 Real-Time Chat
- **Group chat** — Real-time messaging powered by Socket.IO
- **Community chat** — Category-wide conversations
- **Media sharing** — Upload images & videos in chat (Cloudinary)
- **Typing indicators** — See when others are typing (WhatsApp-style)
- **Message deletion** — Delete for self or for everyone
- **Message bubbles** — Sender on right, receiver on left

### 📰 Feed & Posts
- **Group feed** — Share posts with media in your groups
- **Community feed** — Post to category-wide communities
- **Like / Unlike** — Toggle likes with persistent state
- **Comments** — Threaded comments on posts
- **Post deletion** — Delete for self or for everyone

### 🎯 Matchmaking (PUBG-Style)
- **Real-time matchmaking** — Match 5+ users by category
- **Session-based** — 60-second matching window
- **Auto-fallback** — Shows nearby groups if match fails
- **Group creation** — Matched users are placed in a new group

### 🔔 Notifications & Activity
- **Unread indicators** — Yellow badge for unread messages
- **Notification sounds** — Beep for new messages on dashboard
- **Top progress bar** — Google-style loading indicator across all pages

### 🎨 UI/UX
- **Dark/Light theme** toggle with persistence
- **Video background** on login/register pages
- **Responsive design** — Mobile-first with Tailwind CSS
- **Active page highlighting** in navigation
- **Animated landing page** with feature showcase

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 19** | UI library |
| **Vite 7** | Build tool & dev server |
| **Tailwind CSS 4** | Utility-first styling |
| **React Router 7** | Client-side routing (SPA) |
| **Axios** | HTTP client with interceptors |
| **Socket.IO Client** | Real-time WebSocket communication |
| **Leaflet + React-Leaflet** | Interactive maps |

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | JavaScript runtime |
| **Express 5** | Web framework |
| **MongoDB + Mongoose 9** | Database & ODM |
| **Socket.IO 4** | Real-time bidirectional events |
| **Passport.js** | Google & GitHub OAuth strategies |
| **JWT** | Stateless authentication |
| **bcrypt** | Password hashing |
| **Cloudinary** | Media storage (images & videos) |
| **Multer** | File upload middleware |
| **Helmet** | Security HTTP headers |
| **Compression** | Response gzip compression |

### Infrastructure
| Service | Purpose |
|---------|---------|
| **Vercel** | Frontend hosting (SPA) |
| **Render** | Backend hosting (Node.js) |
| **MongoDB Atlas** | Cloud database |
| **Cloudinary** | Media CDN & storage |

---

## 🏗 Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                        CLIENT (React SPA)                         │
│  Vercel — https://aroundu-psi.vercel.app                          │
│                                                                    │
│  ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌────────────────────┐  │
│  │ Auth     │ │ Dashboard │ │ Groups   │ │ Chat (WebSocket)   │  │
│  │ Context  │ │ + Leaflet │ │ & Feed   │ │ + Typing Indicator │  │
│  └────┬─────┘ └─────┬─────┘ └────┬─────┘ └────────┬───────────┘  │
│       │              │            │                 │              │
│       └──────────────┴────────────┴─────────────────┘              │
│                           │  Axios + Socket.IO                     │
└───────────────────────────┼────────────────────────────────────────┘
                            │
                            ▼
┌───────────────────────────────────────────────────────────────────┐
│                     SERVER (Express + Socket.IO)                  │
│  Render — https://aroundu-application.onrender.com                │
│                                                                    │
│  ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌───────────────┐       │
│  │ Passport │ │ REST API  │ │ Socket   │ │ Multer →      │       │
│  │ OAuth    │ │ (JWT)     │ │ Handlers │ │ Cloudinary    │       │
│  └────┬─────┘ └─────┬─────┘ └────┬─────┘ └───────┬───────┘       │
│       │              │            │               │               │
│       └──────────────┴────────────┴───────────────┘               │
│                           │                                        │
└───────────────────────────┼────────────────────────────────────────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
    ┌──────────────────┐       ┌──────────────────┐
    │  MongoDB Atlas   │       │   Cloudinary     │
    │  (AroundU-Backend│       │   (Media CDN)    │
    │   Database)      │       │                  │
    └──────────────────┘       └──────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x
- **MongoDB** (Atlas recommended, or local MongoDB instance)
- **Cloudinary** account (free tier works)
- **Google Cloud Console** project (for Google OAuth)
- **GitHub Developer** OAuth App (for GitHub OAuth)

### Installation

```bash
# Clone the repository
git clone https://github.com/Ankit-Shekhar/AroundU-Application.git
cd aroundu

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# ─── Server ───────────────────────────────────
PORT=8000
NODE_ENV=development

# ─── Database ─────────────────────────────────
MONGODB_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net

# ─── CORS ─────────────────────────────────────
CORS_ORIGIN=http://localhost:5173,https://aroundu-psi.vercel.app

# ─── JWT Tokens ───────────────────────────────
ACCESS_TOKEN_SECRET=your-access-token-secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your-refresh-token-secret
REFRESH_TOKEN_EXPIRY=10d

# ─── Cloudinary ───────────────────────────────
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# ─── OAuth: Google ────────────────────────────
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# ─── OAuth: GitHub ────────────────────────────
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# ─── URLs ─────────────────────────────────────
BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173

# ─── Super Admin (optional) ──────────────────
SUPER_ADMIN_EMAIL=admin@aroundu.com
SUPER_ADMIN_PASSWORD=your-secure-password
```

Optionally, create a `.env` file in `frontend/` (Vite uses `VITE_` prefix):

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### Running Locally

```bash
# Terminal 1 — Start backend
cd backend
npm run dev

# Terminal 2 — Start frontend
cd frontend
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000/api/v1
- **Health Check**: http://localhost:8000/health

---

## 📁 Project Structure

```
AroundU-Application/
├── README.md
│
├── backend/
│   ├── package.json
│   ├── public/temp/              # Multer temp upload directory
│   ├── scripts/
│   │   └── socket-test.mjs       # Socket.IO test script
│   └── src/
│       ├── main.js               # Entry point (HTTP + Socket.IO server)
│       ├── app.js                # Express app config, middleware, routes
│       ├── constants.js          # Database name constant
│       ├── controllers/          # Route handler logic
│       │   ├── user.controllers.js
│       │   ├── group.controllers.js
│       │   ├── groupMember.controllers.js
│       │   ├── communities.controllers.js
│       │   ├── post.controllers.js
│       │   ├── like.controllers.js
│       │   ├── comment.controllers.js
│       │   ├── message.controllers.js
│       │   ├── meetings.controllers.js
│       │   └── match.controllers.js
│       ├── db/
│       │   └── index.js          # MongoDB connection
│       ├── middlewares/
│       │   ├── auth.middleware.js # JWT verification
│       │   ├── error.middleware.js# Global error handler
│       │   └── multer.middleware.js# File upload config
│       ├── models/               # Mongoose schemas
│       │   ├── user.model.js
│       │   ├── group.model.js
│       │   ├── groupMember.model.js
│       │   ├── community.model.js
│       │   ├── communityMember.model.js
│       │   ├── post.model.js
│       │   ├── like.model.js
│       │   ├── comment.model.js
│       │   ├── message.model.js
│       │   ├── meetings.model.js
│       │   └── matchSession.model.js
│       ├── routes/               # API route definitions
│       │   ├── user.routes.js
│       │   ├── group.routes.js
│       │   ├── groupMember.routes.js
│       │   ├── communities.routes.js
│       │   ├── post.routes.js
│       │   ├── like.routes.js
│       │   ├── comment.routes.js
│       │   ├── message.routes.js
│       │   └── meetings.routes.js
│       ├── sockets/              # Socket.IO event handlers
│       │   ├── index.js          # Socket init + auth
│       │   ├── group.socket.js
│       │   ├── community.socket.js
│       │   ├── feed.socket.js
│       │   └── typing.socket.js
│       └── utils/                # Shared utilities
│           ├── ApiErrors.js
│           ├── ApiResponse.js
│           ├── asyncHandler.js
│           ├── cloudinary.js
│           ├── origins.js
│           ├── passport.js
│           ├── socketRooms.js
│           ├── superAdmin.js
│           └── communities.js
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── vercel.json               # SPA rewrite rules
    ├── index.html
    └── src/
        ├── main.jsx              # React entry point
        ├── App.jsx               # Root component + layout
        ├── config/
        │   ├── api.js            # Axios instance + interceptors
        │   └── socket.js         # Socket.IO client factory
        ├── constants/
        │   ├── apiEndpoints.js   # All API endpoint paths
        │   ├── groupCategories.js
        │   └── groupSubcategories.js
        ├── contexts/
        │   ├── AuthContext.jsx    # Auth state + login/logout/register
        │   ├── SocketContext.jsx  # Socket connection lifecycle
        │   ├── LocationContext.jsx# Geolocation state
        │   ├── ThemeContext.jsx   # Dark/light theme
        │   └── ChatActivityContext.jsx # Unread tracking
        ├── hooks/
        │   ├── useAuth.js
        │   ├── useSocket.js
        │   ├── useLocation.js
        │   └── useOnScreen.js
        ├── services/
        │   └── auth.service.js   # Auth API calls
        ├── routes/
        │   ├── AppRoutes.jsx     # All route definitions
        │   └── PrivateRoute.jsx  # Auth guard
        ├── pages/
        │   ├── Auth/             # Login, Register, ForgotPassword, OAuthCallback
        │   ├── Home/             # Landing page, Dashboard
        │   ├── Groups/           # GroupList, GroupDetails, GroupFeed, CreateGroup
        │   ├── Chat/             # GroupChat
        │   ├── Community/        # MyCommunities, CommunityFeed, CommunityChat
        │   ├── Meetings/         # Meeting management
        │   ├── Onboarding/       # LocationPermission
        │   └── Profile/          # User profile
        ├── components/
        │   ├── common/           # OAuthButtons, TopProgressBar, Loader, etc.
        │   ├── chat/             # MessageBubble, TypingIndicator
        │   ├── groups/           # Group-related components
        │   ├── posts/            # PostCard, CommentBox
        │   ├── map/              # MapView (Leaflet)
        │   ├── landing/          # Landing page sections
        │   └── matchmaking/      # MatchmakingPanel, MatchmakingMap
        ├── styles/
        │   └── global.css
        ├── utils/                # Helper functions
        └── assets/               # Images, videos
```

---

## 📡 API Documentation

> **Base URL**: `https://aroundu-application.onrender.com/api/v1`

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/users/register` | ❌ | Register (multipart: avatar, name, email, password, lat, lng) |
| `POST` | `/users/login` | ❌ | Login with email & password |
| `POST` | `/users/logout` | ✅ | Logout (clears refresh token) |
| `POST` | `/users/refresh-token` | ❌ | Refresh access token |
| `POST` | `/users/forgot-password` | ❌ | Reset password |
| `GET`  | `/users/auth/google` | ❌ | Initiate Google OAuth |
| `GET`  | `/users/auth/google/callback` | ❌ | Google OAuth callback |
| `GET`  | `/users/auth/github` | ❌ | Initiate GitHub OAuth |
| `GET`  | `/users/auth/github/callback` | ❌ | GitHub OAuth callback |

### User Profile

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `GET`    | `/users/fetch-current-user-details` | ✅ | Get current user profile |
| `PATCH`  | `/users/update-account-details`     | ✅ | Update name & email |
| `PATCH`  | `/users/update-avatar`              | ✅ | Update avatar (multipart) |
| `PATCH`  | `/users/update-location`            | ✅ | Update lat/lng |
| `PATCH`  | `/users/update-theme`               | ✅ | Toggle light/dark theme |
| `POST`   | `/users/update-user-password`       | ✅ | Change password |

### Groups

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST`   | `/group/create-new-group`          | ✅ | Create a new group |
| `GET`    | `/group/get-nearby-groups`         | ✅ | Get groups near your location |
| `PATCH`  | `/group/:groupId/update-location`  | ✅ | Update group location |
| `DELETE` | `/group/:groupId/delete-group`     | ✅ | Delete a group |

### Group Membership

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST`   | `/groupMember/join-group`            | ✅ | Join a group |
| `DELETE` | `/groupMember/:groupId/leave-group` | ✅ | Leave a group |
| `GET`    | `/groupMember/get-all-my-groups`    | ✅ | List my groups |

### Communities

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `GET`    | `/communities/sports`          | ❌ | Get sports community |
| `GET`    | `/communities/fitness`         | ❌ | Get fitness community |
| `GET`    | `/communities/social`          | ❌ | Get social community |
| `GET`    | `/communities/my-communities`  | ✅ | Get my communities |
| `POST`   | `/communities/:category/join`  | ✅ | Join a community |
| `DELETE` | `/communities/:category/leave` | ✅ | Leave a community |

### Posts & Feed

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST`   | `/post/create-post`                      | ✅ | Create group post (multipart) |
| `POST`   | `/post/create-community-post`            | ✅ | Create community post (multipart) |
| `GET`    | `/post/:groupId/get-group-posts`         | 🔓 | Get group posts |
| `GET`    | `/post/:communityId/get-community-posts` | 🔓 | Get community posts |
| `DELETE` | `/post/:postId/delete-for-me`            | ✅ | Delete post for self |
| `DELETE` | `/post/:postId/delete-for-everyone`      | ✅ | Delete post for everyone |

### Likes & Comments

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/like/toggle-like`                    | ✅ | Toggle like on a post |
| `GET`  | `/like/:postId/like-count`             | ❌ | Get like count |
| `POST` | `/comment/add-comment`                 | ✅ | Add a comment |
| `GET`  | `/comment/:postId/get-post-comments`   | ❌ | Get comments for a post |

### Messages

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/message/:groupId/create-group-message`           | ✅ | Send group message (multipart) |
| `GET`  | `/message/:groupId/get-group-messages`             | ✅ | Get group messages |
| `POST` | `/message/:communityId/create-community-message`   | ✅ | Send community message (multipart) |
| `GET`  | `/message/:communityId/get-community-messages`     | ✅ | Get community messages |
| `DELETE`| `/message/:messageId/delete-for-me`                | ✅ | Delete message for self |
| `DELETE`| `/message/:messageId/delete-for-everyone`          | ✅ | Delete message for everyone |

### Meetings & Matchmaking

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/meetings/create-meeting`              | ✅ | Create a meeting |
| `GET`  | `/meetings/:groupId/get-group-meetings` | ✅ | Get group meetings |
| `POST` | `/group/match`                          | ✅ | Start matchmaking |
| `GET`  | `/group/match/:sessionId`               | ✅ | Check match status |

> **Legend**: ✅ JWT required | ❌ Public | 🔓 Optional JWT (authenticated users see extra data)

---

## ⚡ Real-Time Events (Socket.IO)

### Connection
```javascript
// Client connects with JWT token
const socket = io(BACKEND_URL, {
  auth: { token: accessToken },
  transports: ["websocket"],
});
```

### Group Chat Events
| Direction | Event | Payload | Description |
|-----------|-------|---------|-------------|
| Client → Server | `joinGroup` | `{ groupId }` | Join a group room |
| Client → Server | `leaveGroup` | `{ groupId }` | Leave a group room |
| Client → Server | `sendMessage` | `{ groupId, text, media }` | Send message |
| Server → Client | `newMessage` | `{ message }` | Receive new message |
| Server → Client | `userJoined` | `{ user }` | User joined notification |
| Server → Client | `userLeft` | `{ user }` | User left notification |

### Community Chat Events
| Direction | Event | Payload | Description |
|-----------|-------|---------|-------------|
| Client → Server | `joinCommunity` | `{ communityId }` | Join community room |
| Client → Server | `leaveCommunity` | `{ communityId }` | Leave community room |
| Client → Server | `sendCommunityMessage` | `{ communityId, text }` | Send message |
| Server → Client | `newMessage` | `{ message }` | Receive new message |

### Feed Events
| Direction | Event | Payload | Description |
|-----------|-------|---------|-------------|
| Client → Server | `newPost` | `{ post }` | Broadcast new post |
| Server → Client | `newPost` | `{ post }` | Receive new post |
| Client → Server | `postLiked` | `{ postId, count }` | Broadcast like update |
| Server → Client | `postLiked` | `{ postId, count }` | Receive like update |

### Typing Indicator
| Direction | Event | Payload | Description |
|-----------|-------|---------|-------------|
| Client → Server | `typingStatus` | `{ roomType, roomId, isTyping }` | Send typing state |
| Server → Client | `typingStatus` | `{ userId, name, isTyping }` | Receive typing state |

---

## 🗃 Database Models

### Entity Relationship Overview

```
User ─┬─ creates ──→ Group ─┬─ has ──→ Post ─┬─ has ──→ Like
      │                     │                 └─ has ──→ Comment
      ├─ joins ───→ GroupMember
      │                     └─ has ──→ Message
      ├─ joins ───→ CommunityMember ──→ Community
      │
      ├─ matches ─→ MatchSession
      │
      └─ creates ──→ Meeting
```

### Key Models

| Model | Key Fields | Indexes |
|-------|-----------|---------|
| **User** | name, email, password, avatar, googleId, githubId, authProvider, interests[], location (GeoJSON), role | `email` (unique), `location` (2dsphere) |
| **Group** | name, category, subCategory, description, createdBy, location (GeoJSON), radius | `location` (2dsphere) |
| **Post** | groupId/communityId, userId, caption, mediaUrl, mediaType, deletedFor[] | — |
| **Message** | groupId/communityId, senderId, text, mediaUrl, deletedFor[] | — |
| **Community** | name, category (unique), description, isDefault | `category` (unique) |
| **MatchSession** | category, subCategory, status, users[], expiresAt, groupId | `{status, category}`, `expiresAt` |
| **Meeting** | groupId, locationName, address, location (GeoJSON), meetingTime | `location` (2dsphere) |

---

## 🔐 Authentication

AroundU supports three authentication methods:

### 1. Email & Password
```
POST /api/v1/users/register → Create account (with avatar upload)
POST /api/v1/users/login    → Returns { accessToken, refreshToken, user }
```

### 2. Google OAuth 2.0
```
GET /api/v1/users/auth/google           → Redirects to Google consent screen
GET /api/v1/users/auth/google/callback  → Processes auth, redirects to frontend
```

### 3. GitHub OAuth
```
GET /api/v1/users/auth/github           → Redirects to GitHub authorization
GET /api/v1/users/auth/github/callback  → Processes auth, redirects to frontend
```

### Token Flow
```
┌─────────┐     Login/OAuth      ┌─────────┐
│ Client  │ ──────────────────→  │ Server  │
│         │ ←── accessToken ───  │         │
│         │ ←── refreshToken ──  │         │
│         │                      │         │
│         │     API Request      │         │
│         │ ── Bearer token ──→  │         │
│         │                      │         │
│         │   Token Expired      │         │
│         │ ←── 401 ──────────   │         │
│         │ ── refreshToken ──→  │         │
│         │ ←── new tokens ────  │         │
└─────────┘                      └─────────┘
```

- **Access Token**: 1-day expiry, stored in localStorage + httpOnly cookie
- **Refresh Token**: 10-day expiry, rotated on each refresh
- **Axios Interceptor**: Auto-refreshes expired tokens transparently

---

## 🌐 Deployment

### Frontend (Vercel)

1. Push your repository to GitHub
2. Import project in [Vercel Dashboard](https://vercel.com)
3. Set root directory to `frontend`
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add environment variable:
   ```
   VITE_API_BASE_URL=https://your-backend.onrender.com/api/v1
   ```

The `vercel.json` already handles SPA routing:
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

### Backend (Render)

1. Create a **Web Service** on [Render](https://render.com)
2. Set root directory to `backend`
3. Build command: `npm install`
4. Start command: `node src/main.js`
5. Add all environment variables from your `.env`
6. Ensure `NODE_ENV=production` is set

### OAuth Callback URLs

After deployment, configure these exact callback URLs in your OAuth providers:

**Google Cloud Console** → Credentials → OAuth 2.0 Client:
```
https://your-backend.onrender.com/api/v1/users/auth/google/callback
```

**GitHub** → Settings → Developer Settings → OAuth Apps:
```
https://your-backend.onrender.com/api/v1/users/auth/github/callback
```

### Live URLs
- **Frontend**: https://aroundu-psi.vercel.app
- **Backend**: https://aroundu-application.onrender.com
- **Health Check**: https://aroundu-application.onrender.com/health

---

## 📸 Screenshots

> Add screenshots of your application here.

| Page | Description |
|------|-------------|
| Landing Page | Hero section with video background and feature showcase |
| Login | Email/password + Google & GitHub OAuth buttons |
| Dashboard | Nearby groups + Leaflet map with user location |
| Group Chat | Real-time messaging with typing indicators |
| Community Feed | Category-wide posts with likes & comments |
| Matchmaking | PUBG-style matchmaking panel with countdown |
| Maps | Interactive Leaflet map with group markers and routes |

<!--
![Landing](/screenshots/landing.png)
![Login](/screenshots/login.png)
![Dashboard](/screenshots/dashboard.png)
![Chat](/screenshots/chat.png)
-->

---

## 🗺 Roadmap

- [x] Email/password authentication
- [x] Google & GitHub OAuth
- [x] Real-time group & community chat
- [x] Leaflet maps with nearby groups
- [x] Post feed with likes & comments
- [x] PUBG-style matchmaking
- [x] Typing indicators
- [x] Unread message badges
- [x] Top progress bar (Google-style)
- [x] Dark/light theme
- [x] Meeting point suggestions (Overpass API)
- [ ] Push notifications (Web Push API)
- [ ] Direct messaging (1-to-1 chat)
- [ ] Group video calls (WebRTC)
- [ ] Mobile app (React Native)
- [ ] Email verification on registration
- [ ] Password strength meter
- [ ] Profile search & discovery

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** your feature branch
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit** your changes
   ```bash
   git commit -m "feat: add amazing feature"
   ```
4. **Push** to the branch
   ```bash
   git push origin feature/amazing-feature
   ```
5. Open a **Pull Request**

### Guidelines
- Follow existing code style and conventions
- Write meaningful commit messages (see [Conventional Commits](https://www.conventionalcommits.org/))
- Test your changes locally before submitting
- Update documentation if you add new features or endpoints
- One feature per pull request

### Reporting Issues
- Use [GitHub Issues](https://github.com/Ankit-Shekhar/AroundU-Application/issues)
- Include steps to reproduce, expected behavior, and screenshots if applicable

---

## 🧪 Testing

```bash
# Backend — test socket connection
cd backend
node scripts/socket-test.mjs

# Frontend — build check (catches compile errors)
cd frontend
npm run build

# Frontend — lint
cd frontend
npm run lint

# Manual API testing
curl http://localhost:8000/health
# → {"status":"ok"}
```

---

## 🔒 Security

### Token Handling
- Passwords hashed with **bcrypt** (salt rounds: 10)
- JWT tokens with configurable expiry
- Refresh token rotation (old token invalidated on refresh)
- HttpOnly cookies in production (`secure: true`, `sameSite: "none"`)

### OAuth Security
- Tokens stripped from URL immediately after OAuth callback
- State parameter used by Passport.js to prevent CSRF
- OAuth users don't have passwords (can't be brute-forced)

### API Security
- **Helmet** — Sets secure HTTP headers
- **CORS** — Whitelist-based origin validation
- **Rate limiting** — Consider adding `express-rate-limit` for production
- **Input validation** — All inputs validated before processing
- **File uploads** — Restricted by Multer configuration
- **Compression** — Response gzip for performance

### Reporting Vulnerabilities
If you discover a security vulnerability, please report it privately via email rather than opening a public issue.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2025 AroundU

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- [React](https://react.dev) — UI library
- [Express.js](https://expressjs.com) — Web framework
- [MongoDB Atlas](https://www.mongodb.com/atlas) — Cloud database
- [Socket.IO](https://socket.io) — Real-time engine
- [Leaflet](https://leafletjs.com) — Interactive maps
- [Passport.js](https://www.passportjs.org/) — OAuth authentication
- [Cloudinary](https://cloudinary.com) — Media management
- [Tailwind CSS](https://tailwindcss.com) — Utility-first CSS
- [Vite](https://vitejs.dev) — Frontend build tool
- [Vercel](https://vercel.com) — Frontend deployment
- [Render](https://render.com) — Backend deployment
- [Overpass API](https://overpass-turbo.eu/) — Meeting point discovery

---

## 📬 Contact

**AroundU** — Built to bring people together, offline.

- **GitHub**: [Ankit Shekhar](https://github.com/Ankit-Shekhar)
- **LinkedIn**: [Ankit Shekhar](https://linkedin.com/in/ankit-shekhar)
- **Email**: ankit.shekhar2027@gmail.com
- **Live App**: [aroundu-psi.vercel.app](https://aroundu-psi.vercel.app)

---

<div align="center">

⭐ **Star this repo if you found it useful!** ⭐

Made with ❤️ for connecting people in the real world.

</div>
