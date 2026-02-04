import mongoose, { Schema } from "mongoose";

const postSchema = new Schema(
    {
        groupId: {
            type: Schema.Types.ObjectId,
            ref: "Group",
            required: false
        },

        communityId: {
            type: Schema.Types.ObjectId,
            ref: "Community",
            required: false
        },

        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        caption: {
            type: String,
        },

        mediaUrl: {
            type: String,
        },

        mediaPublicId: {
            type: String,
        },

        mediaResourceType: {
            type: String,
            enum: ["image", "video"],
        },

        mediaType: {
            type: String,
            enum: ["image", "video"],
            required: false
        },

        // Sender-only deletion
        deletedFor: [{
            type: Schema.Types.ObjectId,
            ref: "User"
        }],

        isDeletedForEveryone: {
            type: Boolean,
            default: false,
        },

        deletedForEveryoneAt: {
            type: Date,
        },

        deletedForEveryoneBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Post", postSchema);
