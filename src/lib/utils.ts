import { Request, Response } from "express";
import { validationResult } from "express-validator";
import cloudinary from "cloudinary";
import multer from "multer";
import jwt from "jsonwebtoken";
import { UserType } from "./data-types";

export function inputValidator(req: Request, res: Response): boolean {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: errors
        .array()
        .map((itm: any) => itm.msg)
        .toString(),
    });
  }

  return errors.isEmpty();
}

const storage = multer.memoryStorage();
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// uploading single image to the cloudinary
export async function uploadProfile(file: any) {
  const b64 = Buffer.from(file.buffer).toString("base64");
  const dataURI = "data:" + file.mimetype + ";base64," + b64;
  const fileUrl = await cloudinary.v2.uploader.upload(dataURI, {
    format: "webp",
  });

  return fileUrl.secure_url;
}

export const generateJWTToken = (userData: UserType) => {
  const token = jwt.sign(userData, process.env.JWT_SECRET_KEY as string, {
    expiresIn: "1d",
  });

  return token;
};
