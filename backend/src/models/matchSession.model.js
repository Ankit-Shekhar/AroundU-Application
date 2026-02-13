import mongoose, { Schema } from "mongoose";

const matchUserSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    joinedAt: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
  },
  { _id: false }
);

const matchSessionSchema = new Schema(
  {
    category: {
      type: String,
      enum: ["sports", "fitness", "social"],
      required: true,
    },
    subCategory: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    status: {
      type: String,
      enum: ["waiting", "processing", "matched", "expired"],
      default: "waiting",
    },
    users: {
      type: [matchUserSchema],
      default: [],
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    groupId: {
      type: Schema.Types.ObjectId,
      ref: "Group",
    },
    configOwnerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    matchedAt: Date,
  },
  {
    timestamps: true,
  }
);

matchSessionSchema.index({ status: 1, category: 1, subCategory: 1 });
matchSessionSchema.index({ expiresAt: 1 });

export default mongoose.model("MatchSession", matchSessionSchema);
