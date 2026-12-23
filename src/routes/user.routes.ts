import { Router } from "express";
import {
  loginDataValidator,
  userDataValidator,
} from "../middlewares/inputValidator.middlewares";
import { createUser, loginUser } from "../controllers/user.controllers";

export const userRoutes = Router();

userRoutes.post("/", userDataValidator, createUser);
userRoutes.post("/login", loginDataValidator, loginUser);
