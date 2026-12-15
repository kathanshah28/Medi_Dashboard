import mongoose from "mongoose";
import { NurseBooking } from "../models/nurseBooking.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ALLOWED_SERVICE_TYPES = [
    "General Nursing Care",
    "Vitals & Health Checkup",
    "Post-Surgery Care",
    "Physiotherapy Support",
    "24/7 Elder Caregiver",
];

const ALLOWED_BOOKING_STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

const createNurseBooking = asyncHandler(async (req, res) => {
    const {
        serviceType,
        nurseName,
        scheduledDate,
        timeSlot,
        address,
        contactNumber,
        notes,
    } = req.body || {};

    if (!serviceType || !scheduledDate || !timeSlot?.trim() || !address?.trim()) {
        throw new ApiError(
            400,
            "serviceType, scheduledDate, timeSlot, and address are required."
        );
    }

    if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
        throw new ApiError(
            400,
            `Invalid serviceType. Allowed values: ${ALLOWED_SERVICE_TYPES.join(", ")}.`
        );
    }

    const parsedDate = new Date(scheduledDate);
    if (Number.isNaN(parsedDate.getTime())) {
        throw new ApiError(400, "Invalid scheduledDate.");
    }

    const resolvedContact = contactNumber?.trim() || req.user.mobileNumber;
    if (!resolvedContact) {
        throw new ApiError(400, "contactNumber is required.");
    }

    const booking = await NurseBooking.create({
        user: req.user._id,
        serviceType,
        nurseName: nurseName?.trim() || "Assigned Care Specialist",
        scheduledDate: parsedDate,
        timeSlot: timeSlot.trim(),
        address: address.trim(),
        contactNumber: resolvedContact,
        notes: notes?.trim(),
    });

    return res
        .status(201)
        .json(new ApiResponse(201, { booking }, "Nurse booking created successfully."));
});

const getNurseBookings = asyncHandler(async (req, res) => {
    const bookings = await NurseBooking.find({ user: req.user._id })
        .sort({ scheduledDate: 1, createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponse(200, { bookings }, "Nurse bookings fetched successfully."));
});

const updateNurseBookingStatus = asyncHandler(async (req, res) => {
    const { bookingId } = req.params;
    const { status, notes } = req.body || {};

    if (!mongoose.isValidObjectId(bookingId)) {
        throw new ApiError(400, "Invalid nurse booking ID.");
    }

    if (!status || !ALLOWED_BOOKING_STATUSES.includes(status)) {
        throw new ApiError(
            400,
            `Invalid status. Allowed values: ${ALLOWED_BOOKING_STATUSES.join(", ")}.`
        );
    }

    const booking = await NurseBooking.findOne({ _id: bookingId, user: req.user._id });
    if (!booking) {
        throw new ApiError(404, "Nurse booking not found.");
    }

    booking.status = status;
    if (notes !== undefined) {
        booking.notes = notes.trim();
    }

    await booking.save();

    return res
        .status(200)
        .json(new ApiResponse(200, { booking }, "Nurse booking updated successfully."));
});

export { createNurseBooking, getNurseBookings, updateNurseBookingStatus };
