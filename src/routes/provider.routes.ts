import { Router } from "express";
import { providerInputValidator } from "../middlewares/inputValidator.middlewares";
import { applyToBeProvider } from "../controllers/provider.controllers";
import { upload } from "../lib/utils";
import { validateToken } from "../middlewares/validateToken.middleware";

export const providerRoutes = Router();

providerRoutes.post(
  "/apply",
  providerInputValidator,
  validateToken,
  applyToBeProvider,
);
