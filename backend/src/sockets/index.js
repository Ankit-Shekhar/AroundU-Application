import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { registerGroupHandlers } from "./group.socket.js";
import { registerPostHandlers as registerFeedHandlers } from "./feed.socket.js";
import { registerCommunityHandlers } from "./community.socket.js";
import { registerTypingHandlers } from "./typing.socket.js";
import { getAllowedOrigins } from "../utils/origins.js";
import { User } from "../models/user.model.js";
import { userRoomId } from "../utils/socketRooms.js";

let ioInstance = null;

/*
Socket API contract

Events emitted by server:
- newMessage
- newPost
- postLiked
- userJoined
- userLeft

Events expected from client:
- joinGroup
- leaveGroup
- sendMessage

- joinCommunity
- leaveCommunity
- sendCommunityMessage
*/

async function authMiddleware(socket, next) {
	try {
		// Extract token from standard places
		const token =
			socket.handshake.auth?.token ||
			socket.handshake.headers?.authorization?.replace("Bearer ", "") ||
			socket.handshake.query?.token;

		if (!token) {
			return next(new Error("Unauthorized: token missing"));
		}

		// Verify and attach minimal user context
		const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
		const user = await User.findById(decoded?._id).select("role name avatar");
		socket.user = {
			_id: decoded?._id,
			role: user?.role || decoded?.role || "user",
			name: user?.name,
			avatar: user?.avatar,
		};
		next();
	} catch (err) {
		next(new Error("Unauthorized: invalid token"));
	}
}

export function initSocket(server) {
	const allowedOrigins = getAllowedOrigins();
	const io = new Server(server, {
		cors: {
			origin: allowedOrigins.includes("*") ? true : allowedOrigins,
			credentials: true,
		},
	});

	// Authenticate all incoming connections
	io.use(authMiddleware);

	io.on("connection", (socket) => {
		console.log(`[socket] connected id=${socket.id} user=${socket.user?._id ?? "unknown"}`);

		// Always join a per-user room for cross-room notifications.
		const uRoom = userRoomId(socket.user?._id);
		if (uRoom) socket.join(uRoom);

		// Attach minimal handlers (no business logic here)
		registerGroupHandlers(io, socket);
		registerCommunityHandlers(io, socket);
		registerFeedHandlers(io, socket);
		registerTypingHandlers(io, socket);

		socket.on("disconnect", (reason) => {
			console.log(`[socket] disconnected id=${socket.id} reason=${reason}`);
		});
	});

	ioInstance = io;
	return io;
}

export function getIO() {
	if (!ioInstance) throw new Error("Socket.io not initialized");
	return ioInstance;
}

