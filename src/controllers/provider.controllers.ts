import { Request, Response } from "express";
import ProviderModel from "../models/provider.model";
import { inputValidator, parseSkills, uploadProfile } from "../lib/utils";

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

    const files = req.files as
      | { [field: string]: Express.Multer.File[] }
      | undefined;

    const nidFile = files?.nidImage?.[0];
    if (!nidFile) {
      return res
        .status(400)
        .json({ success: false, message: "NID image is required" });
    }
    const certificateFile = files?.certificate?.[0];

    const nidImageUrl = await uploadProfile(nidFile);
    const certificateUrl = certificateFile
      ? await uploadProfile(certificateFile)
      : undefined;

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
      nidImageUrl,
      certificateUrl,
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
