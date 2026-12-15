import { Vital } from "../models/vital.model.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const buildOwnerFilter = (user) =>
    user.externalUserId
        ? { $or: [{ user: user._id }, { userId: user.externalUserId }] }
        : { user: user._id };

const computeVitalStatus = (heartRateBpm, spo2Percent) => {
    if (heartRateBpm > 120 || spo2Percent < 90) return "CRITICAL";
    if (heartRateBpm > 100 || spo2Percent < 94) return "WARNING";
    return "NORMAL";
};

const getVitals = asyncHandler(async (req, res) => {
    const vitals = await Vital.find(buildOwnerFilter(req.user))
        .sort({ timestamp: -1, createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponse(200, { vitals }, "Vitals fetched successfully."));
});

const getLatestVital = asyncHandler(async (req, res) => {
    const vital = await Vital.findOne(buildOwnerFilter(req.user))
        .sort({ timestamp: -1, createdAt: -1 });

    return res
        .status(200)
        .json(new ApiResponse(200, { vital }, "Latest vital fetched successfully."));
});

const simulateSyncVital = asyncHandler(async (req, res) => {
    const previousVital = await Vital.findOne(buildOwnerFilter(req.user))
        .sort({ timestamp: -1, createdAt: -1 });

    // Generate realistic metrics (~30% chance of an elevated HR or low SpO2 reading for alert testing)
    const triggerAbnormal = Math.random() < 0.3;
    const defaultHeartRate = triggerAbnormal
        ? Math.floor(Math.random() * 18) + 102
        : Math.floor(Math.random() * 24) + 66;
    const defaultSpo2 = triggerAbnormal
        ? Math.floor(Math.random() * 4) + 90
        : Math.floor(Math.random() * 5) + 95;

    const heartRateBpm = req.body?.heartRateBpm !== undefined
        ? Number(req.body.heartRateBpm)
        : defaultHeartRate;
    const spo2Percent = req.body?.spo2Percent !== undefined
        ? Number(req.body.spo2Percent)
        : defaultSpo2;
    const steps = req.body?.steps !== undefined
        ? Number(req.body.steps)
        : (previousVital?.steps ?? 800) + Math.floor(Math.random() * 350) + 50;
    const sleepHours = req.body?.sleepHours !== undefined
        ? Number(req.body.sleepHours)
        : Number((previousVital?.sleepHours ?? (6.5 + Math.random() * 2)).toFixed(1));

    const vital = await Vital.create({
        readingId: `vit_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        user: req.user._id,
        userId: req.user.externalUserId || req.user._id.toString(),
        device: req.body?.device?.trim() || previousVital?.device || "Fitbit Charge 6",
        timestamp: new Date(),
        heartRateBpm,
        spo2Percent,
        steps,
        sleepHours,
        status: computeVitalStatus(heartRateBpm, spo2Percent),
    });

    return res
        .status(201)
        .json(new ApiResponse(201, { vital }, "Simulated vital reading synced successfully."));
});

export { getVitals, getLatestVital, simulateSyncVital };
