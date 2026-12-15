import { Router } from "express";
import {
    getVitals,
    getLatestVital,
    simulateSyncVital,
} from "../controllers/vital.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const vitalRouter = Router();

vitalRouter.use(authMiddleware);

vitalRouter.route("/").get(getVitals);
vitalRouter.route("/latest").get(getLatestVital);
vitalRouter.route("/simulate-sync").post(simulateSyncVital);

export default vitalRouter;
