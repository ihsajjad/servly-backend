import { Request, Response } from "express";
import ProviderModel from "../models/provider.model";
import { inputValidator, parseSkills, uploadFile } from "../lib/utils";

export const applyToBeProvider = async (req: Request, res: Response) => {
  const isOk = inputValidator(req, res);
  if (!isOk) return;

  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const existing = await ProviderModel.findOne({ userId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already applied to become a provider",
      });
    }

    const profile = await ProviderModel.create({
      userId,
      bio: req.body.bio,
      skills: parseSkills(req.body.skills),
      experienceYears: Number(req.body.experienceYears),
      hourlyRate:
        req.body.hourlyRate !== undefined && req.body.hourlyRate !== ""
          ? Number(req.body.hourlyRate)
          : undefined,
      city: req.body.city,
      address: req.body.address,
      nidNumber: req.body.nidNumber,
      nidImageUrl: req.body.nidImageUrl,
      certificateUrl: req.body.certificateUrl,
      status: "PENDING",
    });

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: profile.toObject(),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
