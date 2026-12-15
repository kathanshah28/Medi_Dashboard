import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const extractToken = (req) => {
    const authHeader = req.header("Authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
        return authHeader.slice(7).trim();
    }
    if (req.cookies?.accessToken) return req.cookies.accessToken;
    if (req.cookies?.token) return req.cookies.token;
    if (req.headers.token) return req.headers.token;
    if (req.headers.cookie) {
        const match = req.headers.cookie.match(/(?:^|;\s*)(?:accessToken|token)=([^;]+)/);
        if (match) return decodeURIComponent(match[1]);
    }
    return null;
};

const authMiddleware = asyncHandler(async (req, res, next) => {
    const token = extractToken(req);

    if (!token) {
        throw new ApiError(401, "Unauthorized request. Please log in again.");
    }

    const secret = process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET;
    if (!secret) {
        throw new ApiError(500, "JWT secret is not configured on the server.");
    }

    let decodedToken;
    try {
        decodedToken = jwt.verify(token, secret);
    } catch {
        throw new ApiError(401, "Invalid or expired token. Please log in again.");
    }

    const userId = decodedToken?._id || decodedToken?.id || decodedToken?.userId;
    const user = await User.findById(userId).select("-password");
    if (!user) {
        throw new ApiError(401, "Invalid access token. User not found.");
    }

    req.user = user;
    next();
});

export { authMiddleware };
