import { Request, Response } from "express";
import ProviderModel from "../models/provider.model";
import { inputValidator, parseSkills, uploadFile } from "../lib/utils";

const VALID_STATUS = ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"];
const VALID_SORT_FIELDS = [
  "createdAt",
  "updatedAt",
  "experienceYears",
  "hourlyRate",
  "ratingAvg",
  "status",
];

export const getAllProviders = async (req: Request, res: Response) => {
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
    const status = typeof req.query.status === "string" ? req.query.status : "";
    const city =
      typeof req.query.city === "string" ? req.query.city.trim() : "";
    const sortBy =
      typeof req.query.sortBy === "string" ? req.query.sortBy : "createdAt";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    // ---- Build filter ----
    const filter: Record<string, unknown> = {};

    if (status && VALID_STATUS.includes(status)) {
      filter.status = status;
    }
    if (city) {
      filter.city = { $regex: city, $options: "i" };
    }
    if (search) {
      filter.$or = [
        { bio: { $regex: search, $options: "i" } },
        { skills: { $regex: search, $options: "i" } },
        { nidNumber: { $regex: search, $options: "i" } },
      ];
    }

    const sortField = VALID_SORT_FIELDS.includes(sortBy) ? sortBy : "createdAt";

    // ---- Query ----
    const [providers, total] = await Promise.all([
      ProviderModel.find(filter)
        .populate("userId", "name email avatar phone role")
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
      ProviderModel.countDocuments(filter),
    ]);

    const pages = Math.ceil(total / limit);

    return res.status(200).json({
      success: true,
      message: "Providers fetched successfully",
      data: {
        data: providers,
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
      categoryId: req.body.categoryId,
      skills: parseSkills(req.body.skills),
      experienceYears: Number(req.body.experienceYears || "0"),
      hourlyRate: Number(req.body.hourlyRate || "0"),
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

export const changeProviderStatus = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "ADMIN") {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const { providerId, status } = req.body;

    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${VALID_STATUS.join(", ")}`,
      });
    }

    const updatedProvider = await ProviderModel.findByIdAndUpdate(
      providerId,
      { $set: { status } },
      { new: true, runValidators: true },
    )
      .populate("userId", "name email avatar phone role")
      .lean();

    if (!updatedProvider) {
      return res
        .status(404)
        .json({ success: false, message: "Provider not found" });
    }

    return res.status(200).json({
      success: true,
      message: `Provider status updated to ${status}`,
      data: updatedProvider,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};
