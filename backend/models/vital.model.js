import mongoose from "mongoose";

const vitalSchema = new mongoose.Schema(
    {
        readingId: {
            type: String,
            unique: true,
            sparse: true,
            trim: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            index: true,
        },
        userId: {
            type: String,
            trim: true,
            index: true,
        },
        device: {
            type: String,
            default: "Fitbit Charge 6",
            trim: true,
        },
        timestamp: {
            type: Date,
            default: Date.now,
            index: true,
        },
        heartRateBpm: {
            type: Number,
            required: true,
            min: 20,
            max: 250,
        },
        spo2Percent: {
            type: Number,
            required: true,
            min: 50,
            max: 100,
        },
        steps: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },
        sleepHours: {
            type: Number,
            required: true,
            min: 0,
            max: 24,
            default: 0,
        },
        status: {
            type: String,
            enum: ["NORMAL", "WARNING", "CRITICAL"],
            default: "NORMAL",
        },
    },
    { versionKey: false, timestamps: true }
);

vitalSchema.pre("validate", function () {
    if (!this.user && !this.userId) {
        this.invalidate("user", "Either user or userId is required.");
    }
});

vitalSchema.pre("save", function () {
    if (!this.isModified("status") && (this.heartRateBpm > 100 || this.spo2Percent < 94)) {
        this.status = "WARNING";
    }
});

const Vital = mongoose.model("Vital", vitalSchema);

export { Vital };
