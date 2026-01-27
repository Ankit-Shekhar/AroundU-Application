import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema(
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

        senderId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        text: {
            type: String,
        },

        mediaUrl: {
            type: String,
        },

        mediaType: {
            type: String,
            enum: ["image", "video"]
        },
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Message", messageSchema);
