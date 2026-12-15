import mongoose from "mongoose";

const sosAlertSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        status: {
            type: String,
            enum: ["ACTIVE", "ACKNOWLEDGED", "RESOLVED", "CANCELLED"],
            default: "ACTIVE",
        },
        triggeredAt: {
            type: Date,
            default: Date.now,
        },
        resolvedAt: {
            type: Date,
            default: null,
        },
        location: {
            type: String,
            trim: true,
            default: "Home",
        },
        notes: {
            type: String,
            trim: true,
        },
        vitalSnapshot: {
            heartRateBpm: { type: Number },
            spo2Percent: { type: Number },
        },
    },
    { versionKey: false, timestamps: true }
);

const SosAlert = mongoose.model("SosAlert", sosAlertSchema);

export { SosAlert };
