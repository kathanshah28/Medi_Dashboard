import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "../db/database.js";
import { User } from "../models/user.model.js";
import { Vital } from "../models/vital.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const SEED_FILE_PATH = path.resolve(__dirname, "../../vitals_seed.json");
const baseSeedVitals = fs.existsSync(SEED_FILE_PATH)
    ? JSON.parse(fs.readFileSync(SEED_FILE_PATH, "utf8"))
    : [];

const TEST_USERS = [
    {
        fullName: "Eleanor Vance",
        email: "eleanor@jeevayacare.com",
        password: "ElderCare@123",
        age: 74,
        mobileNumber: "9876501001",
        externalUserId: "usr_elder_01",
        vitals: [
            ...baseSeedVitals,
            {
                readingId: "vit_104",
                userId: "usr_elder_01",
                device: "Fitbit Charge 6",
                timestamp: "2026-12-14T08:30:00Z",
                heartRateBpm: 74,
                spo2Percent: 98,
                steps: 1480,
                sleepHours: 7.5,
                status: "NORMAL",
            },
            {
                readingId: "vit_105",
                userId: "usr_elder_01",
                device: "Fitbit Charge 6",
                timestamp: "2026-12-14T14:15:00Z",
                heartRateBpm: 104,
                spo2Percent: 93,
                steps: 2890,
                sleepHours: 7.5,
                status: "WARNING",
            },
            {
                readingId: "vit_106",
                userId: "usr_elder_01",
                device: "Fitbit Charge 6",
                timestamp: "2026-12-15T07:45:00Z",
                heartRateBpm: 78,
                spo2Percent: 97,
                steps: 4120,
                sleepHours: 7.4,
                status: "NORMAL",
            },
        ],
    },
    {
        fullName: "Rajesh Patel",
        email: "rajesh@jeevayacare.com",
        password: "ElderCare@123",
        age: 68,
        mobileNumber: "9876501002",
        externalUserId: "usr_elder_02",
        vitals: [
            {
                readingId: "vit_201",
                userId: "usr_elder_02",
                device: "Apple Watch Series 9",
                timestamp: "2026-12-14T07:00:00Z",
                heartRateBpm: 70,
                spo2Percent: 99,
                steps: 1850,
                sleepHours: 6.8,
                status: "NORMAL",
            },
            {
                readingId: "vit_202",
                userId: "usr_elder_02",
                device: "Apple Watch Series 9",
                timestamp: "2026-12-14T11:30:00Z",
                heartRateBpm: 88,
                spo2Percent: 96,
                steps: 3640,
                sleepHours: 6.8,
                status: "NORMAL",
            },
            {
                readingId: "vit_203",
                userId: "usr_elder_02",
                device: "Apple Watch Series 9",
                timestamp: "2026-12-14T17:15:00Z",
                heartRateBpm: 112,
                spo2Percent: 92,
                steps: 4910,
                sleepHours: 6.8,
                status: "WARNING",
            },
            {
                readingId: "vit_204",
                userId: "usr_elder_02",
                device: "Apple Watch Series 9",
                timestamp: "2026-12-15T08:15:00Z",
                heartRateBpm: 75,
                spo2Percent: 97,
                steps: 1520,
                sleepHours: 7.1,
                status: "NORMAL",
            },
        ],
    },
    {
        fullName: "Margaret Chen",
        email: "margaret@jeevayacare.com",
        password: "ElderCare@123",
        age: 79,
        mobileNumber: "9876501003",
        externalUserId: "usr_elder_03",
        vitals: [
            {
                readingId: "vit_301",
                userId: "usr_elder_03",
                device: "Garmin Vivosmart 5",
                timestamp: "2026-12-14T09:00:00Z",
                heartRateBpm: 68,
                spo2Percent: 97,
                steps: 940,
                sleepHours: 8.1,
                status: "NORMAL",
            },
            {
                readingId: "vit_302",
                userId: "usr_elder_03",
                device: "Garmin Vivosmart 5",
                timestamp: "2026-12-14T15:40:00Z",
                heartRateBpm: 95,
                spo2Percent: 93,
                steps: 2110,
                sleepHours: 8.1,
                status: "WARNING",
            },
            {
                readingId: "vit_303",
                userId: "usr_elder_03",
                device: "Garmin Vivosmart 5",
                timestamp: "2026-12-15T08:00:00Z",
                heartRateBpm: 72,
                spo2Percent: 96,
                steps: 1310,
                sleepHours: 7.9,
                status: "NORMAL",
            },
        ],
    },
];

const seedDatabase = async () => {
    await connectDB();

    for (const entry of TEST_USERS) {
        let user = await User.findOne({ email: entry.email });
        if (!user) {
            user = await User.create({
                fullName: entry.fullName,
                email: entry.email,
                password: entry.password,
                age: entry.age,
                mobileNumber: entry.mobileNumber,
                externalUserId: entry.externalUserId,
            });
            console.log(`Created test user: ${user.email}`);
        } else {
            console.log(`Test user already exists: ${user.email}`);
        }

        for (const item of entry.vitals) {
            const exists = await Vital.findOne({ readingId: item.readingId });
            if (!exists) {
                await Vital.create({
                    ...item,
                    user: user._id,
                    timestamp: new Date(item.timestamp),
                });
            }
        }
    }

    console.log("Database seed completed successfully.");
    await mongoose.disconnect();
};

seedDatabase().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
