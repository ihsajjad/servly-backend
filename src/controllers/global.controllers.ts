import { Request, Response } from "express";
import { uploadFile } from "../lib/utils";
import CategoryModel from "../models/category.model";

export const uploadFileToCloudinary = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file provided",
      });
    }

    const url = await uploadFile(req.file);

    return res.status(200).json({
      success: true,
      message: "File uploaded successfully",
      data: { url },
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload file",
    });
  }
};

export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await CategoryModel.find().sort({ name: 1 }).lean();

    return res.status(200).json({
      success: true,
      message: "Fetched categories successfully",
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};
