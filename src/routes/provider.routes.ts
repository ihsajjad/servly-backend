import { Router } from "express";
import { providerInputValidator } from "../middlewares/inputValidator.middlewares";
import { applyToBeProvider } from "../controllers/provider.controllers";
import { upload } from "../lib/utils";
import { validateToken } from "../middlewares/validateToken.middleware";

export const providerRoutes = Router();

providerRoutes.post(
  "/apply",
  upload.fields([
    { name: "nidImage", maxCount: 1 },
    { name: "certificate", maxCount: 1 },
  ]),
  providerInputValidator,
  validateToken,
  applyToBeProvider,
);
