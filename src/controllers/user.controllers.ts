import { Request, Response } from "express";
import { generateJWTToken, inputValidator, uploadFile } from "../lib/utils";
import { UserType } from "../lib/data-types";
import UserModel from "../models/user.model";
import bcrypt from "bcryptjs";

export const createUser = async (req: Request, res: Response) => {
  const isOk = inputValidator(req, res);
  if (!isOk) return;

  try {
    const { name, email, password, avatar } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData: Partial<UserType> = {
      name,
      email,
      password: hashedPassword,
      role: "CUSTOMER",
    };

    if (req.file) {
      const avatarURL = await uploadFile(req.file);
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

    // utils function to generate token
    const token = generateJWTToken(newUser.toObject());

    // setting token to the browser cookie for authentication
    await setCookie(token, res);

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
    const user = await UserModel.findOne({ email: req.body.email }).lean();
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

    // utils function to generate token
    const token = generateJWTToken(user);

    // setting token to the browser cookie for authentication
    await setCookie(token, res);

    res.json({ success: true, message: "User login successfull", data: user });
  } catch (error) {
    console.log(__filename, error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// get current user
export const currentUser = async (req: Request, res: Response) => {
  try {
    const user = req.user;
    res.json({ success: true, message: "Got current user", data: user });
  } catch (error) {
    console.log(__filename, error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const signOut = async (req: Request, res: Response) => {
  try {
    res.clearCookie("auth_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      domain:
        process.env.NODE_ENV === "production"
          ? process.env.ROOT_DOMAIN
          : undefined,
      path: "/",
    });

    return res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error: any) {
    console.error("Logout error:", error.message);

    // Cookie may be invalid or expired → still clear it
    res.clearCookie("auth_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out (token expired or invalid",
    });
  }
};

async function setCookie(token: string, res: Response) {
  const expiresIn = 1 * 24 * 60 * 60 * 1000; // 10 days

  const isProd = process.env.NODE_ENV === "production";

  res.cookie("auth_token", token, {
    httpOnly: true,
    secure: isProd, // production → true | local → false
    sameSite: isProd ? "none" : "lax", // production → none | local → lax
    domain: isProd ? process.env.ROOT_DOMAIN : "",
    maxAge: expiresIn,
    path: "/",
  });
}
