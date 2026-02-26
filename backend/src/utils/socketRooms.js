import GroupMember from "../models/groupMember.model.js";
import CommunityMember from "../models/communityMember.model.js";

export function userRoomId(userId) {
	if (!userId) return null;
	return `user:${String(userId)}`;
}

export async function emitToGroupMembers(io, groupId, event, payload) {
	if (!io || !groupId || !event) return;
	const members = await GroupMember.find({ groupId }).select("userId").lean();
	for (const m of members) {
		const room = userRoomId(m?.userId);
		if (!room) continue;
		io.to(room).emit(event, payload);
	}
}

export async function emitToCommunityMembers(io, communityId, event, payload) {
	if (!io || !communityId || !event) return;
	const members = await CommunityMember.find({ communityId }).select("userId").lean();
	for (const m of members) {
		const room = userRoomId(m?.userId);
		if (!room) continue;
		io.to(room).emit(event, payload);
	}
}
