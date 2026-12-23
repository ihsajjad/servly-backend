import { Request, Response } from "express";
import { inputValidator } from "../lib/utils";
import { UserType } from "../lib/data-types";
import UserModel from "../models/user.model";
import bcrypt from "bcryptjs";

export const createUser = async (req: Request, res: Response) => {
  const isOk = inputValidator(req, res);
  if (!isOk) return;

  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData: UserType = {
      name,
      email,
      password: hashedPassword,
      role: "CUSTOMER",
    };

    const newUser = new UserModel(userData);
    await newUser.save();

    res.json({ success: true, message: "Account created successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
