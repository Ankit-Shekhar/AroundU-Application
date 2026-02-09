import mongoose, { Schema } from "mongoose";

const groupSchema = new Schema(
    {
        name: {
            type: String,
            required: true
        },

        category: {
            type: String,
            enum: ["sports", "fitness", "social"],
            required: true
        },

        subCategory: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 64
        },

        description: String,

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        location: {
            type: {
                type: String,
                enum: ["Point"],
                required: true
            },
            coordinates: {
                type: [Number],
                required: true
            }
        },

        radius: {
            type: Number,
            default: 1000
        }, // meters

        meetingPointsCacheKey: {
            type: String,
            default: null
        },

        meetingPointsAttemptCount: {
            type: Number,
            default: 0
        },

        meetingPointsLastResultCount: {
            type: Number,
            default: 0
        },

        meetingPointsLastFetchedAt: {
            type: Date,
            default: null
        },

        meetingPointsLastError: {
            type: String,
            default: null
        },

        meetingPoints: {
            type: [
                {
                    osmType: { type: String, required: true },
                    osmId: { type: Number, required: true },
                    name: { type: String, default: "" },
                    lat: { type: Number, required: true },
                    lon: { type: Number, required: true },
                },
            ],
            default: []
        },

        isDefault: {
            type: Boolean,
            default: false
        },
    },
    {
        timestamps: true
    }

);

groupSchema.index({ location: "2dsphere" });

export default mongoose.model("Group", groupSchema);
