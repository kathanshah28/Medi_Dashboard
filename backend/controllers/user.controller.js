import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const buildCookieOptions = () => {
    const isProd = process.env.NODE_ENV === "production";
    return {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
        maxAge: 24 * 60 * 60 * 1000,
    };
};

const sanitizeUser = (user) => ({
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    age: user.age,
    mobileNumber: user.mobileNumber,
    externalUserId: user.externalUserId,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
});

const registerUser = asyncHandler(async (req, res) => {
    const { fullName, email, password, age, mobileNumber } = req.body;

    if (!fullName?.trim() || !email?.trim() || !password || age === undefined || !mobileNumber?.trim()) {
        throw new ApiError(400, "All fields (fullName, email, password, age, mobileNumber) are required.");
    }

    if (String(password).length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters long.");
    }

    const parsedAge = Number(age);
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 130) {
        throw new ApiError(400, "Please provide a valid age between 1 and 130.");
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
        throw new ApiError(409, "An account with this email already exists.");
    }

    const user = await User.create({
        fullName: fullName.trim(),
        email: normalizedEmail,
        password,
        age: parsedAge,
        mobileNumber: mobileNumber.trim(),
    });

    return res
        .status(201)
        .json(new ApiResponse(201, { user: sanitizeUser(user) }, "User registered successfully."));
});

const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
        throw new ApiError(400, "Email and password are required.");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
        throw new ApiError(401, "Invalid email or password.");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password.");
    }

    const secret = process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET;
    if (!secret) {
        throw new ApiError(500, "JWT secret is not configured on the server.");
    }

    const accessToken = jwt.sign(
        {
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
        },
        secret,
        { expiresIn: process.env.JWT_EXPIRY || "1d" }
    );

    return res
        .status(200)
        .cookie("accessToken", accessToken, buildCookieOptions())
        .json(
            new ApiResponse(
                200,
                { user: sanitizeUser(user), accessToken },
                "User logged in successfully."
            )
        );
});

const logoutUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .clearCookie("accessToken", buildCookieOptions())
        .json(new ApiResponse(200, {}, "User logged out successfully."));
});

const getCurrentUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .json(new ApiResponse(200, { user: req.user }, "Current user fetched successfully."));
});

export { registerUser, loginUser, logoutUser, getCurrentUser };
