import { Router } from "express";
import { providerInputValidator } from "../middlewares/inputValidator.middlewares";
import {
  applyToBeProvider,
  changeProviderStatus,
  getAllProviders,
} from "../controllers/provider.controllers";
import { validateToken } from "../middlewares/validateToken.middleware";

export const providerRoutes = Router();

providerRoutes.get("/all-providers", validateToken, getAllProviders);

providerRoutes.post(
  "/apply",
  providerInputValidator,
  validateToken,
  applyToBeProvider,
);

providerRoutes.put("/change-status", validateToken, changeProviderStatus);
