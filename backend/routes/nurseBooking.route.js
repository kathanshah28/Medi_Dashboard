import { Router } from "express";
import {
    createNurseBooking,
    getNurseBookings,
    updateNurseBookingStatus,
} from "../controllers/nurseBooking.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const nurseBookingRouter = Router();

nurseBookingRouter.use(authMiddleware);

nurseBookingRouter.route("/").get(getNurseBookings).post(createNurseBooking);
nurseBookingRouter.route("/:bookingId").patch(updateNurseBookingStatus);

export default nurseBookingRouter;
