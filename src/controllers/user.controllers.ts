import { Request, Response } from "express";
import { inputValidator, uploadProfile } from "../lib/utils";
import { UserType } from "../lib/data-types";
import UserModel from "../models/user.model";
import bcrypt from "bcryptjs";

export const createUser = async (req: Request, res: Response) => {
  const isOk = inputValidator(req, res);
  if (!isOk) return;

  try {
    const { name, email, password, avatar } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData: UserType = {
      name,
      email,
      password: hashedPassword,
      role: "CUSTOMER",
    };

    if (req.file) {
      const avatarURL = await uploadProfile(req.file);
      userData.avatar = avatarURL;
    }

    const isExist = await UserModel.findOne({ email });
    if (isExist) {
      return res
        .status(409)
        .json({ success: false, message: "Email is already in use!" });
    }

    const newUser = new UserModel(userData);
    await newUser.save();

    res.json({
      success: true,
      message: "Account created successfully",
      data: newUser,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// user login
export const loginUser = async (req: Request, res: Response) => {
  const isOk = inputValidator(req, res);
  if (!isOk) return;

  try {
    const user = await UserModel.findOne({ email: req.body.email });
    if (!user)
      return res
        .status(400)
        .json({ success: false, message: "Email or Password doesn't match!" });

    const isMatchedPassword = await bcrypt.compare(
      req.body.password,
      user.password as string,
    );

    if (!isMatchedPassword)
      return res
        .status(400)
        .json({ success: false, message: "Email or Password doesn't match!" });

    res.json({ success: true, message: "User login successfull" });
  } catch (error) {
    console.log(__filename, error);
    res.status(500).json({ message: "Internal server error" });
  }
};
