import { Router } from "express";
import {
    triggerSosAlert,
    getSosAlerts,
    updateSosAlertStatus,
} from "../controllers/sosAlert.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const sosAlertRouter = Router();

sosAlertRouter.use(authMiddleware);

sosAlertRouter.route("/").get(getSosAlerts).post(triggerSosAlert);
sosAlertRouter.route("/:alertId").patch(updateSosAlertStatus);

export default sosAlertRouter;
