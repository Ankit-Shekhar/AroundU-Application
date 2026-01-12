// TODO : again check createMeeting. I want to show that location where the meeting will take place on map. Also AI must select that location based on group location and members locations.

// TODO : check the clear understanding of getGroupMeetings controller and its usage.
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Meeting from "../models/meetings.model.js";
import GroupMember from "../models/groupMember.model.js";

// 1️⃣ createMeeting
const createMeeting = asyncHandler(async (req, res) => {
	const { groupId, locationName, address, latitude, longitude, meetingTime } = req.body || {};

	const userId = await req.user?._id;
	if (!userId) {
		throw new ApiError(401, "Unauthorized");
	}

	// Validate required inputs
	const groupValid = typeof groupId === "string" && groupId.trim().length > 0;
	const locNameValid = typeof locationName === "string" && locationName.trim().length > 0;
	const addressValid = typeof address === "string" && address.trim().length > 0;
	const lat = parseFloat(latitude);
	const lon = parseFloat(longitude);
	const latValid = Number.isFinite(lat);
	const lonValid = Number.isFinite(lon);
	const ts = new Date(meetingTime);
	const timeValid = meetingTime !== undefined && !isNaN(ts.getTime());
	if (!groupValid || !locNameValid || !addressValid || !latValid || !lonValid || !timeValid) {
		throw new ApiError(400, "groupId, locationName, address, latitude, longitude, and meetingTime are required");
	}

	// Verify user is a member of the group
	const membership = await GroupMember.findOne({ userId, groupId });
	if (!membership) {
		throw new ApiError(403, "You are not a member of this group");
	}

	// Create meeting with GeoJSON location
	const meeting = await Meeting.create({
		groupId,
		locationName: locationName.trim(),
		address: address.trim(),
		location: {
			type: "Point",
			coordinates: [lon, lat],
		},
		meetingTime: ts,
	});

	return res
		.status(201)
		.json(new ApiResponse(201, meeting, "Meeting created successfully"));
});

// 2️⃣ getGroupMeetings
const getGroupMeetings = asyncHandler(async (req, res) => {
	const { groupId } = req.params || {};

	const groupValid = typeof groupId === "string" && groupId.trim().length > 0;
	if (!groupValid) {
		throw new ApiError(400, "groupId is required");
	}

	const meetings = await Meeting.find({ groupId }).sort({ meetingTime: 1 });

	return res
		.status(200)
		.json(new ApiResponse(200, meetings, "Meetings fetched successfully"));
});

export { createMeeting, getGroupMeetings };