import { Router } from "express";
import {
  loginDataValidator,
  userDataValidator,
} from "../middlewares/inputValidator.middlewares";
import {
  createUser,
  currentUser,
  loginUser,
  signOut,
} from "../controllers/user.controllers";
import { upload } from "../lib/utils";
import { validateToken } from "../middlewares/validateToken.middleware";

export const userRoutes = Router();

userRoutes.get("/me", validateToken, currentUser);

userRoutes.post(
  "/sign-up",
  upload.single("avatar"),
  userDataValidator,
  createUser,
);

userRoutes.post("/sign-in", loginDataValidator, loginUser);
userRoutes.post("/sign-out", signOut);
