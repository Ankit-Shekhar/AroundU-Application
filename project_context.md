# AroundU – Project Context

## Architecture
- Monorepo with separate frontend and backend folders
- Frontend: React + Vite
- Backend: Node.js + Express + MongoDB
- Authentication: JWT
- Realtime: Socket.IO
- File uploads: Multer + Cloudinary

## Backend Rules
- Backend is FINAL and already implemented
- API routes must NOT be renamed
- JWT auth uses Authorization: Bearer <token>

## Frontend Rules
- Frontend must ONLY consume backend APIs
- No business logic in frontend
- Token stored in localStorage

## Integration Goal
- Connect frontend to backend
- Implement auth flow
- Integrate Socket.IO
- Ensure CORS compatibility

## Production URLs
- Frontend (Vercel): https://aroundu-psi.vercel.app/
- Backend (Render): https://aroundu-application.onrender.com
