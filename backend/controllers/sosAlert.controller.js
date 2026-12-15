import mongoose from "mongoose";
import { SosAlert } from "../models/sosAlert.model.js";
import { Vital } from "../models/vital.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ALLOWED_SOS_STATUSES = ["ACTIVE", "ACKNOWLEDGED", "RESOLVED", "CANCELLED"];

const triggerSosAlert = asyncHandler(async (req, res) => {
    const { location, notes } = req.body || {};

    const latestVital = await Vital.findOne({ user: req.user._id })
        .sort({ timestamp: -1, createdAt: -1 });

    const vitalSnapshot = latestVital
        ? {
              heartRateBpm: latestVital.heartRateBpm,
              spo2Percent: latestVital.spo2Percent,
          }
        : undefined;

    const alert = await SosAlert.create({
        user: req.user._id,
        location: location?.trim() || "Home",
        notes: notes?.trim(),
        status: "ACTIVE",
        triggeredAt: new Date(),
        vitalSnapshot,
    });

    return res
        .status(201)
        .json(new ApiResponse(201, { alert }, "SOS alert triggered successfully."));
});

const getSosAlerts = asyncHandler(async (req, res) => {
    const alerts = await SosAlert.find({ user: req.user._id })
        .sort({ triggeredAt: -1, createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponse(200, { alerts }, "SOS alerts fetched successfully."));
});

const updateSosAlertStatus = asyncHandler(async (req, res) => {
    const { alertId } = req.params;
    const { status, notes } = req.body || {};

    if (!mongoose.isValidObjectId(alertId)) {
        throw new ApiError(400, "Invalid SOS alert ID.");
    }

    if (!status || !ALLOWED_SOS_STATUSES.includes(status)) {
        throw new ApiError(
            400,
            `Invalid status. Allowed values: ${ALLOWED_SOS_STATUSES.join(", ")}.`
        );
    }

    const alert = await SosAlert.findOne({ _id: alertId, user: req.user._id });
    if (!alert) {
        throw new ApiError(404, "SOS alert not found.");
    }

    alert.status = status;
    if (notes !== undefined) {
        alert.notes = notes.trim();
    }
    alert.resolvedAt = status === "RESOLVED" || status === "CANCELLED" ? new Date() : null;

    await alert.save();

    return res
        .status(200)
        .json(new ApiResponse(200, { alert }, "SOS alert status updated successfully."));
});

export { triggerSosAlert, getSosAlerts, updateSosAlertStatus };
