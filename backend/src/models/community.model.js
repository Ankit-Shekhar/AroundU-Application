import mongoose, { Schema } from "mongoose";

const communitySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: ["sports", "fitness", "social"],
      required: true,
      unique: true,
      index: true,
    },

    description: {
      type: String,
      default: "",
    },

    isDefault: {
      type: Boolean,
      default: true,
      immutable: true,
    },

    groups: [
      {
        type: Schema.Types.ObjectId,
        ref: "Group",
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Community", communitySchema);
