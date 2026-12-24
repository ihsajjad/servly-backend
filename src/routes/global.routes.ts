import { Router } from "express";
import { upload } from "../lib/utils";
import { validateToken } from "../middlewares/validateToken.middleware";
import {
  getCategories,
  uploadFileToCloudinary,
} from "../controllers/global.controllers";

export const globalRoutes = Router();

globalRoutes.get("/all-categories", getCategories);

globalRoutes.post(
  "/upload",
  upload.single("file"),
  validateToken,
  uploadFileToCloudinary,
);
