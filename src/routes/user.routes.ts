import { Router } from "express";
import {
  loginDataValidator,
  userDataValidator,
} from "../middlewares/inputValidator.middlewares";
import {
  changeBlockStatus,
  changeUserRole,
  createUser,
  currentUser,
  getAllUsers,
  loginUser,
  signOut,
} from "../controllers/user.controllers";
import { upload } from "../lib/utils";
import { validateToken } from "../middlewares/validateToken.middleware";

export const userRoutes = Router();

userRoutes.get("/all-users", validateToken, getAllUsers);

userRoutes.get("/me", validateToken, currentUser);

userRoutes.post(
  "/sign-up",
  upload.single("avatar"),
  userDataValidator,
  createUser,
);

userRoutes.post("/sign-in", loginDataValidator, loginUser);
userRoutes.post("/sign-out", signOut);

userRoutes.put("/change-role", validateToken, changeUserRole);
userRoutes.put("/change-isblock", validateToken, changeBlockStatus);
