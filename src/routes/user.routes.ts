import { Router } from "express";
import {
  loginDataValidator,
  userDataValidator,
} from "../middlewares/inputValidator.middlewares";
import { createUser, loginUser } from "../controllers/user.controllers";
import { upload } from "../lib/utils";
import { validateToken } from "../middlewares/validateToken.middleware";

export const userRoutes = Router();

userRoutes.post(
  "/sign-up",
  upload.single("avatar"),
  userDataValidator,
  createUser,
);

userRoutes.post("/sign-in", loginDataValidator, loginUser);
