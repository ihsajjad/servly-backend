import { Request, Response } from "express";
import { uploadFile } from "../lib/utils";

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
