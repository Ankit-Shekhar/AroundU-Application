import mongoose, { Schema } from "mongoose";

const communityMemberSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    communityId: {
      type: Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

communityMemberSchema.index({ userId: 1, communityId: 1 }, { unique: true });

export default mongoose.model("CommunityMember", communityMemberSchema);
