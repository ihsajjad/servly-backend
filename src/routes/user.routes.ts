import { Router } from "express";
import { userDataValidator } from "../middlewares/inputValidator.middlewares";
import { createUser } from "../controllers/user.controllers";

export const userRoutes = Router();

userRoutes.post("/", userDataValidator, createUser);
