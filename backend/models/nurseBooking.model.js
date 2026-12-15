import mongoose from "mongoose";

const nurseBookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        serviceType: {
            type: String,
            enum: [
                "General Nursing Care",
                "Vitals & Health Checkup",
                "Post-Surgery Care",
                "Physiotherapy Support",
                "24/7 Elder Caregiver",
            ],
            required: true,
        },
        nurseName: {
            type: String,
            trim: true,
            default: "Assigned Care Specialist",
        },
        scheduledDate: {
            type: Date,
            required: true,
        },
        timeSlot: {
            type: String,
            required: true,
            trim: true,
        },
        address: {
            type: String,
            required: true,
            trim: true,
        },
        contactNumber: {
            type: String,
            required: true,
            trim: true,
        },
        notes: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"],
            default: "PENDING",
        },
    },
    { versionKey: false, timestamps: true }
);

const NurseBooking = mongoose.model("NurseBooking", nurseBookingSchema);

export { NurseBooking };
