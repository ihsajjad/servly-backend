import { Request, Response } from "express";
import { generateJWTToken, inputValidator, uploadFile } from "../lib/utils";
import { UserType } from "../lib/data-types";
import UserModel from "../models/user.model";
import bcrypt from "bcryptjs";

const VALID_ROLE = ["CUSTOMER", "PROVIDER", "ADMIN"];
const VALID_SORT_FIELDS = [
  "createdAt",
  "updatedAt",
  "name",
  "email",
  "role",
  "isBlocked",
];

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "ADMIN") {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // ---- Read query params ----
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";
    const role = typeof req.query.role === "string" ? req.query.role : "";
    const isBlockedParam =
      typeof req.query.isBlocked === "string" ? req.query.isBlocked : "";
    const sortBy =
      typeof req.query.sortBy === "string" ? req.query.sortBy : "createdAt";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    // ---- Build filter ----
    const filter: Record<string, unknown> = {};

    if (role && VALID_ROLE.includes(role)) {
      filter.role = role;
    }
    if (isBlockedParam === "true" || isBlockedParam === "false") {
      filter.isBlocked = isBlockedParam === "true";
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const sortField = VALID_SORT_FIELDS.includes(sortBy) ? sortBy : "createdAt";

    // ---- Query ----
    const [users, total] = await Promise.all([
      UserModel.find(filter)
        .select("-password")
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserModel.countDocuments(filter),
    ]);

    const pages = Math.ceil(total / limit);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: {
        data: users,
        page,
        limit,
        total,
        pages,
      },
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const createUser = async (req: Request, res: Response) => {
  const isOk = inputValidator(req, res);
  if (!isOk) return;

  try {
    const { name, email, password, avatar } = req.body;
    console.log("Recieved Req: ", req.body);

    const hashedPassword = await bcrypt.hash(password, 10);

    const userData: Partial<UserType> = {
      name,
      email,
      password: hashedPassword,
      role: "CUSTOMER",
    };

    const isExist = await UserModel.findOne({ email });
    if (isExist) {
      return res
        .status(409)
        .json({ success: false, message: "Email is already in use!" });
    }

    if (req.file) {
      const avatarURL = await uploadFile(req.file);
      userData.avatar = avatarURL;
    }

    console.log("Got the URL: ", userData.avatar);

    const newUser = new UserModel(userData);
    await newUser.save();

    console.log("Created New User", newUser);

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

export const changeUserRole = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "ADMIN") {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { userId, role } = req.body;

    if (!VALID_ROLE.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_ROLE.join(", ")}`,
      });
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      { $set: { role } },
      { new: true, runValidators: true },
    ).lean();

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: `Provider status updated to ${role}`,
      data: updatedUser,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const changeBlockStatus = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "ADMIN") {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { userId, isBlocked } = req.body;

    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be true/false`,
      });
    }

    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      { $set: { isBlocked } },
      { new: true, runValidators: true },
    ).lean();

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: `Provider status updated to ${isBlocked ? "Blocked" : "Unblocked"}`,
      data: updatedUser,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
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
