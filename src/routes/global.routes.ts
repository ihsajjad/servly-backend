import { Router } from "express";
import { upload } from "../lib/utils";
import { validateToken } from "../middlewares/validateToken.middleware";
import { uploadFileToCloudinary } from "../controllers/global.controllers";

export const globalRoutes = Router();

globalRoutes.post(
  "/upload",
  upload.single("file"),
  validateToken,
  uploadFileToCloudinary,
);
