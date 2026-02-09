import mongoose, { Schema } from "mongoose";

const meetingPointCacheSchema = new Schema(
  {
    cacheKey: { type: String, required: true, unique: true, index: true },
    activityKey: { type: String, required: true, index: true },
    center: {
      lat: { type: Number, required: true },
      lon: { type: Number, required: true },
    },
    radiusMeters: { type: Number, required: true },
    items: {
      type: [
        {
          osmType: { type: String, required: true },
          osmId: { type: Number, required: true },
          name: { type: String, default: "" },
          lat: { type: Number, required: true },
          lon: { type: Number, required: true },
        },
      ],
      default: [],
    },
    fetchedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// TTL index: auto-delete document when expiresAt passes.
meetingPointCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("MeetingPointCache", meetingPointCacheSchema);
